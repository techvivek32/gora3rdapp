import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { RouteStory } from '@/components/RouteStory';
import { routeCopy } from '@/lib/route-copy';
import { destinationBySlug } from '@/lib/destinations';
import { abs, cityPath, clampDescription, inr, parseRouteSlug, pickTitle, routePath, socialMeta } from '@/lib/seo';
import {
  destinationPriorityPairs,
  getCabs,
  getCities,
  getRouteFacts,
  humanDuration,
  linkedDestinations,
  placeQuery,
  priorityPairs,
  type SeoCity,
} from '@/lib/seo-data';
import { bookingLink } from '@/lib/trip-link';

/**
 * One page per city pair — the page that answers "jodhpur to jaipur cab".
 *
 * This is the part of the site a search engine can actually rank for an
 * intercity query. The home page says the company drives people places; this
 * says how far Jodhpur is from Jaipur, how long it takes, what each class of
 * car costs per kilometre and what the fare does and does not include. That is
 * a real answer, which is the only kind worth publishing: a grid of pages that
 * differ only in two swapped city names is a doorway, and gets treated as one.
 *
 * Rendered statically and revalidated daily, so a crawler is served HTML with
 * the numbers already in it rather than an empty shell that fills in after
 * JavaScript runs.
 */
export const revalidate = 86400;

/**
 * The reason every city pair in the country works without all of them being
 * built: a route that was not prerendered is rendered on its first request —
 * crawler or visitor — with its real distance fetched then, and cached from
 * that point on. `generateStaticParams` below picks only the ones worth having
 * ready in advance.
 */
export const dynamicParams = true;

type Params = { route: string };

export async function generateStaticParams(): Promise<Params[]> {
  const cities = await getCities();
  const slug = ({ from, to }: { from: SeoCity; to: SeoCity }) => `${from.slug}-to-${to.slug}`;
  // Curated destination routes are built alongside the city ones rather than
  // competing with them for the same cap. They are a separate, deliberately
  // short list, and they carry the most intent on the site: nobody searches
  // "ahmedabad to somnath taxi" without a trip already decided.
  const routes = new Set([
    ...priorityPairs(cities).map(slug),
    ...destinationPriorityPairs(cities).map(slug),
  ]);
  return [...routes].map((route) => ({ route }));
}

