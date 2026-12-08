import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { abs, cityPath, clampDescription, routePath, socialMeta } from '@/lib/seo';
import { getCities } from '@/lib/seo-data';
import {
  DESTINATION_KIND_HEADING,
  DESTINATION_KIND_LABEL,
  DESTINATION_KIND_ORDER,
  RESOLVED_DESTINATIONS,
  RESOLVED_SETS,
} from '@/lib/destinations';

/**
 * The hub for everywhere people travel *to*.
 *
 * Two jobs. The first is to rank for the broad plural searches — "cab for
 * temple darshan", "taxi for pilgrimage tour", "best places to visit by road
 * from Gujarat" — which no city or route page can answer, because each of
 * those is about one place.
 *
 * The second is link equity. A destination page reached only from the handful
 * of city pages that name it as a feeder is a leaf; this page puts every one
 * of them a single click from the site root, which is how the newest pages on
 * the site get crawled at all.
 */
export const revalidate = 86400;

// Kept under 60 characters so Google shows all of it. The circuit names it
// used to carry — Jyotirlinga, Char Dham, Ashtavinayak — pushed the title past
// eighty and got the end of it cut off. They belong in the description and on
// the h1, which have the room.
const TITLE = 'Temple Tours & Places to Visit in India by Cab';
const DESCRIPTION =
  'Hire a car with a driver for the 12 Jyotirlingas, Char Dham, Ashtavinayak, the Shakti Peethas and every other place people travel to by road. Per-kilometre fares, and the driver waits while you are there.';

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  alternates: { canonical: abs('/destinations') },
  ...socialMeta({ url: abs('/destinations'), title: TITLE, description: clampDescription(DESCRIPTION) }),
};

export default async function DestinationsPage() {
  const cities = await getCities();
  const published = new Set(cities.map((c) => c.slug));

  /**
   * Only destinations that resolved to a published place.
   *
   * A card linking to a slug that is not in the city list would be a link to a
   * 404, and the hub page is exactly where a crawler would find it first.
   */
  const all = RESOLVED_DESTINATIONS.filter((d) => published.has(d.slug)).map((d) => ({
    ...d,
    // The route link below needs an origin that resolves to a real page, and
    // `from` is hand-written, so the first entry is not guaranteed to be one.
    origin: cities.find((c) => d.from.includes(c.slug)),
  }));

  const byKind = DESTINATION_KIND_ORDER.map((kind) => ({
    kind,
    heading: DESTINATION_KIND_HEADING[kind],
    items: all
      .filter((d) => d.kind === kind)
      .sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name)),
  })).filter((g) => g.items.length > 0);

  /** Grouped by state as well, because "places to visit in Gujarat by car" is
   *  how a lot of people actually search, and the kind grouping cannot serve
   *  it. Same links, second axis — no new pages. */
  const byState = [...new Set(all.map((d) => d.state))]
    .sort()
    .map((state) => ({
      state,
      items: all.filter((d) => d.state === state).sort((a, b) => a.name.localeCompare(b.name)),
    }));

  const url = abs('/destinations');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: 'Destinations', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: 'Destinations we drive to',
      numberOfItems: all.length,
      itemListElement: all.map((d, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: d.name,
        url: abs(cityPath(d.slug)),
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
          <span className="text-ink">Destinations</span>
        </nav>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          Temple, Pilgrimage &amp; Sightseeing Cab Tours
        </h1>
        <p className="mt-3 max-w-3xl text-muted">
          A temple, a hill station or a park is not a city, and a cab to one is not the same booking
          as a drive between two cities &mdash; the car and driver stay with you while you are
          inside, sometimes for a whole day. These are the {all.length} places we price that trip
          for, with what each one is actually like and the cities worth starting from.
        </p>
      </section>

      {/* The sets go first, above the {all.length} individual places.
          Somebody looking for the Jyotirlingas wants the circuit, not an
          alphabetical list they have to assemble it from themselves — and
          the circuit is what the multi-day hire is sold as. */}
      <section className="bg-surface py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">Pilgrimage circuits</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            The canonical sets, each with what the circuit is, how many days it takes by road, and
            which of its places the car cannot reach.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {RESOLVED_SETS.map((set) => (
              <li key={set.id}>
                <Link
                  href={`/destinations/${set.id}`}
                  className="flex h-full flex-col rounded-card bg-bg p-5 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{set.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-brand-600">
                      {set.members.length} places
                    </span>
                  </span>
                  <span className="mt-1 text-sm text-muted">{set.knownFor}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {byKind.map((group, index) => (
        <section key={group.kind} className={index % 2 === 0 ? 'py-12' : 'bg-surface py-12'}>
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">{group.heading}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={cityPath(d.slug)}
                    className={`flex h-full flex-col rounded-card p-4 ring-1 ring-hairline/70 transition hover:ring-brand-500 ${
                      index % 2 === 0 ? 'bg-surface' : 'bg-bg'
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                      {d.state}
                    </span>
                    <span className="mt-1 font-semibold">{d.name}</span>
                    <span className="mt-1 text-sm text-muted">{d.knownFor}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className={byKind.length % 2 === 0 ? 'py-12' : 'bg-surface py-12'}>
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">By state</h2>
          <p className="mt-2 text-sm text-muted">
            Open a state to see what is worth driving to in it, and the trip we price for each.
          </p>
          <div className="mt-6 divide-y divide-hairline/60">
            {byState.map((group) => (
              <details key={group.state} className="group py-3">
                <summary className="cursor-pointer list-none font-semibold">
                  {group.state}
                  <span className="ml-2 text-sm font-normal text-muted">{group.items.length}</span>
                  <span className="float-right text-muted transition group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-3 space-y-2">
                  {group.items.map((d) => (
                    <li key={d.slug} className="text-sm">
                      <Link href={cityPath(d.slug)} className="font-medium hover:text-brand-600">
                        {d.name}
                      </Link>
                      <span className="text-muted"> &middot; {DESTINATION_KIND_LABEL[d.kind]}</span>
                      {d.origin && (
                        <>
                          <span className="text-muted"> &middot; </span>
                          <Link
                            href={routePath(d.origin.slug, d.slug)}
                            className="text-muted hover:text-brand-600"
                          >
                            fare from {d.origin.name}
                          </Link>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
