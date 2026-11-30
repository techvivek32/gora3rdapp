import Link from 'next/link';
import { cityPath, routePath, statePath } from '@/lib/seo';
import { getCities, placeQuery, priorityPairs, statesOf, type SeoCity } from '@/lib/seo-data';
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

export async function CityLinkHub() {
  const cities = await getCities();
  if (!cities.length) return null;

  const pickCities = hubCities(cities, 48);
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