/** Resolves the two cities in the slug, or null when either is not ours. */
async function resolve(routeSlug: string): Promise<{ from: SeoCity; to: SeoCity } | null> {
  const parsed = parseRouteSlug(routeSlug);
  if (!parsed) return null;
  const cities = await getCities();
  const from = cities.find((c) => c.slug === parsed.from);
  const to = cities.find((c) => c.slug === parsed.to);
  if (!from || !to) return null;
  return { from, to };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { route } = await params;
  const pair = await resolve(route);
  if (!pair) return { title: 'Cab route not found', robots: { index: false, follow: false } };

  const { from, to } = pair;
  const facts = await getRouteFacts(from, to);
  const km = facts ? `${Math.round(facts.distanceKm)} km` : '';
  const time = facts ? humanDuration(facts.durationSeconds) : '';

  // Longest first. "Thiruvananthapuram to Visakhapatnam" leaves no room for
  // the qualifier, and a title cut off mid-phrase reads worse than a short
  // one that says the same thing.
  //
  // The qualifier is "taxi fare" and "distance" because that is what people
  // actually type. Search Console has these pages surfacing for "dimapur to
  // kohima taxi fare" and "korba to ayodhya distance" while the title offered
  // neither word — it said "One Way & Round Trip", which nobody searches for.
  // The distance leads the longest variant: a result that already answers
  // "how far is it" earns the click over one that only promises a form.
  const title = pickTitle([
    ...(km ? [`${from.name} to ${to.name} Taxi Fare & Distance — ${km}`] : []),
    `${from.name} to ${to.name} Taxi Fare & Distance`,
    `${from.name} to ${to.name} Taxi Fare`,
    `${from.name} to ${to.name} Cab`,
  ]);

  /**
   * A route with hand-written copy gets a hand-written snippet too.
   *
   * The generic sentence below is word-for-word identical on tens of thousands
   * of pages, which is precisely the kind of result nobody clicks. Where there
   * is something specific to say about the road, it goes early enough in the
   * string to survive the 158-character clamp.
   */
  const copy = routeCopy(from.slug, to.slug);

  /**
   * Where the drop is a destination, its own line stands in for the generic
   * middle of the snippet.
   *
   * There are thousands of these pages and the templated sentence is word for
   * word the same on all of them. One curated clause about the place at the
   * other end - "The first of the twelve Jyotirlingas, on the Arabian Sea" -
   * is the difference between a result nobody clicks and one somebody does,
   * and it costs nothing per page because it is written once per destination.
   */
  const place = to.destination ? destinationBySlug(to.slug) : undefined;
  const hook = copy?.metaHook || (place ? `${place.knownFor}. The driver waits while you are there.` : '');

  const description = clampDescription(
    hook
      ? `${from.name} to ${to.name} cab${km ? `, ${km}${time ? ` in about ${time}` : ''}` : ''}. ${hook}`
      : // The distance goes first, not third. A snippet that opens with the
        // number answers the "how far" query in the result itself, and the
        // old opener spent its first sixty characters on a sentence that read
        // the same on every one of these pages before reaching anything a
        // searcher asked for.
        (km
          ? `${from.name} to ${to.name} is ${km}${time ? `, about ${time}` : ''} by road. Taxi fare is fixed per kilometre`
          : `Book a ${from.name} to ${to.name} taxi at a fixed per-kilometre fare`) +
        ' — hatchback, sedan or SUV. Verified drivers, no hidden charges.',
  );
  const url = abs(routePath(from.slug, to.slug));

  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialMeta({ url, title, description }),
    // Stated outright because this page sits under /cabs, and the layout there
    // marks the fare-results screen `noindex`. Metadata is inherited down the
    // segment, so without this line every route page would quietly inherit it
    // — the whole set of pages this work exists to publish, hidden by one
    // sensible decision about a different page.
    robots: { index: true, follow: true },
  };
}

