import { abs, cityPath, routePath, statePath } from './seo';
import { DESTINATION_SETS } from './destinations';
import {
  allRoutePairs,
  destinationRoutePairs,
  getCities,
  statesOf,
  type SeoCity,
} from './seo-data';

/**
 * How the sitemap is split, in one place so the index and the files agree.
 *
 * There are 77,006 route pages. A single sitemap may hold 50,000 URLs and
 * 50MB, so one file cannot carry them and an index is required. Chunks of
 * 25,000 keep each file around 2MB — comfortably inside every limit, quick to
 * generate, and quick for a crawler to pull.
 *
 * This replaced a `sitemap.ts` that listed 717 URLs: the 400 prerendered
 * routes plus the city and state pages. Every other route page worked and was
 * simply never advertised, so the only way a crawler could find one was to
 * walk an internal link to it. Now all of them are listed.
 *
 * **The reason this became affordable:** `/places/route-summary` on the
 * backend caches a city pair's distance permanently, and both directions share
 * one row. Before that, inviting a crawler to walk 77,006 pages meant roughly
 * 154,000 Google Directions calls, repeated every time a cache expired. Now it
 * is at most one call per unordered pair, ever, and only for pages somebody
 * actually opens.
 */
export const ROUTE_CHUNK = 25_000;

/**
 * A brake on how many route URLs are advertised, in case they need one.
 *
 * Unset — and it is unset — every pair is listed, which is the point of this
 * change. It exists because publishing tens of thousands of same-shaped pages
 * from a domain with no ranking history is the pattern search engines demote
 * as a doorway, and the penalty lands on the whole site rather than the pages
 * that caused it. The pages here are not empty — each carries a real measured
 * distance, drive time and fare — so the risk is judged worth taking.
 *
 * If Search Console later fills with "Discovered — currently not indexed", or
 * worse, set `SEO_SITEMAP_ROUTES` to a smaller number and redeploy. The routes
 * that survive the cut are the ones touching a city the operator serves, then
 * the big-city pairs. Nothing is deleted: every page still works and is still
 * linked from its city page, it is just no longer advertised.
 */
const SITEMAP_ROUTE_LIMIT = Number(process.env.SEO_SITEMAP_ROUTES) || 0;

export interface SitemapEntry {
  loc: string;
  priority?: number;
}

/** How worth advertising a pair is, used only when the limit above is set. */
function advertScore(p: { from: SeoCity; to: SeoCity }): number {
  return (
    (p.from.served ? 2 : 0) + (p.to.served ? 2 : 0) + (p.from.major ? 1 : 0) + (p.to.major ? 1 : 0)
  );
}

/**
 * The route pairs the sitemap advertises — all of them unless capped.
 *
 * The order stays the slug order `allRoutePairs` produced, even when capped,
 * so a URL does not migrate between sitemap files between builds.
 */
const pairKey = (p: { from: SeoCity; to: SeoCity }) => `${p.from.slug}>${p.to.slug}`;

function sitemapPairs(cities: SeoCity[]): Array<{ from: SeoCity; to: SeoCity }> {
  // Routes `coreEntries` already advertises at 0.9 are dropped here, or the
  // same URL would appear twice under the one index with two different
  // priorities. Only pairs between two ordinary cities can collide: a
  // destination-only place is not in the cross product at all.
  const promoted = new Set(destinationRoutePairs(cities).map(pairKey));
  const all = allRoutePairs(cities).filter((p) => !promoted.has(pairKey(p)));
  if (!SITEMAP_ROUTE_LIMIT || SITEMAP_ROUTE_LIMIT >= all.length) return all;

  const keep = new Set(
    [...all]
      .sort((a, b) => advertScore(b) - advertScore(a))
      .slice(0, SITEMAP_ROUTE_LIMIT)
      .map(pairKey),
  );
  return all.filter((p) => keep.has(pairKey(p)));
}

