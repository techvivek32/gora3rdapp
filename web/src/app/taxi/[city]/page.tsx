import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { abs, cityPath, clampDescription, inr, pickTitle, routePath, socialMeta, statePath } from '@/lib/seo';
import {
  destinationsByState,
  destinationsFromCity,
  feederCities,
  getCabs,
  getCities,
  linkedDestinations,
  placeQuery,
  relatedDestinations,
} from '@/lib/seo-data';
import { DESTINATION_KIND_LABEL, destinationBySlug, setsOf } from '@/lib/destinations';
import { bookingLink } from '@/lib/trip-link';
import { slugify } from '@/lib/seo';

/**
 * One page per city — the page that answers "cab service in jodhpur" and
 * "taxi jodhpur".
 *
 * A city search and a route search want different things. Someone typing a
 * route already knows where they are going and wants a price; someone typing a
 * city is still choosing, so this page's job is to show what runs from here —
 * every route out of the city, the cars, and what local hire costs — and hand
 * them on to the page that prices their trip.
 *
 * The same route also serves destinations — `/taxi/somnath`, `/taxi/shirdi`,
 * `/taxi/statue-of-unity`. Those are places people travel *to*, so the page
 * turns around: it leads with what the place is and lists the cities you can
 * be driven from, instead of listing everywhere you could go next. See
 * `src/lib/destinations.ts` for why they are a separate set.
 */
export const revalidate = 86400;
export const dynamicParams = true;

type Params = { city: string };

export async function generateStaticParams(): Promise<Params[]> {
  const cities = await getCities();
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { city: slug } = await params;
  const city = (await getCities()).find((c) => c.slug === slug);
  if (!city) return { title: 'City not found', robots: { index: false, follow: false } };

  const where = city.state ? `${city.name}, ${city.state}` : city.name;
  const place = city.destination ? destinationBySlug(city.slug) : undefined;
  // A place the operator actually runs in keeps its city framing, because the
  // hourly local hire it can sell there is worth more than the visitor angle.
  const asPlace = place && !city.served ? place : undefined;

  /**
   * A destination's snippet leads with what the place is.
   *
   * "Book a cab to Somnath at a fixed per-kilometre fare" is true of every one
   * of these pages and interesting on none of them. The curated `knownFor`
   * line is the only part of the snippet that tells somebody scanning results
   * they have found the right page, so it goes first, before the clamp can eat
   * it.
   */
  // Hourly local hire is only claimed where the operator actually runs. For
  // every other city the honest offer is the intercity trip, and the page says
  // that instead of implying a local fleet in a town it has never worked in.
  const title = asPlace
    ? pickTitle([
        `Cab to ${asPlace.name} — ${asPlace.name} Taxi Booking`,
        `Cab to ${asPlace.name} — Taxi Booking & Fare`,
        `Cab to ${asPlace.name}`,
      ])
    : city.served
      ? pickTitle([
          `Cab Service in ${city.name} — Outstation & Local Taxi`,
          `Cab Service in ${city.name} — Outstation Taxi`,
          `Cab Service in ${city.name}`,
        ])
      : pickTitle([
          `${city.name} Cab Booking — Outstation Taxi & One Way Drop`,
          `${city.name} Cab Booking — Outstation Taxi`,
          `${city.name} Cab Booking`,
        ]);
  const description = clampDescription(
    asPlace
      ? `${asPlace.knownFor}. Book a cab to ${where} at a fixed per-kilometre fare — one way or round trip, with a driver who waits while you are inside.`
      : city.served
        ? `Book an outstation or local cab in ${where} at a fixed per-kilometre fare. One way, round trip and hourly rentals with verified drivers and no hidden charges.`
        : `Book an outstation cab to or from ${where} at a fixed per-kilometre fare. One way drops and round trips with verified drivers and no hidden charges.`,
  );
  const url = abs(cityPath(city.slug));

  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialMeta({ url, title, description }),
  };
}

