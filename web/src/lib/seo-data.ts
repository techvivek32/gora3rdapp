/**
 * Server-side data for the pages search engines land on.
 *
 * These run on the server only — at build time for `generateStaticParams`, and
 * again when a page revalidates. They deliberately do NOT use the axios client
 * in `api.ts`: that one is built for the browser, and Next's caching lives on
 * the `fetch` it provides, which is what stops ninety route pages making ninety
 * live calls every time someone crawls the site.
 *
 * Every function here degrades instead of throwing. A landing page with no
 * distance is still a useful page; a build that dies because the API blinked is
 * not. So each returns an empty value on failure and the page decides what to
 * render without it.
 */
import { API_BASE } from './api';
import { slugify } from './seo';
import { INDIA_CITIES } from './india-cities';
import {
  RESOLVED_DESTINATIONS,
  type DestinationKind,
  type ResolvedDestination,
} from './destinations';

/** A day. City lists and per-km rates change rarely, and never urgently. */
const DAY = 60 * 60 * 24;

export interface SeoCity {
  name: string;
  state: string;
  slug: string;
  /** True when the operator has switched this city on in the admin panel. */
  served?: boolean;
  /** True for the cities a national cab search is dominated by. */
  major?: boolean;
  /**
   * Set when curated destination editorial exists for this place — a temple, a
   * hill station, a park. Drives what the page leads with; see
   * `src/lib/destinations.ts`.
   *
   * It does NOT mean "not a city". Haridwar, Rishikesh and Mount Abu are both:
   * people live there and people are driven there. Those keep every city page
   * they had and gain the editorial on top.
   */
  destination?: DestinationKind;
  /**
   * Set when the place is ONLY a destination — absent from the app's city list
   * entirely, like Somnath or the Statue of Unity.
   *
   * These are the ones kept out of the city cross product: 279 cities make
   * 77,006 pairs, and multiplying that by journeys between two temple towns is
   * the shape of a doorway. See `allRoutePairs`.
   */
  destinationOnly?: boolean;
}

export interface SeoCab {
  name: string;
  vehicleClass: string;
  pricePerKm: number;
  seats: number;
}

export interface RouteFacts {
  distanceKm: number;
  durationSeconds: number;
  tollInr: number;
}

