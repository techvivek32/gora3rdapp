import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { abs, cityPath, clampDescription, socialMeta, statePath } from '@/lib/seo';
import { getCities, statesOf } from '@/lib/seo-data';

/**
 * The index for `/taxi/[city]`.
 *
 * It did not exist. Every city page lived at `/taxi/<city>` while `/taxi`
 * itself returned a 404 — which Search Console was reporting, and which is
 * what anyone gets who trims a URL back to its parent. The same was true of
 * `/cab-service`; see the sibling page.
 *
 * Beyond closing the 404 it does the job `/destinations` does for places:
 * puts every city one click from the site root. A city page is otherwise
 * reachable only from the handful of other city pages that happen to name it,
 * or from the sitemap, and a page a crawler reaches only through a sitemap is
 * the last one it comes back to.
 */
export const revalidate = 86400;

const TITLE = 'Cab Booking by City in India';
const DESCRIPTION =
  'Every city we price an outstation or local cab for, grouped by state. Fixed per-kilometre fares, verified drivers, and no charge for the return leg you are not travelling.';

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  alternates: { canonical: abs('/taxi') },
  ...socialMeta({ url: abs('/taxi'), title: TITLE, description: clampDescription(DESCRIPTION) }),
};

export default async function TaxiCityIndexPage() {
  const cities = await getCities();
  const states = statesOf(cities);

  /**
   * The cities the operator has actually switched on, pulled to the top.
   *
   * A visitor who lands here from a broad search wants to know whether we work
   * where they are before they read a list of 278 names, and these are the
   * pages with a real driver supply behind them.
   */
  const served = cities.filter((c) => c.served).sort((a, b) => a.name.localeCompare(b.name));

  const url = abs('/taxi');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: 'Cities', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: 'Cities we book cabs in',
      numberOfItems: cities.length,
      itemListElement: cities.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        url: abs(cityPath(c.slug)),
      })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="mx-auto max-w-5xl px-4 pb-10 pt-12 sm:pt-16">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span className="px-2">/</span>
          <span className="text-ink">Cities</span>
        </nav>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Cab Booking by City</h1>
        <p className="mt-3 max-w-3xl text-muted">
          We price a cab to and from {cities.length} cities across {states.length} states. Open a
          city to see what the drive costs from there, which routes people take most, and what a
          round trip comes to &mdash; the fare is per kilometre and fixed before you book.
        </p>
      </section>

      {served.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Cities we operate in</h2>
            <p className="mt-2 max-w-3xl text-sm text-muted">
              Our own drivers and vehicles are based here, so a car can usually be arranged the same
              day. Everywhere else is still bookable &mdash; the car comes from the nearest of these.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {served.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={cityPath(c.slug)}
                    className="inline-flex rounded-lg bg-bg px-3 py-2 text-sm font-semibold ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Grouped by state rather than one alphabetical run of 278 names.
          "cab service in Kerala" is a real search and this is the only page
          that can answer it with the whole list; the state pages themselves
          are linked from each heading. */}
      <section className={served.length > 0 ? 'py-12' : 'bg-surface py-12'}>
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">Every city, by state</h2>
          <div className="mt-6 divide-y divide-hairline/60">
            {states.map((state) => (
              <details key={state.slug} className="group py-3">
                <summary className="cursor-pointer list-none font-semibold">
                  {state.name}
                  <span className="ml-2 text-sm font-normal text-muted">{state.cities.length}</span>
                  <span className="float-right text-muted transition group-open:rotate-45">+</span>
                </summary>
                <div className="pb-2 pt-3">
                  <Link
                    href={statePath(state.slug)}
                    className="text-sm font-semibold text-brand-600 hover:underline"
                  >
                    Cab service across {state.name} &rarr;
                  </Link>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    {[...state.cities]
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((c) => (
                        <li key={c.slug}>
                          <Link href={cityPath(c.slug)} className="text-sm text-muted hover:text-ink">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