/** The sitemap files that exist, in the order the index lists them. */
export async function sitemapFiles(): Promise<string[]> {
  const cities = await getCities();
  const chunks = Math.max(1, Math.ceil(sitemapPairs(cities).length / ROUTE_CHUNK));
  return ['core.xml', ...Array.from({ length: chunks }, (_, i) => `routes-${i}.xml`)];
}

/**
 * The pages that are not route pages: home, the two public sections, every
 * city and every state. Small enough to be one file, and the one worth
 * crawling first, so it is listed first in the index.
 */
export async function coreEntries(): Promise<SitemapEntry[]> {
  const cities = await getCities();

  // Destinations are listed ahead of the long tail of cities and at a higher
  // priority. "ahmedabad to somnath taxi" is a query with a trip already
  // decided behind it, which is worth more than a city page nobody searches
  // by name — and these are the pages carrying hand-written copy.
  const places = cities.filter((c: SeoCity) => c.destination);
  const plainCities = cities.filter((c: SeoCity) => !c.destination);

  return [
    { loc: abs('/'), priority: 1 },
    { loc: abs('/destinations'), priority: 0.9 },
    // The circuit pages carry the most intent of anything on the site — a
    // Char Dham search is a ten-day hire — and there are twelve of them, so
    // they cost nothing to advertise at the top.
    ...DESTINATION_SETS.map((s) => ({ loc: abs(`/destinations/${s.id}`), priority: 0.9 })),
    // The two indexes above the city and state pages. They are listed high
    // because they are the only pages linking to every city and every state,
    // so a crawler that takes them first discovers the rest without having to
    // trust the long files below.
    { loc: abs('/taxi'), priority: 0.8 },
    { loc: abs('/cab-service'), priority: 0.8 },
    { loc: abs('/cabs'), priority: 0.7 },
    { loc: abs('/pool'), priority: 0.6 },
    { loc: abs('/support'), priority: 0.3 },
    ...places.map((c: SeoCity) => ({ loc: abs(cityPath(c.slug)), priority: 0.9 })),
    ...destinationRoutePairs(cities).map(({ from, to }) => ({
      loc: abs(routePath(from.slug, to.slug)),
      priority: 0.9,
    })),
    ...plainCities.map((c: SeoCity) => ({ loc: abs(cityPath(c.slug)), priority: 0.7 })),
    ...statesOf(cities).map((s) => ({ loc: abs(statePath(s.slug)), priority: 0.6 })),
  ];
}

/**
 * One chunk of route URLs.
 *
 * No `changefreq` and no `lastmod` on these. Both are hints search engines
 * largely ignore, and at 77,006 URLs they are the difference between a 2MB
 * file and a 6MB one. `priority` is kept only to separate the routes the
 * operator actually serves from the national long tail.
 */
export async function routeEntries(index: number): Promise<SitemapEntry[] | null> {
  const cities = await getCities();
  const pairs = sitemapPairs(cities);
  const start = index * ROUTE_CHUNK;
  if (index < 0 || start >= pairs.length) return null;

  return pairs.slice(start, start + ROUTE_CHUNK).map(({ from, to }) => ({
    loc: abs(routePath(from.slug, to.slug)),
    priority: from.served || to.served ? 0.8 : 0.5,
  }));
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function urlsetXml(entries: SitemapEntry[]): string {
  const body = entries
    .map(
      (e) =>
        `<url><loc>${escapeXml(e.loc)}</loc>` +
        (e.priority != null ? `<priority>${e.priority}</priority>` : '') +
        '</url>',
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

export function indexXml(files: string[], lastModified: Date): string {
  const stamp = lastModified.toISOString();
  const body = files
    .map(
      (f) =>
        `<sitemap><loc>${escapeXml(abs(`/sitemaps/${f}`))}</loc><lastmod>${stamp}</lastmod></sitemap>`,
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`;
}

export const XML_HEADERS = {
  'Content-Type': 'application/xml; charset=utf-8',
  // A day on the CDN edge and in any proxy in front of this.
  'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
};
