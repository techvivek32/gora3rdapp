'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowRight, BadgeIndianRupee, Loader2, Plus, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { trackBookingSuccess } from '@/lib/analytics';
import { apiGet, apiPost, errorMessage } from '@/lib/api';
import { GuestFields, guestReady, type GuestInfo } from '@/components/GuestFields';
import { PageHero } from '@/components/PageHero';
import { ClearButton } from '@/components/ClearButton';
import { PlaceInput } from '@/components/PlaceInput';
import { rupees, toDateInput } from '@/lib/format';
import { tripDraft } from '@/lib/trip-draft';
import { readTripSeed } from '@/lib/trip-link';
import { resolvePlace } from '@/lib/places';
import type { Booking, Geo, PlatformSettings, ServiceType, TripDraft } from '@/lib/types';

/** Per-service form shape, mirroring `_meta` in the mobile booking form. */
const META: Record<string, { title: string; subtitle: string; subTypes: string[] }> = {
  cab: {
    title: 'Cab Booking',
    subtitle: 'Book a taxi to your destination',
    subTypes: ['One Way', 'Round Trip', 'Local'],
  },
  hire_driver: {
    title: 'Hire a Driver',
    subtitle: 'A driver for your own car',
    subTypes: ['One Way', 'Round Trip'],
  },
};

const LOCAL_HOURS = [6, 8, 10, 12];

/** The three things a visitor wants to know before they start typing. */
const TRUST = [
  { icon: ShieldCheck, text: 'Verified drivers' },
  { icon: BadgeIndianRupee, text: 'No hidden charges' },
  { icon: Sparkles, text: 'Instant fare estimate' },
];

// No sign-in wall: a visitor fills the trip and gives a name + mobile at the
// point of booking. Signing in is optional and only adds history + online payment.
export default function BookPage() {
  return <BookForm />;
}

