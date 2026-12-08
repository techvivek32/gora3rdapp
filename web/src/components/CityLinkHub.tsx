import Link from 'next/link';
import { cityPath, routePath, statePath } from '@/lib/seo';
import { getCities, placeQuery, priorityPairs, statesOf, type SeoCity } from '@/lib/seo-data';
import { DESTINATION_KIND_LABEL, RESOLVED_DESTINATIONS } from '@/lib/destinations';
import { bookingLink } from '@/lib/trip-link';

/**
 * The home page's link hub, rendered on the SERVER.
 *
 * It exists because of a measurement: the rendered home page contained the word
 * "Jaipur" zero times. The coverage chips above it are fetched by react-query
 * after the page loads, so a crawler — which is handed the HTML and nothing
 * else — saw an empty section on the single most authoritative page of the
 * site. Meanwhile 278 city pages and 35 state pages sat with no link pointing
 * at them from anywhere that mattered, which is exactly how a page ends up
 * reported as "Discovered — currently not indexed": found in the sitemap,
 * never considered worth fetching.
 *
 * So this is not decoration and it is not keyword stuffing. It is the ordinary
 * destinations block every travel site carries, and its job is to be the first
 * real link a crawler follows into the rest of the site. The counts are capped
 * on purpose: a thousand links on a home page spreads its authority so thin
 * that none of them benefit.
 */

/**
 * Picks a varied handful out of a scored list, instead of taking the top N.
 *
 * `priorityPairs` sorts by score and breaks ties alphabetically. That is right
 * for choosing WHICH 400 routes to build and wrong for choosing 24 to show: off
 * the top it reads as every Ahmedabad route then every Delhi route, and a
 * round-robin over origins only moves the problem to the other end — every
 * route pointing AT Ahmedabad. Both were measured.
 *
 * So each city is allowed into the list once, then twice, then three times, in
 * score order each pass. The first dozen come out as Ahmedabad to Delhi, Jaipur
 * to Jodhpur, Mumbai to Pune, Surat to Udaipur — which both spreads the links
 * across the site and reads like a real list of routes. Nothing is lost by not
 * listing the rest here: all 400 are in the sitemap and linked from their own
 * city pages.
 */
function spreadEnds<T extends { from: { slug: string }; to: { slug: string } }>(
  pairs: T[],
  limit: number,
  maxPerCity = 3,
): T[] {
  const out: T[] = [];
  const taken = new Set<T>();
  const uses = new Map<string, number>();
  const n = (slug: string) => uses.get(slug) ?? 0;

  for (let cap = 1; cap <= maxPerCity && out.length < limit; cap++) {
    for (const p of pairs) {
      if (out.length >= limit) break;
      if (taken.has(p)) continue;
      if (n(p.from.slug) >= cap || n(p.to.slug) >= cap) continue;
      out.push(p);
      taken.add(p);
      uses.set(p.from.slug, n(p.from.slug) + 1);
      uses.set(p.to.slug, n(p.to.slug) + 1);
    }
  }
  // Too few cities to fill the block that way — top up in plain score order.
  for (const p of pairs) {
    if (out.length >= limit) break;
    if (!taken.has(p)) out.push(p);
  }
  return out;
}

