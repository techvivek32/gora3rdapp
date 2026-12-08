# Destination data

The places people travel *to* that the app's city list does not contain.

The city list this site was built on comes from the app's city picker, and a
city picker is a list of where customers **live**. It is not a list of where
they go. So the site could price Ahmedabad to Rajkot and had nothing at all for
"ahmedabad to somnath taxi" — a query with more intent behind it than almost
any city pair, because nobody searches for a cab to Somnath unless they are
going to Somnath.

## What belongs here

A place somebody **hires a car to reach**. That is the whole test, and it
excludes more than it sounds like:

- **In.** Somnath, Shirdi, Kedarnath, Sabarimala, Shravanabelagola, Ajmer
  Sharif, the Rann of Kutch. A drive, with the car waiting at the other end.
- **Out.** Siddhivinayak in Mumbai, Kalighat in Kolkata, Birla Mandir in
  Hyderabad. Enormously visited, and visited by people already in the city —
  that is a local trip the booking form already handles, not an outstation
  page. Publishing one would be a page with nothing to say about a journey.

A place that is already a city in `india-cities.ts` is **not skipped** — it is
marked. Haridwar, Ujjain, Varanasi, Puri, Tirupati and Madurai are both: people
live there and people are driven there. Those keep every city page and route
they had and gain the editorial on top. See `destinationOnly` in `seo-data.ts`.

## Why `from` exists, and why it is short

Cities are published as a full cross product: 279 cities make 77,006 pairs.
Doing that with destinations too would add tens of thousands of pages for
journeys nobody makes — `/cabs/somnath-to-khajuraho` is 1,400 km between two
pilgrimage towns with no traffic between them, and a domain that publishes
thousands of pages like it is describing itself to Google as a doorway.

So destinations are deliberately **not** in the cross product. Each one names
the origins people actually travel from, and only those pairs are advertised in
the sitemap. The other pages still work — the route page renders any pair on
demand — they are simply not pushed at a crawler.

Rule for adding to `from`: the city should be somewhere a person would
genuinely book a car to this place from. A pilgrim does book Mumbai to Shirdi;
nobody books Kolkata to Shirdi, they fly. Keep it honest and keep it short — a
shorter list of pages that deserve to rank beats a longer list that does not.

**Every slug in `from` must be a real city slug.** `node check-slugs.js` fails
the build set otherwise, because an invalid feeder is a link to a 404 and the
hub page is where a crawler finds it first.

## Coverage, and the states that are legitimately empty

`coverage.js` audits the list against all 36 states and union territories.
Every state with a road has something, and the kind mix is deliberately not
all temples — roughly a third of the list is hills, nature, beaches and
wildlife, because "manali taxi" and "coorg cab from bangalore" are as much of
the search volume as "jyotirlinga tour".

Four states come out at zero, and all four are correct:

- **Delhi** and **Chandigarh.** Everything worth seeing in either is inside the
  city — India Gate, Qutb Minar, the Rock Garden, the Rose Garden. By the test
  above those are local trips, not outstation pages. The city pages carry them.
- **Andaman and Nicobar** and **Lakshadweep.** No road to the mainland.
  `NO_ROAD_TO_MAINLAND` in `seo-data.ts` already drops Port Blair and Kavaratti
  from the route cross product for the same reason.

Manipur, Mizoram, Nagaland, Arunachal Pradesh and Daman and Diu are thin on
purpose: between them they have a handful of cities in the whole list, so there
is almost nothing to feed a route from. Adding more places there would publish
pages with no origin behind them.

## The circuits

`sets.ts` holds fourteen. They are the highest-intent pages here, because a
query like "navagraha temple tour by car" or "how many days is char dham by
road" is about the *set* and no single temple page can answer it. Two rules:

- **Membership is declared in both directions** — the set lists its members
  and each member names its sets. `index.ts` throws if they disagree, which is
  how a circuit avoids silently losing a temple.
- **Members are in yatra order, not alphabetical.** For the Ashtavinayak, the
  Chota Char Dham and the Pancha Kedar the sequence is the pilgrimage.

## Rules for the prose

1. **No timings, no fares, no phone numbers.** Darshan hours, aarti times and
   entry fees change, and a page that states them confidently goes stale
   without anyone noticing. Say what the place *is*; let the temple's own site
   say when it opens. Where a timing genuinely decides the trip — Sabarimala's
   season, Kedarnath's closure — say the months, not the dates.
2. **No distances or durations in the prose.** The page already measures both
   and prints them. Prose that disagrees with the box beside it reads as
   careless.
3. **Say the thing a traveller actually needs**, which is usually about the
   road, the season, where the car has to stop, or what else is worth the
   detour — not a paraphrase of the encyclopedia entry. "Private vehicles stop
   at Pamba and the rest is a trek" is worth more than four sentences of
   history.
4. **Do not state a rule that is contested or changing.** Dress codes and
   entry restrictions that have stood for decades and genuinely affect whether
   a visitor gets in may be stated plainly and neutrally. Anything under
   active dispute is left to the temple.
5. **Name a highway only where sources agree.** Otherwise name the towns,
   which is what a passenger recognises anyway.

## Files

| File | Holds |
| --- | --- |
| `types.ts` | `Destination`, the kinds, the traditions, the set ids |
| `sets.ts` | the canonical collections and their editorial |
| `feeders.ts` | shared origin lists, so the data stays readable |
| `gujarat.ts`, `rajasthan.ts`, `maharashtra.ts`, `goa-west-coast.ts` | the west and the Konkan |
| `central.ts` | Madhya Pradesh and Chhattisgarh |
| `uttar-pradesh.ts`, `uttarakhand.ts`, `himachal.ts`, `jammu-ladakh.ts`, `punjab-haryana.ts` | the north |
| `east.ts`, `northeast.ts` | Odisha, Jharkhand, Bihar, Bengal, and the seven states |
| `tamil-nadu.ts`, `kerala-karnataka.ts`, `andhra-telangana.ts` | the south |
| `index.ts` | assembles them, resolves slugs, exposes the lookups |