function BookForm() {
  const router = useRouter();
  const params = useParams<{ service: string }>();
  const service = (params.service === 'hire_driver' ? 'hire_driver' : 'cab') as ServiceType;
  const meta = META[service];
  const isHire = service === 'hire_driver';

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiGet<PlatformSettings>('/settings'),
  });

  /**
   * Included km per Local package, the same figure the app puts on its
   * chips: the admin's table in Pricing settings (`localPackageKm`), which
   * is one table for every cab because the package is sold by the hour.
   *
   * No guessing if the table is missing a row — the app used to fall back to
   * hours x the cab's km/hour and showed "8 hrs — 96 km" while the results
   * screen priced the table's real 80 km. A chip with no number is better
   * than a chip with the wrong one.
   */
  const localKmByHours = useMemo(() => {
    const out: Record<number, number> = {};
    for (const p of settings?.localPackageKm ?? []) {
      const h = Number(p?.hours ?? 0);
      const km = Number(p?.km ?? 0);
      if (h > 0 && km > 0) out[h] = km;
    }
    return out;
  }, [settings]);

  const [subType, setSubType] = useState(meta.subTypes[0]);
  const [pickup, setPickup] = useState<Geo | undefined>();
  const [drop, setDrop] = useState<Geo | undefined>();
  const [stops, setStops] = useState<(Geo | undefined)[]>([]);
  const [date, setDate] = useState(toDateInput(new Date()));
  const [time, setTime] = useState('10:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('18:00');
  const [hours, setHours] = useState(8);
  const [transmission, setTransmission] = useState('Manual');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [guest, setGuest] = useState<GuestInfo>({ name: '', mobile: '' });

  const isRound = subType === 'Round Trip';
  const isLocal = subType === 'Local';
  // Local is an in-city hourly package — there is no destination to give.
  const needsDrop = !isLocal;

  // Round trip and Hire both span days, so seed a sensible end date once.
  useEffect(() => {
    if ((isRound || isHire) && !endDate) {
      const d = new Date(date);
      d.setDate(d.getDate() + 1);
      setEndDate(toDateInput(d));
    }
  }, [isRound, isHire, date, endDate]);

  // Hire a Driver is priced by the admin's flat per-day rate, not by distance.
  const hirePerDay = Number(settings?.driverHirePerDay ?? 0);
  const hireKmPerDay = Number(settings?.driverHireKmPerDay ?? 0);
  const hireDays = useMemo(() => {
    if (!endDate) return 1;
    const s = new Date(date);
    const e = new Date(endDate);
    const diff = Math.round(
      (Date.UTC(e.getFullYear(), e.getMonth(), e.getDate()) - Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())) /
        86400000,
    );
    return diff < 0 ? 1 : diff + 1;
  }, [date, endDate]);
  const hireTotal = Math.round(hirePerDay * hireDays);

  const addStop = () => setStops((s) => (s.length >= 5 ? s : [...s, undefined]));
  const setStopAt = (i: number, g: Geo | undefined) => setStops((s) => s.map((v, j) => (j === i ? g : v)));
  const removeStop = (i: number) => setStops((s) => s.filter((_, j) => j !== i));

  /** Everything the fare depends on must be a RESOLVED place (lat/lng), not just
   *  typed text — the road distance call needs coordinates. */
  /**
   * Pick up a trip handed over from somewhere else.
   *
   * Two sources, and they are read in this order:
   *
   *   1. the query string — `/book/cab?from=Jodhpur,+Rajasthan&to=Jaipur,
   *      +Rajasthan&trip=oneway`, written by the SEO route and city pages
   *   2. the sessionStorage draft, written by the home page's pickup/drop hero
   *
   * The URL wins wherever both have something to say. It describes the link
   * the visitor clicked a second ago; the draft may be a trip they gave up on
   * ten minutes ago, and resurrecting that over a deliberate click would be a
   * bug they could not explain.
   *
   * Beyond that the rule is unchanged: only empty fields are filled, only from
   * a draft for THIS service, and the whole thing runs once — after that the
   * form owns its own state.
   *
   * Read from `window.location.search` rather than `useSearchParams` on
   * purpose. That hook would mark this page dynamic and force the form behind
   * a Suspense boundary, so the build would ship an empty shell and the whole
   * form would wait for JavaScript. The seed is applied a frame after
   * hydration instead, which is exactly when the draft below has always been
   * applied.
   */
  useEffect(() => {
    let cancelled = false;
    const seed = readTripSeed(new URLSearchParams(window.location.search), meta.subTypes);

    if (seed.subType) setSubType(seed.subType);
    // Named now, without coordinates, so the field reads "Jodhpur, Rajasthan"
    // while Places is being asked where that is instead of sitting empty.
    // `validate()` insists on a lat/lng, so a lookup that fails cannot become a
    // booking — it becomes the ordinary "pick it from the suggestions" prompt.
    if (seed.from) setPickup({ address: seed.from });
    if (seed.to) setDrop({ address: seed.to });

    const d = tripDraft.get();
    if (d && d.serviceType === service) {
      if (!seed.subType && d.subType && meta.subTypes.includes(d.subType)) setSubType(d.subType);
      if (!seed.from && d.pickup?.address) setPickup((cur) => cur ?? d.pickup);
      if (!seed.to && d.drop?.address) setDrop((cur) => cur ?? d.drop);
      if (d.stops?.length) setStops((cur) => (cur.length ? cur : (d.stops as Geo[])));
      if (d.travelDate) setDate((cur) => d.travelDate ?? cur);
      if (d.travelTime) setTime((cur) => d.travelTime ?? cur);
      if (d.notes) setNotes((cur) => cur || (d.notes as string));
    }

    // Both ends at once: the fare needs coordinates for each of them and there
    // is nothing to gain by waiting for the first before asking for the second.
    if (seed.from || seed.to) {
      void (async () => {
        const [a, b] = await Promise.all([
          seed.from ? resolvePlace(seed.from) : null,
          seed.to ? resolvePlace(seed.to) : null,
        ]);
        if (cancelled) return;
        // Replace only the value this effect put there. Somebody who started
        // typing while the lookup was in flight keeps what they typed — the
        // answer to a question they have already moved on from must not
        // overwrite their own input.
        if (a) setPickup((cur) => (cur?.address === seed.from ? a : cur));
        if (b) setDrop((cur) => (cur?.address === seed.to ? b : cur));
      })();
    }

    return () => {
      cancelled = true;
    };
    // Once only: `service` is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service]);

  const validate = (): string | null => {
    if (!pickup?.address) return 'Please select a pickup location';
    if (needsDrop && !drop?.address) return 'Please select a drop location';
    if (!isHire && !pickup?.lat) return 'Pick the pickup from the suggestions so we can price the route';
    if (!isHire && needsDrop && !drop?.lat) return 'Pick the drop from the suggestions so we can price the route';
    if ((isRound || isHire) && !endDate) return 'Please select the trip end (return) date';
    // Hire books straight from this page, so a guest's details are needed here.
    // Cab collects them on the confirm page instead, after the fare is shown.
    if (isHire && !guestReady(guest)) return 'Enter your name, then verify your mobile number with the OTP';
    return null;
  };

  const buildDraft = (): TripDraft => ({
    serviceType: service,
    subType,
    pickup,
    drop: needsDrop ? drop : undefined,
    stops: stops.filter((s): s is Geo => !!s?.address),
    pickupCity: pickup?.city || pickup?.address,
    dropCity: needsDrop ? drop?.city || drop?.address : undefined,
    travelDate: date,
    travelTime: time,
    tripEndDate: isRound || isHire ? endDate : undefined,
    tripEndTime: isRound || isHire ? endTime : undefined,
    durationHours: isLocal ? hours : undefined,
    notes: notes.trim() || undefined,
  });

  /** Cab → price it on the results page. Hire → the fare is already known, so
   *  the booking is created straight away (same as the app). */
  const submit = async () => {
    const problem = validate();
    if (problem) return toast.error(problem);

    const draft = buildDraft();
    if (!isHire) {
      tripDraft.set(draft);
      router.push('/cabs');
      return;
    }

    setBusy(true);
    const lines: string[] = [];
    if (notes.trim()) lines.push(notes.trim());
    lines.push(`Transmission: ${transmission}`);
    lines.push(`${hireDays} day${hireDays > 1 ? 's' : ''} (to ${endDate})`);
    if (hirePerDay > 0) lines.push(`Rate: ₹${Math.round(hirePerDay)}/day → ₹${hireTotal}`);
    if (hireKmPerDay > 0) lines.push(`Included: ${Math.round(hireKmPerDay)} km per day`);

    try {
      const booking = await apiPost<Booking>('/customer-bookings/guest', {
        guestName: guest.name.trim(),
        guestMobile: guest.mobile,
        // Proof the number answered an OTP. The server refuses the booking
        // without it, so a made-up number can never reach a driver.
        verificationToken: guest.verificationToken,
        contactName: guest.name.trim(),
        contactMobile: guest.mobile,
        serviceType: 'hire_driver',
        subType,
        pickup: { address: pickup!.address, lat: pickup!.lat ?? 0, lng: pickup!.lng ?? 0 },
        pickupCity: draft.pickupCity,
        ...(drop?.address ? { drop: { address: drop.address, lat: drop.lat ?? 0, lng: drop.lng ?? 0 }, dropCity: draft.dropCity } : {}),
        travelDate: date,
        travelTime: time,
        tripEndDate: endDate,
        tripEndTime: endTime,
        durationHours: hireDays,
        ...(hireTotal > 0 ? { estimatedFare: hireTotal } : {}),
        notes: lines.join(' • '),
      });
      trackBookingSuccess({
        bookingId: booking?.bookingId,
        // Only quoted when the day rate is configured; `trackBookingSuccess`
        // drops a zero rather than reporting a free booking.
        value: hireTotal,
        service: 'hire_driver',
        payment: 'pay_driver',
      });
      toast.success('Request posted — our team will assign a driver');
      router.push(`/booked?id=${booking?.bookingId ?? ''}`);
    } catch (e) {
      toast.error(errorMessage(e, 'Could not post the request'));
      setBusy(false);
    }
  };


  // Each section fades up a beat after the one above it, so the form assembles
  // itself instead of arriving all at once. A counter rather than hard-coded
  // numbers, because sections appear and disappear with the trip type.
  let step = 0;
  const rise = () => ({ '--d': `${step++ * 70 + 90}ms` }) as React.CSSProperties;
  const at = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

  return (
    <div className="relative">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      {/* The landing page's band, not a wash of its own: this page is one
          click from the home hero and used to open in a different language
          from it. */}
      <PageHero
        width="3xl"
        eyebrow={
          <>
            <Sparkles className="h-3.5 w-3.5" />
            {isHire ? 'Your car, our driver' : 'Outstation · Local · Round trip'}
          </>
        }
        title={meta.title}
        lead={meta.subtitle}
      >
        <ul className="grid gap-x-5 gap-y-3 sm:grid-cols-3">
          {TRUST.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5 border-l-2 border-brand-500/50 pl-3">
              <Icon className="h-4 w-4 shrink-0 text-brand-500" />
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{text}</span>
            </li>
          ))}
        </ul>
      </PageHero>

      {/* ── The form ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-8">
        <div className="reveal lift card space-y-6 p-5 sm:p-7" style={at(300)}>
          {/* Trip type */}
          <div className="reveal" style={rise()}>
            <p className="label">{isHire ? 'Duration' : 'Trip type'}</p>
            <Segmented options={meta.subTypes} value={subType} onChange={setSubType} />
          </div>

          {/* Local package hours — above the route on purpose: the package is
              what a Local booking IS (8 hours / 80 km), so it is chosen before
              the pickup rather than tucked under the date. */}
          {isLocal && (
            <div className="unfold">
              <p className="label">Package</p>
              <Segmented
                options={LOCAL_HOURS.map((h) => `${h} hours`)}
                value={`${hours} hours`}
                onChange={(v) => setHours(Number(v.split(' ')[0]))}
                hints={Object.fromEntries(
                  LOCAL_HOURS.map((h) => [`${h} hours`, localKmByHours[h] ? `${localKmByHours[h]} km` : undefined]),
                )}
              />
            </div>
          )}

          {/* Route */}
          <div className="reveal" style={rise()}>
            {/* Both stops are themed. `to-white` survived the first pass here
                and painted a bright slab across the middle of the dark page —
                a gradient stop is not a background-color, so the sweep for
                hardcoded surfaces walked straight past it. */}
            <div className="relative rounded-2xl bg-gradient-to-br from-tint/70 to-surface p-4 ring-1 ring-tintline">
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-7">
                <PlaceInput label="Pickup" value={pickup} onChange={setPickup} required placeholder="Where from?" />
                {needsDrop && <PlaceInput label="Drop" value={drop} onChange={setDrop} required placeholder="Where to?" />}
              </div>
              {/* Centred in the panel rather than at a fixed offset, so it stays
                  put whatever the fields above it do. Desktop only — stacked
                  fields read fine without it. */}
              {needsDrop && (
                <span
                  aria-hidden
                  className="absolute left-1/2 top-1/2 hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface text-brand-500 shadow-card ring-1 ring-tintline sm:grid"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          </div>

          {/* Stops — only meaningful when there is a route to route THROUGH. */}
          {needsDrop && (
            <div className="reveal" style={rise()}>
              {stops.map((s, i) => (
                <div key={i} className="unfold mb-3 flex items-end gap-2">
                  <div className="flex-1">
                    <PlaceInput label={`Stop ${i + 1}`} value={s} onChange={(g) => setStopAt(i, g)} placeholder="Add a via point" />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeStop(i)}
                    className="mb-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-hairline text-muted transition hover:border-bad/40 hover:bg-bad/5 hover:text-bad"
                    aria-label={`Remove stop ${i + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {stops.length < 5 && (
                <button
                  type="button"
                  onClick={addStop}
                  className="btn-ghost group px-3 py-2 text-sm hover:border-brand-300 hover:text-brand-600"
                >
                  <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" /> Add a stop
                </button>
              )}
            </div>
          )}

          {/* When */}
          <div className="reveal grid gap-4 sm:grid-cols-2" style={rise()}>
            <div>
              <label className="label">Travel date *</label>
              <input type="date" className="field" value={date} min={toDateInput(new Date())} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Pickup time *</label>
              <input type="time" className="field" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            {(isRound || isHire) && (
              <>
                <div className="unfold">
                  <label className="label">{isHire ? 'End date *' : 'Return date *'}</label>
                  <input type="date" className="field" value={endDate} min={date} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className="unfold" style={at(60)}>
                  <label className="label">{isHire ? 'End time' : 'Return time'}</label>
                  <input type="time" className="field" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </div>
              </>
            )}
          </div>

          {isHire && (
            <div className="reveal" style={rise()}>
              <p className="label">Transmission</p>
              <Segmented options={['Manual', 'Automatic']} value={transmission} onChange={setTransmission} />
            </div>
          )}

          {/* Collected here only for Hire, which books straight from this page.
              Cab asks on the confirm page instead, once the fare is known. */}
          {isHire && (
            <div className="reveal" style={rise()}>
              <GuestFields value={guest} onChange={setGuest} />
            </div>
          )}

          <div className="reveal" style={rise()}>
            <label className="label">Notes for the driver (optional)</label>
            <div className="relative">
              <textarea
                className="field min-h-[88px] resize-y pr-9"
                placeholder="Anything the driver should know"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              {notes && (
                <ClearButton
                  label="Clear notes"
                  onClick={() => setNotes('')}
                  /* Pinned near the top: a textarea grows, and a vertically
                     centred button would drift down the box as it does. */
                  className="!top-3 !translate-y-0"
                />
              )}
            </div>
          </div>

          {/* Hire shows its price here because there is no cab-picking step. */}
          {isHire && hirePerDay > 0 && (
            <div className="unfold overflow-hidden rounded-2xl bg-gradient-to-br from-tint to-brand-100/60 p-4 ring-1 ring-tintline">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-ink">
                  {rupees(hirePerDay)} / day × {hireDays} day{hireDays > 1 ? 's' : ''}
                </span>
                <span className="text-2xl font-extrabold tracking-tight text-brand-600">{rupees(hireTotal)}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {hireKmPerDay > 0
                  ? `${Math.round(hireKmPerDay)} km per day included (total ${Math.round(hireKmPerDay * hireDays)} km).`
                  : 'No km limit.'}{' '}
                The driver drives your own car.
              </p>
            </div>
          )}

          <button
            // The site-wide primary, rather than a gradient of its own. White on
            // that gradient was 2.80:1 at the light end — the least readable
            // button on the site was the one that submits the booking.
            className="btn-primary btn-sheen group w-full py-3.5 text-[15px]"
            onClick={submit}
            disabled={busy}
            type="button"
          >
            <span className="inline-flex items-center justify-center gap-2">
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Just a moment…
                </>
              ) : (
                <>
                  {isHire ? 'Confirm booking' : 'See cabs & fares'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </>
              )}
            </span>
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-muted">
          No sign-up needed · Pay the driver directly · Free cancellation before pickup
        </p>
      </div>
    </div>
  );
}

/** A pill group whose selection is drawn as one indicator sliding between the
 *  options, rather than each pill colouring itself — the movement is what tells
 *  you the choice changed. An unknown value simply highlights the first. */
function Segmented({
  options,
  value,
  onChange,
  hints,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  /** A smaller second line under an option, keyed by the option itself. */
  hints?: Record<string, string | undefined>;
}) {
  const index = Math.max(0, options.indexOf(value));
  return (
    // No gap between the pills: the indicator is sized at one nth of the inner
    // width and moved by exactly its own width, so any gap would make it drift
    // further out of line with every step along.
    <div className="relative flex rounded-full bg-sunken p-1 ring-1 ring-hairline">
      <span
        aria-hidden
        /* Blue, not orange. White on the brand orange is 2.80:1 and the hint
           under it was white/80, which is worse still — this control has
           carried unreadable labels since it was built. Blue is also what the
           hero's trip-type tabs use, and this is the same control doing the
           same job one screen later. */
        className="absolute inset-y-1 left-1 rounded-full bg-bandblue shadow-[0_2px_10px_rgba(11,116,190,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          aria-pressed={o === value}
          className={`seg-pill ${hints?.[o] ? 'flex-col gap-0 leading-tight' : ''} ${
            o === value ? 'text-white' : 'text-muted hover:text-ink'
          }`}
        >
          <span>{o}</span>
          {hints?.[o] ? (
            <span className={`text-[11px] font-bold ${o === value ? 'text-white/80' : 'text-brand-600'}`}>
              {hints[o]}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
