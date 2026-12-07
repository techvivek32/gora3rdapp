/**
 * Google Tag Manager, and the one event the business actually cares about.
 *
 * GTM is a container, not a tag: the snippet in the layout loads it once, and
 * from then on the Ads / Analytics tags inside it are added and changed from
 * the GTM web panel without touching this repo again. So the only job here is
 * (a) load the container and (b) tell it, honestly and exactly once, when a
 * booking succeeded.
 *
 * ── Why a dataLayer event and not a URL trigger ──────────────────────────────
 *
 * The obvious setup — "fire the conversion when the URL is /booked?id=…" — is
 * wrong for this site, in three separate ways:
 *
 *   1. This is a Next.js app. Every booking reaches /booked through
 *      `router.push()`, which is a client-side navigation: no page load, so
 *      GTM's default Page View trigger never fires.
 *   2. /booked is a plain, shareable URL. A customer who refreshes it, or
 *      presses back and forward, would fire the conversion again — Google Ads
 *      would be told about bookings that never happened.
 *   3. A car-pool seat booking lands on /booked with no `?id=` at all, so a
 *      trigger matching the id would miss those bookings entirely.
 *
 * Firing from the code, at the moment the API confirms the booking, has none
 * of those problems — and it is the only place where the fare is still in hand,
 * so the conversion can carry a value instead of counting every booking the
 * same.
 */

/**
 * The container to load, or '' to load nothing.
 *
 * Settable per environment so a staging copy of the site cannot pollute the
 * live Ads data, and so the container can be changed without a code change.
 * The default is the live container: leaving it unset on the server should not
 * silently turn tracking off, because that failure is invisible — the site
 * looks fine and the conversions simply never arrive.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-5TXR3KZB';

type DataLayerRecord = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: DataLayerRecord[];
  }
}

/**
 * Booking ids already reported, so one booking is one conversion.
 *
 * React can run an effect twice in development, a mutation's `onSuccess` can
 * be re-entered, and a user can get back to a success screen more than once.
 * None of those are a second booking.
 */
const reported = new Set<string>();

/** Push an event to GTM. A no-op until the container has defined dataLayer. */
export function pushEvent(event: string, params: DataLayerRecord = {}): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}

export type BookingConversion = {
  /** Booking reference, e.g. CB5506029411. Empty for a car-pool seat. */
  bookingId?: string;
  /** What the customer is paying, in rupees. Omit when it is not known yet. */
  value?: number;
  /** cab | hire_driver | car_pool */
  service: 'cab' | 'hire_driver' | 'car_pool';
  /**
   * The payment the customer chose, not what has settled — the conversion is
   * reported the moment the booking exists, which is before any Razorpay
   * window has closed.
   */
  payment?: 'online_advance' | 'pay_driver';
};

/**
 * "A booking was placed." The event the Google Ads conversion is built on.
 *
 * Call it at the point the API has confirmed the booking — not on the success
 * page, which can be reloaded.
 */
export function trackBookingSuccess({ bookingId, value, service, payment }: BookingConversion): void {
  // A car-pool seat has no reference of its own, so fall back to a key that is
  // still unique per attempt rather than skipping de-duplication altogether.
  const key = bookingId?.trim() || `${service}:${Date.now()}`;
  if (reported.has(key)) return;
  reported.add(key);

  pushEvent('booking_success', {
    booking_id: bookingId ?? '',
    service,
    payment: payment ?? 'pay_driver',
    currency: 'INR',
    // Only send a value we actually have: a 0 would be read as a free booking
    // and would drag the reported conversion value down.
    ...(typeof value === 'number' && value > 0 ? { value: Math.round(value) } : {}),
  });
}
