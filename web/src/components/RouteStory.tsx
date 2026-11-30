import type { RouteCopy } from '@/lib/route-copy';

/**
 * The hand-written half of a route page.
 *
 * Renders nothing at all when a route has no entry in `route-copy.ts`, which
 * is almost all of them — so the generated pages are untouched and this only
 * appears where somebody actually wrote about the road.
 *
 * Server-rendered, like the rest of the page: the whole point is that a crawler
 * sees this text in the HTML rather than after JavaScript runs.
 */
export function RouteStory({
  copy,
  fromName,
  toName,
}: {
  copy: RouteCopy;
  fromName: string;
  toName: string;
}) {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-5xl px-4">
        <h2 className="text-2xl font-bold">
          The {fromName} to {toName} road
        </h2>

        <div className="mt-5 max-w-3xl space-y-4">
          {copy.road.map((para) => (
            <p key={para.slice(0, 40)} className="text-[0.975rem] leading-relaxed text-muted">
              {para}
            </p>
          ))}
        </div>

        {copy.tips.length > 0 && (
          <>
            <h3 className="mt-10 text-lg font-bold">Before you go</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {copy.tips.map((tip) => (
                <li
                  key={tip.title}
                  className="rounded-card bg-surface p-4 ring-1 ring-hairline/70"
                >
                  <p className="font-semibold leading-snug">{tip.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{tip.body}</p>
                </li>
              ))}
            </ul>
          </>
        )}

        {copy.stops && copy.stops.length > 0 && (
          <>
            <h3 className="mt-10 text-lg font-bold">Worth stopping for</h3>
            <dl className="mt-4 max-w-3xl divide-y divide-hairline/60">
              {copy.stops.map((stop) => (
                <div key={stop.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                  <dt className="font-semibold sm:w-44 sm:shrink-0">{stop.name}</dt>
                  <dd className="text-sm leading-relaxed text-muted">{stop.note}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </section>
  );
}