export default async function CityPage({ params }: { params: Promise<Params> }) {
  const { city: slug } = await params;
  const cities = await getCities();
  const city = cities.find((c) => c.slug === slug);
  if (!city) notFound();

  const cabs = await getCabs();

  /**
   * The curated editorial, when this place has any.
   *
   * Two different things, deliberately kept apart. `place` means "there is
   * hand-written copy about this place", which Haridwar and Mount Abu have
   * while also being ordinary cities. `city.destinationOnly` means "this is
   * not a city at all" — Somnath, Kevadia — and that is what decides
   * whether the page should list 277 routes out of it.
   */
  const place = city.destination ? destinationBySlug(city.slug) : undefined;
  const isPlaceOnly = Boolean(city.destinationOnly);
  /**
   * Whether the page should read as "somewhere you go" rather than "somewhere
   * you live". A city the operator runs in keeps the city framing even when it
   * is also a destination: local hire is a real offer there and the visitor
   * copy would bury it. The editorial itself still renders either way.
   */
  const asPlace = place && !city.served ? place : undefined;

  // Not all 277 others — the ones a person leaving this city is most likely to
  // be going to, which is also the set worth spending link equity on.
  const destinations = isPlaceOnly ? [] : linkedDestinations(cities, city, 24);

  /**
   * The temples, hill stations and parks you can be driven to from this city.
   * This is the section the whole destination layer exists for —
   * "popular places to visit from Ahmedabad by cab" is a search, and until now
   * the site had no page that answered it.
   */
  const tripIdeas = isPlaceOnly ? [] : destinationsFromCity(cities, city);

  /** On a destination page: the cities worth advertising a drive from. */
  const feeders = place ? feederCities(cities, place) : [];

  /** On a destination page: what people usually pair this stop with. */
  const nearby = place ? relatedDestinations(cities, place, 8) : [];

  /**
   * The canonical circuits this place is part of.
   *
   * Worth its own block rather than a line of prose: somebody who has landed
   * on Trimbakeshwar looking for one Jyotirlinga is, more often than not,
   * about to want all twelve — and the set page is the one that sells a
   * multi-day hire rather than a single drop.
   */
  const circuits = place ? setsOf(place) : [];

  /**
   * Every other city, grouped by state.
   *
   * The two dozen above are the curated ones; this is the rest, and it is what
   * makes the whole set crawlable. Without it, 76,600 of the 77,006 route
   * pages had no link pointing at them from anywhere — they worked, but only
   * if you already knew the URL.
   */
  // Not on a destination-only page. "Every cab route from Somnath" would list
  // 277 cities nobody drives to from a temple town, which is the doorway shape
  // the sitemap already refuses to publish; see `allRoutePairs`.
  const allDestinations = isPlaceOnly ? [] : destinationsByState(cities, city);
  const destinationCount = allDestinations.reduce((n, g) => n + g.cities.length, 0);
  const stateSlug = city.state ? slugify(city.state) : '';
  const inState = cities
    .filter((c) => c.slug !== city.slug && c.state === city.state && !c.destination)
    .slice(0, 20);
  const url = abs(cityPath(city.slug));
  const cheapest = cabs.length ? cabs[0] : null;

  /**
   * The questions are different for a destination.
   *
   * Somebody searching "cab to somnath" is not asking what a taxi costs in
   * Somnath - they are asking whether the car waits while they are inside, and
   * whether one day is enough. Answering the city questions there would waste
   * the only four slots the FAQ gets.
   */
  const destinationFaqs = asPlace
    ? [
        {
          q: `How do I book a cab to ${asPlace.name}?`,
          a: `Enter your own city as the pickup and ${asPlace.name} as the drop, pick a date and choose a car. The fare is worked out from the road distance and shown in full before you confirm.`,
        },
        {
          q: `Does the driver wait at ${asPlace.name}?`,
          a: `On a round trip, yes - the car and driver stay with you for the whole booking, including the hours you are not in the vehicle. Choose a one way drop only if you are not travelling back with us.`,
        },
        {
          q: `Should I book one way or a round trip to ${asPlace.name}?`,
          a: `A round trip is usually the simpler and cheaper choice for a visit, because a one way fare still has to cover the driver getting home. One way makes sense when you are carrying on somewhere else afterwards.`,
        },
        ...(asPlace.bestTime
          ? [{ q: `When is the best time to visit ${asPlace.name}?`, a: asPlace.bestTime }]
          : [
              {
                q: `Which car should I take to ${asPlace.name}?`,
                a: 'A hatchback or sedan is fine for two or three people with light luggage. Take an SUV for a family, for more than two bags, or if any part of the drive is on hill roads.',
              },
            ]),
      ]
    : [];

  const cityFaqs = [
    {
      q: `How do I book a cab in ${city.name}?`,
      a: `Enter your pickup and drop point, pick a date and choose a car. The fare is shown before you confirm, and you can pay the driver directly at the end of the trip.`,
    },
    {
      q: `What does a taxi in ${city.name} cost?`,
      a: cheapest
        ? `Outstation trips are charged per kilometre, starting at ${inr(cheapest.pricePerKm)} per km for a ${cheapest.vehicleClass || 'hatchback'}. Local hire is sold as an hourly package with a set number of kilometres included.`
        : `Outstation trips are charged per kilometre for the distance driven. Local hire is sold as an hourly package with a set number of kilometres included.`,
    },
    {
      q: `Is a one way drop available from ${city.name}?`,
      a: `Yes. A one way booking is charged only for the distance you travel, with no return fare added.`,
    },
    {
      q: 'Are the drivers verified?',
      a: 'Yes. Licence and vehicle papers are checked before a driver can take a booking, and the driver\'s name and car number are shared with you before pickup.',
    },
  ];

  const faqs = asPlace ? destinationFaqs : cityFaqs;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        // The city index, then the state. That is this page's URL parent and
        // also the route a visitor takes to reach it: the footer links the
        // index, the index groups by state, the state lists the city.
        { '@type': 'ListItem', position: 2, name: 'Cabs by city', item: abs('/taxi') },
        ...(city.state
          ? [{ '@type': 'ListItem', position: 3, name: `${city.state} cabs`, item: abs(statePath(stateSlug)) }]
          : []),
        {
          '@type': 'ListItem',
          position: city.state ? 4 : 3,
          name: asPlace ? `Cab to ${asPlace.name}` : `Cabs in ${city.name}`,
          item: url,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'TaxiService',
      '@id': `${url}#service`,
      name: asPlace ? `Cab service to ${asPlace.name}` : `Cab service in ${city.name}`,
      provider: { '@id': `${abs('/')}#organization` },
      // A temple is a Place, not a City. Declaring Somnath a city would be a
      // small lie in a machine-readable field, which is the worst place for
      // one. Haridwar, which is both, stays a City.
      areaServed:
        isPlaceOnly && place
          ? {
              '@type': 'Place',
              name: place.name,
              address: {
                '@type': 'PostalAddress',
                addressRegion: place.state,
                addressCountry: 'IN',
              },
            }
          : { '@type': 'City', name: city.name, containedInPlace: city.state || undefined },
    },
    /**
     * The place itself, declared separately from the cab service.
     *
     * `TaxiService.areaServed` says where the car goes; it says nothing about
     * what is there. A page about Somnath is also a page about a temple, and a
     * `TouristAttraction` node is how that gets said in a form a search engine
     * can use for a “places to visit” result rather than only a transport one.
     *
     * Only emitted where real editorial exists, because the only honest
     * `description` for the node is the curated blurb. A templated sentence
     * about fares would make this node noise.
     */
    ...(place
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'TouristAttraction',
            '@id': `${url}#attraction`,
            name: place.name,
            description: place.blurb,
            address: {
              '@type': 'PostalAddress',
              addressRegion: place.state,
              addressCountry: 'IN',
            },
            ...(circuits.length
              ? { isPartOf: circuits.map((c) => ({ '@type': 'ItemList', name: c.name })) }
              : {}),
          },
        ]
      : []),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="mx-auto max-w-5xl px-4 pb-10 pt-12 sm:pt-16">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span className="px-2">/</span>
          <Link href="/taxi" className="hover:text-ink">Cabs by city</Link>
          {city.state && (
            <>
              <span className="px-2">/</span>
              <Link href={statePath(stateSlug)} className="hover:text-ink">{city.state}</Link>
            </>
          )}
          <span className="px-2">/</span>
          <span className="text-ink">{city.name}</span>
        </nav>

        {place && (
          <p className="mb-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
            {DESTINATION_KIND_LABEL[place.kind]} &middot; {place.state}
          </p>
        )}

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          {asPlace
            ? `Cab to ${asPlace.name}`
            : city.served
              ? `Cab Service in ${city.name}`
              : `${city.name} Cab Booking`}
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          {asPlace ? (
            <>
              {asPlace.knownFor}. Book a car with a driver from your own city, charged per kilometre
              for the distance actually driven, with the full fare shown before you confirm.
            </>
          ) : (
            <>
              {city.served
                ? `Outstation drops, round trips and hourly local hire from ${city.name}${city.state ? `, ${city.state}` : ''}.`
                : `Outstation drops and round trips to and from ${city.name}${city.state ? `, ${city.state}` : ''}, arranged on request.`}{' '}
              Fares are charged per kilometre for the distance actually driven, and the full amount
              is shown before you confirm.
            </>
          )}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          {/* On a city page the visitor is still choosing where to go, so only
              the pickup is prefilled. On a destination page it is the other way
              round: the drop is the one thing we know for certain. */}
          <Link
            href={
              asPlace
                ? bookingLink({ to: placeQuery(city), trip: 'round' })
                : bookingLink({ from: placeQuery(city) })
            }
            className="btn-primary"
          >
            Check fare &amp; book →
          </Link>
          {city.state && (
            <Link href={statePath(stateSlug)} className="btn-ghost">
              All {city.state} cabs →
            </Link>
          )}
        </div>
      </section>

      {place && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">
              Visiting {place.name}: what to know before you set off
            </h2>
            {/* Hand-written, one place at a time. A generated paragraph here
                would read like every other cab site, which is the reason none
                of them rank for this. */}
            <p className="mt-4 max-w-3xl leading-relaxed text-muted">{place.blurb}</p>
            {place.bestTime && (
              <p className="mt-4 max-w-3xl rounded-card bg-bg p-4 text-sm ring-1 ring-hairline/70">
                <span className="font-semibold text-ink">Best time to go: </span>
                <span className="text-muted">{place.bestTime}</span>
              </p>
            )}

            {circuits.length > 0 && (
              <div className="mt-8">
                <p className="text-sm font-semibold text-ink">
                  {place.name} is one of the{' '}
                  {circuits.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && (i === circuits.length - 1 ? ' and one of the ' : ', ')}
                      <Link href={`/destinations/${c.id}`} className="text-brand-600 hover:underline">
                        {c.name}
                      </Link>
                    </span>
                  ))}
                </p>
                <p className="mt-2 max-w-3xl text-sm text-muted">
                  Most people doing the full circuit hire one car for the whole of it rather than
                  booking each temple separately. Each circuit page sets out the order, the number
                  of days, and which places the car cannot reach.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {feeders.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Book a cab to {place?.name} from your city</h2>
            <p className="mt-2 text-sm text-muted">
              Each one has its own distance, drive time and fare. Pick the city you are starting
              from.
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {feeders.map((f) => (
                <li key={f.slug}>
                  <Link
                    href={routePath(f.slug, city.slug)}
                    className="block rounded-card bg-surface px-4 py-3 text-sm font-medium ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {f.name} to {place?.name} cab
                  </Link>
                </li>
              ))}
            </ul>
            {/* The drive home is a separate search with a separate intent -
                somebody looking up "somnath to rajkot taxi" has already
                arrived - so those pages are linked, not left to the sitemap. */}
            <h3 className="mt-10 text-lg font-semibold">Leaving {place?.name}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {feeders.map((f) => (
                <li key={`back-${f.slug}`}>
                  <Link
                    href={routePath(city.slug, f.slug)}
                    aria-label={`${place?.name} to ${f.name} cab`}
                    className="inline-block rounded-full bg-sunken px-3 py-1.5 text-sm transition hover:bg-hairline"
                  >
                    to {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {tripIdeas.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Popular places to visit from {city.name} by cab</h2>
            <p className="mt-2 text-sm text-muted">
              Temples, hill stations and parks people hire a car for, rather than a list of other
              cities. The driver stays with you for the whole trip.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tripIdeas.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={routePath(city.slug, d.slug)}
                    className="flex h-full flex-col rounded-card bg-bg p-4 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                      {DESTINATION_KIND_LABEL[d.kind]}
                    </span>
                    <span className="mt-1 font-semibold">
                      {city.name} to {d.name}
                    </span>
                    <span className="mt-1 text-sm text-muted">{d.knownFor}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/destinations" className="mt-6 inline-block text-sm font-semibold text-brand-600 hover:underline">
              All the places we drive to →
            </Link>
          </div>
        </section>
      )}

      {destinations.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Popular cab routes from {city.name}</h2>
            <p className="mt-2 text-sm text-muted">
              Each route has its own fare, distance and drive time.
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={routePath(city.slug, d.slug)}
                    className="block rounded-card bg-bg px-4 py-3 text-sm font-medium ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {city.name} to {d.name} cab
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {destinationCount > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Every cab route from {city.name}</h2>
            <p className="mt-2 text-sm text-muted">
              We price a trip from {city.name} to all {destinationCount} cities below, each with its
              own distance, drive time and fare. Open a state to see its routes.
            </p>
            {/* Collapsed, but every link is in the HTML either way — which is
                the point: this is how a crawler reaches the route pages that
                are not in the curated list above. */}
            <div className="mt-6 divide-y divide-hairline/60">
              {allDestinations.map((group) => (
                <details key={group.state} className="group py-3" open={group.state === city.state}>
                  <summary className="cursor-pointer list-none font-semibold">
                    {group.state}
                    <span className="ml-2 text-sm font-normal text-muted">
                      {group.cities.length}
                    </span>
                    <span className="float-right text-muted transition group-open:rotate-45">+</span>
                  </summary>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {group.cities.map((d) => (
                      <li key={d.slug}>
                        <Link
                          href={routePath(city.slug, d.slug)}
                          aria-label={`${city.name} to ${d.name} cab`}
                          className="inline-block rounded-full bg-sunken px-3 py-1.5 text-sm transition hover:bg-hairline"
                        >
                          {d.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {cabs.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Cars available in {city.name}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cabs.map((cab) => (
                <li key={cab.name} className="rounded-card bg-surface p-4 ring-1 ring-hairline/70">
                  <p className="font-semibold">{cab.name}</p>
                  <p className="mt-1 text-xs text-muted">
                    {cab.vehicleClass} · {cab.seats} seats
                  </p>
                  <p className="mt-2 text-sm font-semibold text-brand-600">
                    {inr(cab.pricePerKm)}/km
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {nearby.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Often visited on the same trip</h2>
            <p className="mt-2 text-sm text-muted">
              Hiring a car for several days costs less per place than booking each leg separately.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {nearby.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={cityPath(d.slug)}
                    className="flex h-full flex-col rounded-card bg-bg p-4 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                      {DESTINATION_KIND_LABEL[d.kind]} &middot; {d.state}
                    </span>
                    <span className="mt-1 font-semibold">{d.name}</span>
                    <span className="mt-1 text-sm text-muted">{d.knownFor}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {inState.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Other cities we serve in {city.state}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {inState.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={cityPath(c.slug)}
                    className="inline-block rounded-full bg-bg px-4 py-2 text-sm font-medium ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">
            {asPlace
              ? `Booking a cab to ${asPlace.name} — common questions`
              : `Booking a cab in ${city.name} — common questions`}
          </h2>
          <div className="mt-6 divide-y divide-hairline">
            {faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none font-semibold">
                  {f.q}
                  <span className="float-right text-muted transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