/** Links worth giving a crawler: the cities worked in, then the big ones. */
function hubCities(cities: SeoCity[], limit: number): SeoCity[] {
  const served = cities.filter((c) => c.served);
  const major = cities.filter((c) => !c.served && c.major);
  const seen = new Set<string>();
  const out: SeoCity[] = [];
  for (const c of [...served, ...major]) {
    if (seen.has(c.slug)) continue;
    seen.add(c.slug);
    out.push(c);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Twelve destinations that do not all sit in one state.
 *
 * `RESOLVED_DESTINATIONS` is grouped by state in the source, so the first
 * twelve are eight Gujarat entries and four Maharashtra ones — which makes a
 * national site look like a regional one on the page that matters most. One
 * pass per state, then a second, then the rest.
 */
function spreadStates<T extends { state: string }>(items: T[], limit: number): T[] {
  const out: T[] = [];
  const taken = new Set<T>();
  const used = new Map<string, number>();

  for (let cap = 1; cap <= 3 && out.length < limit; cap++) {
    for (const d of items) {
      if (out.length >= limit) break;
      if (taken.has(d) || (used.get(d.state) ?? 0) >= cap) continue;
      out.push(d);
      taken.add(d);
      used.set(d.state, (used.get(d.state) ?? 0) + 1);
    }
  }
  for (const d of items) {
    if (out.length >= limit) break;
    if (!taken.has(d)) out.push(d);
  }
  return out;
}

export async function CityLinkHub() {
  const cities = await getCities();
  if (!cities.length) return null;

  const pickCities = hubCities(cities, 48);

  /**
   * The destination block, and the reason it is here rather than only on
   * `/destinations`: these are the newest pages on the site, and a page whose
   * only inbound link is from a hub that itself has one inbound link does not
   * get crawled. Twelve of them on the home page fixes that, and they are the
   * twelve with the most intent behind them.
   */
  const published = new Set(cities.map((c) => c.slug));
  const places = spreadStates(
    RESOLVED_DESTINATIONS.filter((d) => published.has(d.slug)),
    12,
  );
  // 240 to choose 24 from, independent of the prerender cap, so the block
  // has enough variety to spread across different cities either way.
  const routes = spreadEnds(priorityPairs(cities, 240), 24);
  const states = statesOf(cities).slice(0, 35);

  if (!pickCities.length && !routes.length) return null;

  return (
    <section id="destinations" className="scroll-mt-24 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
        <h2 className="font-display text-[26px] font-bold leading-tight text-ink sm:text-[32px]">
          Where we drive
        </h2>
        <p className="mt-3 max-w-2xl text-[16px] text-muted">
          Every page below carries that trip&rsquo;s real road distance, drive time and fare by car
          type &mdash; not an estimate written by hand.
        </p>

        {routes.length > 0 && (
          <div className="mt-12">
            <h3 className="font-display text-[19px] font-bold text-ink">
              Popular outstation cab routes
            </h3>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {routes.map(({ from, to }) => (
                <li key={`${from.slug}>${to.slug}`}>
                  <Link
                    href={routePath(from.slug, to.slug)}
                    className="block rounded-card bg-bg px-4 py-3 text-[15px] font-medium text-ink ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {from.name} to {to.name} cab
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pickCities.length > 0 && (
          <div className="mt-12">
            <h3 className="font-display text-[19px] font-bold text-ink">Cab service by city</h3>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {pickCities.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={cityPath(c.slug)}
                    className="inline-block rounded-full bg-bg px-4 py-2 text-[14px] font-medium text-ink ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {places.length > 0 && (
          <div className="mt-12">
            <h3 className="font-display text-[19px] font-bold text-ink">
              Temples, hill stations and places to visit
            </h3>
            <p className="mt-2 max-w-2xl text-[15px] text-muted">
              A cab to a temple or a hill station is a different booking &mdash; the driver stays
              with you while you are there.
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={cityPath(d.slug)}
                    className="flex h-full flex-col rounded-card bg-bg px-4 py-3 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    <span className="text-[15px] font-medium text-ink">{d.name}</span>
                    <span className="mt-0.5 text-[13px] text-muted">
                      {DESTINATION_KIND_LABEL[d.kind]} &middot; {d.state}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* Named circuits ahead of the hub, not just the hub. These three
                are multi-day hires and among the highest-intent queries the
                site has, and the home page is the strongest internal link it
                can give them. The hub is last because it is a browse page. */}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
              <Link href="/destinations/jyotirlinga" className="text-brand-600 hover:underline">
                12 Jyotirlinga tour &rarr;
              </Link>
              <Link href="/destinations/chota-char-dham" className="text-brand-600 hover:underline">
                Char Dham yatra &rarr;
              </Link>
              <Link href="/destinations/navagraha" className="text-brand-600 hover:underline">
                Navagraha temples &rarr;
              </Link>
              <Link href="/destinations" className="text-brand-600 hover:underline">
                All the places we drive to &rarr;
              </Link>
            </div>
          </div>
        )}

        {states.length > 0 && (
          <div className="mt-12">
            <h3 className="font-display text-[19px] font-bold text-ink">Cabs by state</h3>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
              {states.map((s) => (
                <li key={s.slug}>
                  <Link href={statePath(s.slug)} className="text-muted transition hover:text-ink">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* One straight route into the form, with a real city already in it, so
            this section is a way in rather than only a way onward. */}
        {pickCities[0] && (
          <div className="mt-12">
            <Link href={bookingLink({ from: placeQuery(pickCities[0]) })} className="btn-primary">
              Check a fare now &rarr;
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