export default async function RoutePage({ params }: { params: Promise<Params> }) {
  const { route } = await params;
  const pair = await resolve(route);
  if (!pair) notFound();

  const { from, to } = pair;
  const [facts, cabs, cities] = await Promise.all([getRouteFacts(from, to), getCabs(), getCities()]);

  /** Hand-written editorial, for the handful of routes that have it. */
  const copy = routeCopy(from.slug, to.slug);

  /** Editorial about the place at the other end, where there is any. */
  const place = to.destination ? destinationBySlug(to.slug) : undefined;

  const km = facts ? Math.round(facts.distanceKm) : 0;
  const time = facts ? humanDuration(facts.durationSeconds) : '';
  const url = abs(routePath(from.slug, to.slug));

  /** Base fare only, and labelled as such everywhere it appears. */
  const quote = (perKm: number) => (km ? Math.round(km * perKm) : 0);
  const cheapest = cabs.length ? cabs[0] : null;

  /**
   * Other routes from the same origin, so the set links to itself.
   *
   * With 278 cities this is also how a crawler finds the pages that were never
   * prerendered — it follows these links rather than being handed a sitemap of
   * seventy-seven thousand URLs.
   */
  const siblings = linkedDestinations(cities, from, 12).filter((c) => c.slug !== to.slug);

  /**
   * Route-specific questions first, then the generic ones.
   *
   * Six of the hand-written entries answer the one way question in terms of
   * that particular road, which would leave the page carrying two near
   * identical questions — and a FAQPage schema full of those reads as padding
   * rather than help. So the generic one steps aside when a specific one has
   * already covered it.
   */
  const storyFaqs = copy?.faqs ?? [];
  const storyCovers = (topic: RegExp) => storyFaqs.some((f) => topic.test(f.q));

  /**
   * On a trip to a temple or a hill station this is the real question, and it
   * is not answered anywhere in the generic set: the fare is for a car and a
   * driver, including the hours the car is parked outside while you are in.
   */
  const placeFaqs = place
    ? [
        {
          q: `Will the driver wait at ${to.name}?`,
          a: `On a round trip, yes. The car and driver stay with you for the whole booking, including the time you spend at ${to.name}. A one way drop ends when you arrive, so choose that only if you are not travelling back.`,
        },
      ]
    : [];

  const genericFaqs = [
    {
      q: `What is the ${from.name} to ${to.name} cab fare?`,
      a:
        cheapest && km
          ? `The base fare starts at about ${inr(quote(cheapest.pricePerKm))} for a ${cheapest.vehicleClass || 'hatchback'} ` +
            `over roughly ${km} km, charged at ${inr(cheapest.pricePerKm)} per kilometre. Toll, state tax, parking, driver allowance and GST are additional. ` +
            `Larger cars cost more per kilometre; the exact fare for your date is shown before you confirm.`
          : `The fare is charged per kilometre for the distance actually driven, with the exact amount shown before you confirm the booking.`,
    },
    {
      q: `How far is ${to.name} from ${from.name}?`,
      a: km
        ? `About ${km} km by road${time ? `, which usually takes around ${time} in a car` : ''}.`
        : `The road distance is measured for your exact pickup and drop points when you request a fare.`,
    },
    {
      q: `Is a one way ${from.name} to ${to.name} taxi available?`,
      a: `Yes. A one way booking is charged for the distance you travel only — there is no return fare added. A round trip is priced separately and can be booked for the same route.`,
    },
    {
      q: 'What is included in the fare?',
      a: 'The quoted fare covers the distance driven at the per-kilometre rate for the car you choose. Toll, state tax and parking are paid to the driver during the trip on the Best Price option, or included upfront on the All Inclusive option.',
    },
    {
      q: 'Do I need to pay in advance?',
      a: 'No. You can pay the driver directly at the end of the trip, or pay part of the fare online when booking if you prefer.',
    },
  ].filter((f) => !(/one way/i.test(f.q) && storyCovers(/one way/i)));

  const faqs = [...storyFaqs, ...placeFaqs, ...genericFaqs];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: `Cabs in ${from.name}`, item: abs(cityPath(from.slug)) },
        { '@type': 'ListItem', position: 3, name: `${from.name} to ${to.name}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      serviceType: 'Intercity cab booking',
      name: `${from.name} to ${to.name} cab`,
      provider: { '@id': `${abs('/')}#organization` },
      areaServed: [
        { '@type': 'City', name: from.name },
        { '@type': 'City', name: to.name },
      ],
      ...(cheapest && km
        ? {
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: String(quote(cheapest.pricePerKm)),
              description: `Base fare from ${from.name} to ${to.name} for a ${cheapest.vehicleClass || 'hatchback'}, before toll, state tax, parking and GST.`,
              availability: 'https://schema.org/InStock',
              url,
            },
          }
        : {}),
    },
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

      <section className="relative mx-auto max-w-5xl px-4 pb-10 pt-12 sm:pt-16">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span className="px-2">/</span>
          <Link href={cityPath(from.slug)} className="hover:text-ink">{from.name}</Link>
          <span className="px-2">/</span>
          <span className="text-ink">{to.name}</span>
        </nav>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          {from.name} to {to.name} Cab
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          {copy?.lede ?? (
            <>
              Book a one way or round trip taxi from {from.name} to {to.name} at a fixed
              per-kilometre fare. You pay for the distance you travel — there is no return charge on
              a one way trip.
            </>
          )}
        </p>

        {(km > 0 || time) && (
          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {km > 0 && (
              <div className="rounded-card bg-surface p-4 ring-1 ring-hairline/70">
                <dt className="text-xs uppercase tracking-wide text-muted">Road distance</dt>
                <dd className="mt-1 text-2xl font-bold">{km} km</dd>
              </div>
            )}
            {time && (
              <div className="rounded-card bg-surface p-4 ring-1 ring-hairline/70">
                <dt className="text-xs uppercase tracking-wide text-muted">Typical drive time</dt>
                <dd className="mt-1 text-2xl font-bold">{time}</dd>
              </div>
            )}
            {cheapest && km > 0 && (
              <div className="rounded-card bg-surface p-4 ring-1 ring-hairline/70">
                <dt className="text-xs uppercase tracking-wide text-muted">Base fare from</dt>
                <dd className="mt-1 text-2xl font-bold">{inr(quote(cheapest.pricePerKm))}</dd>
              </div>
            )}
          </dl>
        )}

        {/* The whole point of the page, and it carries the trip with it: both
            cities and the direction travel in the link, so the form opens with
            this route already in it rather than asking for it a second time. */}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={bookingLink({ from: placeQuery(from), to: placeQuery(to), trip: 'oneway' })}
            className="btn-primary"
          >
            Check fare &amp; book →
          </Link>
          <Link
            href={bookingLink({ from: placeQuery(from), to: placeQuery(to), trip: 'round' })}
            className="btn-ghost"
          >
            Round trip fare →
          </Link>
          <Link href={routePath(to.slug, from.slug)} className="btn-ghost">
            {to.name} to {from.name} →
          </Link>
        </div>
      </section>

      {cabs.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">
              {from.name} to {to.name} taxi fare by car type
            </h2>
            <p className="mt-2 text-sm text-muted">
              Rates are per kilometre for the distance driven.
              {km > 0 ? ` The amounts below are for roughly ${km} km.` : ''} Toll, state tax,
              parking, driver allowance and GST are additional and shown before you confirm.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="py-3 pr-4 font-semibold">Car</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">Seats</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">Per km</th>
                    {km > 0 && <th scope="col" className="py-3 font-semibold">Base fare</th>}
                  </tr>
                </thead>
                <tbody>
                  {cabs.map((cab) => (
                    <tr key={cab.name} className="border-b border-hairline/60">
                      <td className="py-3 pr-4">
                        <span className="font-semibold">{cab.name}</span>
                        {cab.vehicleClass && (
                          <span className="block text-xs text-muted">{cab.vehicleClass}</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">{cab.seats}</td>
                      <td className="py-3 pr-4">{inr(cab.pricePerKm)}/km</td>
                      {km > 0 && <td className="py-3 font-semibold">{inr(quote(cab.pricePerKm))}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {facts && facts.tollInr > 0 && (
              <p className="mt-4 text-xs text-muted">
                Toll on this route is roughly {inr(facts.tollInr)} each way and is paid during the
                trip unless you choose the All Inclusive fare.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Written once per destination and shown on every route into it. The
          road is the subject of `RouteStory` below; this is the place at the
          end of it, which is what the traveller came for. */}
      {place && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">About {place.name}</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted">{place.blurb}</p>
            {place.bestTime && (
              <p className="mt-4 max-w-3xl rounded-card bg-bg p-4 text-sm ring-1 ring-hairline/70">
                <span className="font-semibold text-ink">Best time to go: </span>
                <span className="text-muted">{place.bestTime}</span>
              </p>
            )}
            <Link
              href={cityPath(to.slug)}
              className="mt-5 inline-block text-sm font-semibold text-brand-600 hover:underline"
            >
              Cabs to {place.name} from other cities &rarr;
            </Link>
          </div>
        </section>
      )}

      {/* Only the routes somebody has written about. Everywhere else this is
          absent and the page is exactly what it was. */}
      {copy && <RouteStory copy={copy} fromName={from.name} toName={to.name} />}

      {/* The hairline exists because the story section above shares this
          section's background, and two unseparated bands of body-coloured text
          read as one very long block. */}
      <section className={copy ? 'border-t border-hairline/60 py-12' : 'py-12'}>
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">
            {from.name} to {to.name} cab — common questions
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

      {siblings.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Other cabs from {from.name}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {siblings.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={routePath(from.slug, c.slug)}
                    className="inline-block rounded-full bg-sunken px-4 py-2 text-sm font-medium transition hover:bg-hairline"
                  >
                    {from.name} to {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
