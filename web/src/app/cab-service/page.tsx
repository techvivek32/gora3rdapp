import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { abs, cityPath, clampDescription, socialMeta, statePath } from '@/lib/seo';
import { getCities, statesOf } from '@/lib/seo-data';

/**
 * The index for `/cab-service/[state]`.
 *
 * Same gap as `/taxi`: the state pages existed, their parent returned a 404,
 * and Search Console was reporting it. See the comment on the city index for
 * why the parent being a real page matters beyond closing the error.
 *
 * It is deliberately a short page. Thirty-five entries with a handful of city
 * names each is the whole of it — the depth lives on the state pages, and
 * padding this one out with repeated copy is how a hub turns into the thin
 * page it was meant to prevent.
 */
export const revalidate = 86400;

const TITLE = 'Cab Service by State in India';
const DESCRIPTION =
  'Outstation and local cab service across every state in India, with a fixed per-kilometre fare. Pick a state to see the cities we drive to and what each trip costs.';

export const metadata: Metadata = {
  title: TITLE,
  description: clampDescription(DESCRIPTION),
  alternates: { canonical: abs('/cab-service') },
  ...socialMeta({
    url: abs('/cab-service'),
    title: TITLE,
    description: clampDescription(DESCRIPTION),
  }),
};

export default async function CabServiceStateIndexPage() {
  const cities = await getCities();
  const states = statesOf(cities);

  const url = abs('/cab-service');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: 'States', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: 'States we run cabs in',
      numberOfItems: states.length,
      itemListElement: states.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: abs(statePath(s.slug)),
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
          <span className="text-ink">States</span>
        </nav>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Cab Service by State</h1>
        <p className="mt-3 max-w-3xl text-muted">
          {states.length} states, {cities.length} cities. An outstation drop crosses state lines
          often enough that the state is how most people start looking &mdash; the toll and state
          tax for the whole journey is already inside the fare you are quoted.
        </p>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto max-w-5xl px-4">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {states.map((state) => {
              /* Three city names under each state, so the card says something
                 the state name alone does not and a crawler following this
                 page reaches a city page without opening the state first. */
              const sample = [...state.cities]
                .sort((a, b) => Number(b.major ?? 0) - Number(a.major ?? 0) || a.name.localeCompare(b.name))
                .slice(0, 3);

              return (
                <li
                  key={state.slug}
                  className="flex h-full flex-col rounded-card bg-bg p-5 ring-1 ring-hairline/70 transition hover:ring-brand-500"
                >
                  <Link href={statePath(state.slug)} className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{state.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-brand-600">
                      {state.cities.length} cities
                    </span>
                  </Link>
                  <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
                    {sample.map((c) => (
                      <Link key={c.slug} href={cityPath(c.slug)} className="hover:text-ink">
                        {c.name}
                      </Link>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold">Looking for a particular city?</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Every city we price, in one list.
          </p>
          <Link
            href="/taxi"
            className="mt-4 inline-flex rounded-lg bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-hairline/70 transition hover:ring-brand-500"
          >
            Browse all {cities.length} cities &rarr;
          </Link>
        </div>
      </section>
    </>
  );
}
