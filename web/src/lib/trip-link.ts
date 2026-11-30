/**
 * The link that carries a trip from a page that DESCRIBES it to the form that
 * BOOKS it.
 *
 * The SEO pages exist to answer "jodhpur to jaipur cab", and they do — with the
 * real distance, drive time and a fare table. Then the button sent the visitor
 * to an empty form and asked them to type both cities again. That is the worst
 * possible place to lose someone: they have already decided.
 *
 * Only NAMES travel in the URL, not coordinates. Coordinates would make the
 * link long and would go stale, and the form has to talk to the Places proxy
 * anyway to get a place id it can price — so it resolves the two names itself,
 * once, when somebody actually clicks. Nothing is spent at build time for the
 * tens of thousands of route pages nobody opens.
 *
 * Shared by server and client: pure string work, no imports.
 */

export type TripKind = 'oneway' | 'round' | 'local';

/**
 * `trip` in the URL to the chip label the form shows.
 *
 * The URL says `oneway` rather than `One%20Way` because a link is read by
 * people and copied into messages; the form's own wording is an internal
 * detail that should be free to change without breaking every page that links
 * to it.
 */
const TRIP_SUBTYPE: Record<string, string> = {
  oneway: 'One Way',
  round: 'Round Trip',
  local: 'Local',
};

export function bookingLink({
  service = 'cab',
  from,
  to,
  trip,
}: {
  service?: 'cab' | 'hire_driver';
  /** Pickup as a searchable place name — "Jodhpur, Rajasthan". */
  from?: string;
  to?: string;
  trip?: TripKind;
} = {}): string {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  if (trip) q.set('trip', trip);
  const query = q.toString();
  return query ? `/book/${service}?${query}` : `/book/${service}`;
}

export interface TripSeed {
  from?: string;
  to?: string;
  /** A label from the form's own list, or undefined to leave its default. */
  subType?: string;
}

/**
 * Reads what a link asked for, defensively.
 *
 * A query string is visitor-supplied — anyone can type anything into it, and a
 * crawler will follow a mangled copy. So a value is only used when it could
 * plausibly be a place: a 400-character paragraph is not one, and putting it in
 * the pickup field would look like the site was broken. `subType` is checked
 * against the list the form actually offers, because Local exists for a cab and
 * not for Hire a Driver.
 */
export function readTripSeed(
  params: { get(key: string): string | null },
  allowedSubTypes: readonly string[],
): TripSeed {
  const place = (raw: string | null): string | undefined => {
    const s = (raw ?? '').replace(/\s+/g, ' ').trim();
    return s && s.length <= 120 ? s : undefined;
  };
  const wanted = TRIP_SUBTYPE[(params.get('trip') ?? '').trim().toLowerCase()];
  return {
    from: place(params.get('from')),
    to: place(params.get('to')),
    subType: wanted && allowedSubTypes.includes(wanted) ? wanted : undefined,
  };
}
