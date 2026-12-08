import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { COMPANY } from '@/lib/company';
import { abs, cityPath, clampDescription, routePath } from '@/lib/seo';
import { getCities } from '@/lib/seo-data';
import {
  DESTINATION_KIND_LABEL,
  DESTINATION_SETS,
  resolvedSet,
} from '@/lib/destinations';
import { bookingLink } from '@/lib/trip-link';

/**
 * One page per canonical set — the page that answers "12 jyotirlinga tour by
 * car" and "char dham yatra taxi".
 *
 * This is the highest-intent page on the site and it exists because no other
 * page could carry the query. Somebody searching for the Ashtavinayak is not
 * asking about Morgaon; they are asking which eight, in what order, over how
 * many days, and which of them the car cannot reach. That is a question about
 * the set, and a multi-day hire is the answer to it.
 *
 * The pages it competes with are travel blogs that cannot quote a fare and
 * operator sites that list eight names and a phone number. Saying both — what
 * the circuit actually is, and what the car costs — is the whole opening.
 */
export const revalidate = 86400;
export const dynamicParams = false;

type Params = { set: string };

export async function generateStaticParams(): Promise<Params[]> {
  return DESTINATION_SETS.map((s) => ({ set: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { set: id } = await params;
  const set = resolvedSet(id);
  if (!set) return { title: 'Not found', robots: { index: false, follow: false } };

  const title = set.heading || `${set.name} — Cab & Tour by Road`;
  const description = clampDescription(
    `${set.knownFor}. ${set.howItIsDone}`,
  );
  const url = abs(`/destinations/${set.id}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title, description, siteName: COMPANY.brand, locale: 'en_IN' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function SetPage({ params }: { params: Promise<Params> }) {
  const { set: id } = await params;
  const set = resolvedSet(id);
  if (!set) notFound();

  const cities = await getCities();
  const byState = new Map<string, number>();
  for (const m of set.members) byState.set(m.state, (byState.get(m.state) ?? 0) + 1);

  /**
   * The cities this circuit is actually hired from.
   *
   * Taken from the members' own feeder lists and ranked by how many of them
   * name it — a city that feeds six of the eight Ashtavinayak temples is the
   * place the circuit starts, and that is worth saying rather than guessing.
   */
  const originCount = new Map<string, number>();
  for (const m of set.members) {
    for (const f of m.from) originCount.set(f, (originCount.get(f) ?? 0) + 1);
  }
  const bySlug = new Map(cities.map((c) => [c.slug, c]));
  const origins = [...originCount.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([slug, count]) => ({ city: bySlug.get(slug), count }))
    .filter((o): o is { city: NonNullable<typeof o.city>; count: number } => Boolean(o.city))
    .slice(0, 12);

  /** The base the itinerary is most likely to start from, for the CTA. */
  const base = origins[0]?.city;

  const url = abs(`/destinations/${set.id}`);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: 'Destinations', item: abs('/destinations') },
        { '@type': 'ListItem', position: 3, name: set.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: set.name,
      description: set.knownFor,
      numberOfItems: set.members.length,
      // Ordered on purpose: for the Ashtavinayak and the Chota Char Dham the
      // sequence is the yatra, not a presentation choice.
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: set.members.map((m, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: m.name,
        url: abs(cityPath(m.slug)),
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
          <Link href="/destinations" className="hover:text-ink">
            Destinations
          </Link>
          <span className="px-2">/</span>
          <span className="text-ink">{set.name}</span>
        </nav>

        <p className="mb-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
          {set.members.length} places &middot; {byState.size}{' '}
          {byState.size === 1 ? 'state' : 'states'}
        </p>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          {set.heading || set.name}
        </h1>
        <p className="mt-3 max-w-3xl text-muted">{set.knownFor}.</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={base ? bookingLink({ from: `${base.name}, ${base.state}, India`, trip: 'round' }) : bookingLink()}
            className="btn-primary"
          >
            Check fare &amp; book &rarr;
          </Link>
          <Link href="/destinations" className="btn-ghost">
            All destinations &rarr;
          </Link>
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">About the {set.name}</h2>
          <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-muted">
            {set.about.map((para) => (
              <p key={para.slice(0, 40)}>{para}</p>
            ))}
          </div>

          <div className="mt-8 max-w-3xl rounded-card bg-bg p-5 ring-1 ring-hairline/70">
            <p className="text-sm font-semibold text-ink">How it is usually done by car</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{set.howItIsDone}</p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">The {set.members.length} places, in order</h2>
          <p className="mt-2 text-sm text-muted">
            Each has its own page with the cities people drive from and what to expect when you get
            there.
          </p>
          <ol className="mt-6 space-y-3">
            {set.members.map((m, i) => (
              <li key={m.slug}>
                <Link
                  href={cityPath(m.slug)}
                  className="flex gap-4 rounded-card bg-surface p-4 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {m.name}
                      <span className="ml-2 text-xs font-normal uppercase tracking-wide text-muted">
                        {DESTINATION_KIND_LABEL[m.kind]} &middot; {m.state}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-muted">{m.knownFor}</span>
                    {m.bestTime && (
                      <span className="mt-1 block text-xs text-muted">
                        <span className="font-semibold">Season: </span>
                        {m.bestTime}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {origins.length > 0 && (
        <section className="bg-surface py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Cities this circuit is hired from</h2>
            <p className="mt-2 text-sm text-muted">
              Ranked by how much of the circuit each one is a sensible starting point for.
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {origins.map(({ city, count }) => (
                <li key={city.slug}>
                  <Link
                    href={cityPath(city.slug)}
                    className="flex items-baseline justify-between gap-3 rounded-card bg-bg px-4 py-3 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                  >
                    <span className="text-sm font-medium">Cabs from {city.name}</span>
                    <span className="shrink-0 text-xs text-muted">
                      {count} of {set.members.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {base && (
        <section className="py-12">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-2xl font-bold">Fares from {base.name}</h2>
            <p className="mt-2 text-sm text-muted">
              Each leg is priced on its own measured road distance. Booked as one round trip the
              whole circuit is charged on the distance actually driven, which is less than the legs
              added up.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {set.members
                .filter((m) => m.from.includes(base.slug))
                .map((m) => (
                  <li key={m.slug}>
                    <Link
                      href={routePath(base.slug, m.slug)}
                      className="inline-block rounded-full bg-sunken px-3 py-1.5 text-sm transition hover:bg-hairline"
                    >
                      {base.name} to {m.name}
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