/** GET a backend path, returning null rather than throwing. */
async function get<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: T } | T;
    return (body && typeof body === 'object' && 'data' in (body as object)
      ? (body as { data?: T }).data
      : (body as T)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Every city the operator has switched on, as the pages address them.
 *
 * The slug is taken from the API when it has one so the URL matches whatever
 * the admin panel shows, and is derived from the name when it does not — a
 * city added without one still gets a page rather than a `/taxi/undefined`.
 */
export async function getCities(): Promise<SeoCity[]> {
  const rows = await get<Array<Record<string, unknown>>>('/cities', DAY);
  const seen = new Set<string>();
  const out: SeoCity[] = [];

  // The operator's own cities go in first and win every collision: their
  // spelling and their slug are the ones the admin panel and the booking form
  // already use, so a page must not address the same place differently.
  for (const r of Array.isArray(rows) ? rows : []) {
    if (r?.isActive === false) continue;
    const name = String(r?.name ?? '').trim();
    if (!name) continue;
    const slug = slugify(String(r?.slug ?? '') || name);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push({ name, state: normaliseState(String(r?.state ?? '').trim()), slug, served: true });
  }

  // Then the rest of the country. Someone searching "rajkot to goa cab" is
  // looking for a trip, not for a list of cities an operator has switched on —
  // and a cab company that would happily drive that route has nothing to gain
  // from having no page for it. These are publishable but not marked `served`,
  // and the pages say which is which rather than implying a local fleet in
  // every town.
  for (const c of INDIA_CITIES) {
    const slug = slugify(c.name);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push({ name: c.name, state: normaliseState(c.state), slug, major: c.major });
  }

  // Then the places people travel *to*. A city picker lists where customers
  // live, so Somnath, Shirdi and the Statue of Unity were missing from a site
  // that prices cabs for a living — and those are journeys somebody hires a
  // car for on purpose. They are ordinary publishable places here: the fare
  // machinery geocodes "Somnath, Gujarat, India" exactly as it geocodes a city.
  //
  // A name that is already a city wins, so nothing is published twice.
  const bySlug = new Map(out.map((c) => [c.slug, c]));
  for (const d of RESOLVED_DESTINATIONS) {
    if (!d.slug) continue;
    const already = bySlug.get(d.slug);
    if (already) {
      // Already a city, which is the common case for the famous ones -
      // Haridwar, Rishikesh, Mount Abu, Ooty. It keeps its city identity, its
      // served flag and all 277 of its route pages, and simply gains the
      // editorial. Skipping it here, as this loop first did, left exactly the
      // places with the strongest travel intent as the ones with no copy.
      already.destination = d.kind;
      continue;
    }
    seen.add(d.slug);
    out.push({
      name: d.name,
      state: normaliseState(d.state),
      slug: d.slug,
      destination: d.kind,
      destinationOnly: true,
    });
  }

  // A served city is also a major one for linking purposes — it is where the
  // company actually operates, so it belongs in every shortlist.
  for (const c of out) if (c.served) c.major = true;

  return out.filter(reachableByRoad).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Islands with no road to the mainland, dropped from the site.
 *
 * Found the day the sitemap grew to 77,000 URLs: `/cabs/port-blair-to-chennai`
 * returned 200 with no distance, no drive time and no fare, because the
 * routing API quite correctly answers ZERO_RESULTS — you cannot drive from the
 * Andamans to Chennai. Two island cities against 277 destinations in both
 * directions is **1,108 pages advertising a journey that cannot be made**,
 * which is exactly the thin, pointless content that hurts a domain that has
 * just published a lot of pages.
 *
 * They are removed here rather than from `INDIA_CITIES`, because that list is
 * generated from the app's own city picker and has to keep them: somebody who
 * lives in Port Blair still needs to choose their city when they sign up.
 * This is a website decision, so it lives in the website.
 */
const NO_ROAD_TO_MAINLAND = new Set(['port-blair', 'kavaratti']);

/**
 * Kept if the operator has switched the city on in the admin panel — that is
 * them saying they can serve it, and they know their business better than a
 * hardcoded list does.
 */
function reachableByRoad(c: SeoCity): boolean {
  return Boolean(c.served) || !NO_ROAD_TO_MAINLAND.has(c.slug);
}

/**
 * Repairs state names that were saved short.
 *
 * One live row has its state as "Raj", which would otherwise mint a second
 * state page at /cab-service/raj competing with the real Rajasthan one — two
 * thin pages for one place is exactly what a search engine demotes. Fixing the
 * data in the admin panel is the real repair; this keeps the site correct in
 * the meantime and costs nothing once the data is clean.
 */
const STATE_FIXES: Record<string, string> = {
  raj: 'Rajasthan',
  mh: 'Maharashtra',
  guj: 'Gujarat',
  gj: 'Gujarat',
  up: 'Uttar Pradesh',
  mp: 'Madhya Pradesh',
  hr: 'Haryana',
  pb: 'Punjab',
  ka: 'Karnataka',
  tn: 'Tamil Nadu',
};

export function normaliseState(state: string): string {
  const key = state.toLowerCase().trim();
  return STATE_FIXES[key] ?? state;
}

/** The cab classes on offer, cheapest per km first. */
export async function getCabs(): Promise<SeoCab[]> {
  const rows = await get<Array<Record<string, unknown>>>('/home-content/cab-categories', DAY);
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((r) => r?.isActive !== false && Number(r?.pricePerKm) > 0)
    .map((r) => ({
      name: String(r?.name ?? '').trim(),
      vehicleClass: String(r?.vehicleClass ?? '').trim(),
      pricePerKm: Number(r?.pricePerKm) || 0,
      seats: Number(r?.seats) || 4,
    }))
    .filter((c) => c.name)
    .sort((a, b) => a.pricePerKm - b.pricePerKm);
}

/**
 * Where a city is, resolved through the same Places proxy the booking form
 * uses, so a city added in the admin panel needs no code change here.
 *
 * Cached for a week: a city does not move, and the only reason to look again is
 * a spelling correction in the admin panel.
 */
const WEEK = DAY * 7;

/**
 * Route distances are cached permanently by the backend now, so there is no
 * reason to ask it again every week. This only controls how often this site
 * re-asks a question whose answer the backend already has written down.
 */
const MONTH = DAY * 30;

/**
 * How a city is named when it is handed to the Places proxy — "Jodhpur,
 * Rajasthan".
 *
 * The state is part of it because India has more than one Hyderabad and more
 * than one Aurangabad, and a bare city name gets whichever one Google thinks is
 * more famous. Used both by the geocoder below and by the booking links the
 * pages build, so the name a visitor sees in the pickup field is the same name
 * the fare was quoted against.
 */
export function placeQuery(city: SeoCity): string {
  return [city.name, city.state].filter(Boolean).join(', ');
}

export async function geocodeCity(city: SeoCity): Promise<{ lat: number; lng: number } | null> {
  const query = [city.name, city.state, 'India'].filter(Boolean).join(', ');
  const preds = await get<{ predictions?: Array<{ placeId?: string; description?: string }> }>(
    `/places/autocomplete?input=${encodeURIComponent(query)}`,
    WEEK,
  );
  const placeId = preds?.predictions?.[0]?.placeId;
  if (!placeId) return null;
  const details = await get<{ lat?: number; lng?: number }>(
    `/places/details?placeId=${encodeURIComponent(placeId)}`,
    WEEK,
  );
  const lat = Number(details?.lat);
  const lng = Number(details?.lng);
  if (!lat || !lng) return null;
  return { lat, lng };
}

/**
 * Real driving distance, time and toll between two cities.
 *
 * Driving distance, not a straight line: the fare is charged on the road, and a
 * page that advertises 290 km for a 334 km trip is quoting a fare the customer
 * will not be charged. Null when it cannot be resolved, and the page then omits
 * the figure rather than inventing one.
 */
export async function getRouteFacts(from: SeoCity, to: SeoCity): Promise<RouteFacts | null> {
  const [a, b] = await Promise.all([geocodeCity(from), geocodeCity(to)]);
  if (!a || !b) return null;
  const points = `${a.lat},${a.lng};${b.lat},${b.lng}`;

  /**
   * Toll is a second Google call and a dearer one, so it is asked for only on
   * routes that touch a city the operator actually serves — the trips someone
   * might really book. The long tail of pages shows distance and time and no
   * toll line, which costs one call per pair instead of two.
   */
  const wantToll = Boolean(from.served || to.served);

  /**
   * `route-summary`, not `route`: the backend remembers the answer forever,
   * keyed on the two points sorted, so both directions of a pair share one
   * Google call and a rebuild of this site costs nothing. `route` is still
   * what the app uses for navigation, where live geometry matters.
   */
  const data = await get<{ distanceKm?: number; durationSeconds?: number; tollInr?: number }>(
    `/places/route-summary?points=${encodeURIComponent(points)}${wantToll ? '&toll=1' : ''}`,
    MONTH,
  );
  const distanceKm = Number(data?.distanceKm);
  if (!distanceKm) return null;
  return {
    distanceKm,
    durationSeconds: Number(data?.durationSeconds) || 0,
    tollInr: Number(data?.tollInr) || 0,
  };
}

/** "5h 45m" from seconds, or '' when the time is unknown. */
export function humanDuration(seconds: number): string {
  if (!seconds || seconds < 60) return '';
  // Round to whole minutes BEFORE splitting off the hours. Rounding the
  // remainder separately gives "37h 60m" for anything from 37h 59m 30s up,
  // which is how Shahjahanpur to Chennai described itself in its own search
  // snippet — and "60m" for a 59m 40s trip.
  const totalMinutes = Math.round(seconds / 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/**
 * Which route pages are built ahead of time — and why it is not all of them.
 *
 * 278 cities make 77,006 ordered pairs. Every one of them has a working page:
 * the route segment sets `dynamicParams`, so a pair nobody has asked for yet is
 * rendered on the first request — by a visitor or by a crawler — with its real
 * distance fetched then and cached afterwards. Nothing is missing.
 *
 * What is NOT done is building all 77,006 at once, for two separate reasons,
 * and the second matters more than the first:
 *
 *  1. Cost and time. Each page needs a live routing call for its real
 *     distance. Seventy-seven thousand of those on every deploy is a bill and
 *     an hours-long build for pages most of which nobody will ever open.
 *
 *  2. **It would be read as a doorway.** Publishing tens of thousands of
 *     near-identical pages in one go, from a site with no ranking history, is
 *     the exact pattern search engines demote — and the penalty lands on the
 *     whole domain, including the pages that were good. Sites that do carry
 *     route pages at that scale earned the authority first and grew into it.
 *
 * So the set below is the one worth putting in front of a crawler on day one:
 * routes touching a city the operator actually serves, and routes between the
 * country's biggest cities. The rest stay reachable, linked from their city
 * pages, and get indexed as they earn it.
 */
/**
 * Overridable from the environment, because this number is the build's bill.
 *
 * Each prerendered route page fetches its real driving distance, so 400 of
 * them is roughly 950 calls through the Places proxy on a cold cache — a few
 * dollars on the Google account, charged again on every full rebuild. Nothing
 * is lost by lowering it except how many routes a crawler finds ready on day
 * one: every pair still works, it just renders on first request instead.
 *
 * Set `SEO_PRERENDER_ROUTES` to build fewer (a verification build wants about
 * five). Unset, production gets all 400.
 */
export const PRERENDER_ROUTE_LIMIT = Number(process.env.SEO_PRERENDER_ROUTES) || 400;

/** Ranks a pair so the most searched-for routes survive the cap. */
function pairScore(from: SeoCity, to: SeoCity): number {
  let score = 0;
  if (from.served) score += 4;
  if (to.served) score += 4;
  if (from.major) score += 1;
  if (to.major) score += 1;
  return score;
}

/**
 * The route pages built at deploy time and listed in the sitemap.
 *
 * Both directions are kept: "jodhpur to jaipur cab" and "jaipur to jodhpur cab"
 * are two different searches by two different people, and each deserves the
 * page that answers it.
 */
export function priorityPairs(
  cities: SeoCity[],
  /**
   * How many to return. Defaults to the prerender cap because that is this
   * function's first caller, but the home page's link block passes its own:
   * `SEO_PRERENDER_ROUTES` exists to cut the build's Maps bill, and lowering it
   * must not quietly shrink the home page's links as well. Measured at
   * `SEO_PRERENDER_ROUTES=12` the block came out as twelve Agra routes, which
   * is how the coupling showed itself.
   */
  limit: number = PRERENDER_ROUTE_LIMIT,
): Array<{ from: SeoCity; to: SeoCity }> {
  const served = cities.filter((c) => c.served);
  const major = cities.filter((c) => c.major);
  const pairs = new Map<string, { from: SeoCity; to: SeoCity; score: number }>();

  const add = (from: SeoCity, to: SeoCity) => {
    if (from.slug === to.slug) return;
    const key = `${from.slug}>${to.slug}`;
    if (pairs.has(key)) return;
    pairs.set(key, { from, to, score: pairScore(from, to) });
  };

  // Every route into and out of a city the operator serves, to anywhere major.
  for (const s of served) for (const m of major) { add(s, m); add(m, s); }
  // And the big-city routes, which is what most national searching is.
  for (const a of major) for (const b of major) add(a, b);

  return [...pairs.values()]
    .sort((x, y) => y.score - x.score || x.from.name.localeCompare(y.from.name))
    .slice(0, limit)
    .map(({ from, to }) => ({ from, to }));
}

/**
 * Every ordered city pair there is — all 77,006 of them.
 *
 * Used by the sitemap and by the city pages' full route index. It is only
 * string work over a list already in memory: no network, no Maps calls. The
 * distance for any one of these is fetched when somebody actually opens the
 * page, and the backend then remembers it forever.
 *
 * Sorted by origin then destination so the sitemap chunks are stable between
 * builds — a URL that keeps moving between sitemap files looks like churn.
 */
export function allRoutePairs(cities: SeoCity[]): Array<{ from: SeoCity; to: SeoCity }> {
  // Cities only. Putting destinations through the cross product would multiply
  // the sitemap by journeys nobody makes — Somnath to Khajuraho is 1,400 km
  // between two pilgrimage towns with no traffic between them — and thousands
  // of pages like that is the shape of a doorway, which is penalised at the
  // domain rather than at the page. Destination routes are curated instead:
  // see `destinationRoutePairs`.
  const ordered = [...cities]
    .filter((c) => !c.destinationOnly)
    .sort((a, b) => a.slug.localeCompare(b.slug));
  const out: Array<{ from: SeoCity; to: SeoCity }> = [];
  for (const from of ordered) {
    for (const to of ordered) {
      if (from.slug !== to.slug) out.push({ from, to });
    }
  }
  return out;
}

/**
 * The destination routes built at deploy time, best first.
 *
 * `priorityPairs` cannot reach these. It is built from served × major, and a
 * destination is neither: Somnath is not a city the operator switched on and
 * not in the national city list at all. So every curated destination route —
 * the highest-intent pages on the site — would have been left to render on
 * first request, which means the first crawler to find one waits for a live
 * routing call and may give up before the page exists.
 *
 * Ranked by the origin, because that is what varies: a drive from a city the
 * operator serves is worth building before one from a city it does not.
 *
 * The default cap follows `PRERENDER_ROUTE_LIMIT` on purpose. `SEO_PRERENDER_ROUTES=5`
 * is how a verification build avoids a Maps bill, and it would be no use if
 * this set quietly built four hundred pages anyway. Override just this half
 * with `SEO_PRERENDER_DESTINATION_ROUTES`.
 */
export function destinationPriorityPairs(
  cities: SeoCity[],
  limit: number = Number(process.env.SEO_PRERENDER_DESTINATION_ROUTES) || PRERENDER_ROUTE_LIMIT,
): Array<{ from: SeoCity; to: SeoCity }> {
  return destinationRoutePairs(cities)
    .map((p) => ({ ...p, score: pairScore(p.from, p.to) }))
    .sort(
      (x, y) =>
        y.score - x.score ||
        x.from.name.localeCompare(y.from.name) ||
        x.to.name.localeCompare(y.to.name),
    )
    .slice(0, limit)
    .map(({ from, to }) => ({ from, to }));
}

/**
 * The destination routes worth advertising, both directions.
 *
 * Each destination names its own realistic origins — a pilgrim does drive
 * Mumbai to Shirdi and does not drive Kolkata to Shirdi — and only those pairs
 * are listed in the sitemap. Both directions, because the trip home is a
 * separate search with a separate intent ("shirdi to mumbai taxi" is somebody
 * who has already arrived).
 *
 * Every other pair still *works*: `/cabs/[route]` renders any two known slugs
 * on demand. They are simply not pushed at a crawler.
 */
export function destinationRoutePairs(
  cities: SeoCity[],
): Array<{ from: SeoCity; to: SeoCity }> {
  const bySlug = new Map(cities.map((c) => [c.slug, c]));
  const out: Array<{ from: SeoCity; to: SeoCity }> = [];
  const seen = new Set<string>();

  for (const d of [...RESOLVED_DESTINATIONS].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const to = bySlug.get(d.slug);
    if (!to) continue;
    for (const originSlug of d.from) {
      const from = bySlug.get(originSlug);
      // A feeder that is not a published place would make a link to a 404.
      if (!from || from.slug === to.slug) continue;
      for (const [a, b] of [
        [from, to],
        [to, from],
      ] as const) {
        const key = `${a.slug}>${b.slug}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ from: a, to: b });
      }
    }
  }
  return out;
}

/**
 * The destinations a given city has a curated route to.
 *
 * Returns the destination records, not bare cities, because the city page
 * shows what each place *is* — "Jyotirlinga on the Arabian Sea" next to
 * Somnath is the line that earns the click, and a slug cannot carry it.
 *
 * A destination the city does not name as a feeder is left out on purpose. The
 * route still works if somebody asks for it; it is just not advertised from
 * here, which is what keeps these lists honest rather than exhaustive.
 */
export function destinationsFromCity(
  cities: SeoCity[],
  from: SeoCity,
): ResolvedDestination[] {
  const published = new Set(cities.map((c) => c.slug));
  return RESOLVED_DESTINATIONS.filter(
    (d) => d.slug !== from.slug && d.from.includes(from.slug) && published.has(d.slug),
  );
}

/**
 * For a destination's own page: the places a visitor here is likely to pair it
 * with, which is the other destinations in the same state, then the rest.
 *
 * Pilgrimage travel is rarely one stop — a Somnath trip is a Dwarka trip — so
 * these links match how the journey is actually booked.
 */
export function relatedDestinations(
  cities: SeoCity[],
  self: ResolvedDestination,
  limit = 8,
): ResolvedDestination[] {
  const published = new Set(cities.map((c) => c.slug));
  const rest = RESOLVED_DESTINATIONS.filter(
    (d) => d.slug !== self.slug && published.has(d.slug),
  );
  const sameState = rest.filter((d) => d.state === self.state);
  // A shared feeder city means a shared catchment: two places the same people
  // drive to, even when they sit in different states.
  const sharesOrigin = rest.filter(
    (d) => d.state !== self.state && d.from.some((f) => self.from.includes(f)),
  );

  const out: ResolvedDestination[] = [];
  const seen = new Set<string>();
  for (const group of [sameState, sharesOrigin]) {
    for (const d of group) {
      if (seen.has(d.slug)) continue;
      seen.add(d.slug);
      out.push(d);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** The feeder cities a destination page should link back to, as SeoCity. */
export function feederCities(cities: SeoCity[], self: ResolvedDestination): SeoCity[] {
  const bySlug = new Map(cities.map((c) => [c.slug, c]));
  return self.from
    .map((slug) => bySlug.get(slug))
    .filter((c): c is SeoCity => c !== undefined && c.slug !== self.slug);
}

/**
 * Every destination from a city, grouped by state.
 *
 * The city page lists the popular two dozen as cards and then this, as one
 * collapsible block per state. That is what makes the whole set reachable: a
 * crawler landing on any city page finds a link to all 277 routes out of it,
 * so every one of the 77,006 pages is two clicks from anywhere on the site.
 *
 * `<details>` content is in the HTML whether it is open or not, so collapsing
 * it costs nothing in crawlability and saves the reader a wall of links.
 */
export function destinationsByState(
  cities: SeoCity[],
  from: SeoCity,
): Array<{ state: string; cities: SeoCity[] }> {
  const map = new Map<string, SeoCity[]>();
  for (const c of cities) {
    if (c.slug === from.slug) continue;
    // Cities only, to match `allRoutePairs`. A link here to a route that the
    // sitemap deliberately leaves out would undo that decision one city page
    // at a time; destinations are linked from their own section instead.
    if (c.destinationOnly) continue;
    const state = c.state || 'Other';
    const list = map.get(state) ?? [];
    list.push(c);
    map.set(state, list);
  }
  return [...map.entries()]
    .map(([state, list]) => ({
      state,
      cities: list.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => {
      // The city's own state first — those are the trips most likely wanted —
      // then the rest alphabetically.
      if (a.state === from.state) return -1;
      if (b.state === from.state) return 1;
      return a.state.localeCompare(b.state);
    });
}

/**
 * The destinations a city page links out to.
 *
 * This is how the long tail is discovered: a crawler that reaches
 * `/taxi/rajkot` finds real links to Rajkot→Mumbai, Rajkot→Delhi and the rest,
 * follows them, and indexes the ones that earn it. Links, not a sitemap dump.
 */
export function linkedDestinations(cities: SeoCity[], from: SeoCity, limit = 24): SeoCity[] {
  const rest = cities.filter((c) => c.slug !== from.slug && !c.destinationOnly);
  const sameState = rest.filter((c) => c.state && c.state === from.state);
  const servedCities = rest.filter((c) => c.served && !sameState.includes(c));
  const majors = rest.filter((c) => c.major && !c.served && !sameState.includes(c));

  const out: SeoCity[] = [];
  const seen = new Set<string>();
  for (const group of [sameState, servedCities, majors, rest]) {
    for (const c of group) {
      if (seen.has(c.slug)) continue;
      seen.add(c.slug);
      out.push(c);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** The states that have at least one live city, for the state landing pages. */
export function statesOf(cities: SeoCity[]): Array<{ name: string; slug: string; cities: SeoCity[] }> {
  const map = new Map<string, { name: string; slug: string; cities: SeoCity[] }>();
  for (const c of cities) {
    if (!c.state) continue;
    const slug = slugify(c.state);
    if (!slug) continue;
    const entry = map.get(slug) ?? { name: c.state, slug, cities: [] };
    entry.cities.push(c);
    map.set(slug, entry);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}
