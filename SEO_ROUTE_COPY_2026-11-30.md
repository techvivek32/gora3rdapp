# Hand-written copy for the top routes — 30 Nov 2026 (local only, not deployed)

Written for: whoever continues the SEO work, and for the client's "what does
this actually buy" question at the end.

Round one published 717 pages. Round two made them reachable and made the
booking form open ready-filled. This round is about the one thing neither
addressed: **the pages are honest, specific and generated, and generated is
not good enough to outrank a site that has been doing this for ten years.**

Eighteen route pages now carry copy a person wrote about that particular road.

---

## The problem this solves

A route page already says something true and specific — the measured road
distance, the drive time, the toll, a fare per car class, five FAQs. That is
enough to deserve publishing. It is not enough to win a query like "delhi to
jaipur cab", because the pages competing for it have years of authority and
the same figures.

What they mostly do not have is somebody saying *Gurugram in the morning is
the whole problem with this road*, or *Ranakpur is the reason people book this
as a day instead of a transfer*. That is the part a template cannot produce
and the part a reader remembers.

## The eighteen

Nine city pairs, both directions, all between cities the operator actually
serves — so every one of them is already prerendered and already in the
sitemap (checked: **0 of 18 missing** from the live `sitemap.xml`).

| Pair | What the copy is actually about |
|---|---|
| Delhi ↔ Jaipur | Two roads now: NH-48 through Behror, or the Delhi–Mumbai Expressway with the Bandikui link that opened at the start of 2026. Gurugram decides your time. |
| Jaipur ↔ Jodhpur | Kishangarh, Ajmer, Beawar, Pali — and Ajmer Sharif and Pushkar sitting a short detour off the midpoint. |
| Jodhpur ↔ Udaipur | Desert to Aravallis, with Ranakpur's marble Jain temple and Kumbhalgarh close enough to turn a transfer into a day. |
| Jaipur ↔ Udaipur | The longest Rajasthan run, with Chittorgarh — the largest fort in India — directly on the road. |
| Jaipur ↔ Kota | The coaching-city route: admission season, hostel addresses, same-day returns. |
| Mumbai ↔ Pune | The Missing Link, open since 1 May 2026, bypasses the Khandala ghat. Friday and Sunday evenings undo it. |
| Ahmedabad ↔ Udaipur | Shamlaji, the Ratanpur border and the interstate tax nobody expects on their bill. |
| Ahmedabad ↔ Mumbai | Expressway now runs to Navsari; south of it is still NH-48 and still where the day goes. |
| Surat ↔ Mumbai | Short drive, unpredictable arrival. Which suburb matters more than the highway. |

**Each direction is written separately.** `/cabs/delhi-to-jaipur` and
`/cabs/jaipur-to-delhi` are two pages that already existed; giving them the
same prose would have made them *more* duplicate, which is the opposite of the
point. The road is the same, what you need to know travelling each way is not
— Gurugram is the start of one trip and the end of the other.

## What a page gains, measured

| | Generated page | With copy |
|---|---|---|
| Words of body text | 390 | **722 – 745** |
| Of which hand-written | 0 | **~350** |
| FAQs | 5 generic | 7 – 8, the first two or three route-specific |
| `FAQPage` schema questions | 5 | **7** |
| Meta description | identical template on 77,006 pages | written for the road |

The meta description matters more than its size suggests. Before:

> Book a Ahmedabad to Surat cab at a fixed per-kilometre fare. About 249 km,
> 4h 21m by road. Choose a hatchback, sedan or SUV. Verified drivers, no
> hidden…

After, on a route with copy:

> Delhi to Jaipur cab, 300 km in about 4h 16m. NH-48 through Behror, or the
> Delhi–Mumbai Expressway and the Bandikui link. Leave before 7am to miss
> Gurugram.

That is the line a person reads in the results before deciding which of ten
cab sites to click.

## Three rules, and they matter if you add more

**1. No flat distance or duration in the prose.** The page already shows both,
measured live from the routing API. Prose that says "five hours" beside a box
reading "4h 16m" looks careless — and this is not hypothetical: the first
draft said exactly that, the mobile screenshot caught it, and two sentences
were rewritten. Where time is discussed it is discussed as a range *with the
reason for the range*, which is the useful part anyway.

**2. A highway is named only where sources agree.** NH-48 (Delhi → Jaipur →
Ajmer → Chittorgarh → Udaipur → Ahmedabad → Mumbai), the Mumbai–Pune
Expressway, the Delhi–Mumbai Expressway and the Ahmedabad–Vadodara Expressway
are solid. For **Jaipur–Jodhpur, Jodhpur–Udaipur and Jaipur–Kota the published
route numbers contradict each other**, so those entries name the towns
instead — which is what a passenger recognises anyway.

**3. Current facts were checked, not remembered.** The two that most sites
will not have:

- the **Mumbai–Pune Missing Link opened 1 May 2026**, bypassing the
  Khandala–Lonavala ghat and saving twenty to thirty minutes
- the **Vadodara–Navsari stretch of the Delhi–Mumbai Expressway is open**, so
  Ahmedabad–Surat is expressway, while the packages south towards Vapi are
  reported as running to 2028 — which is why the copy says the last run into
  Mumbai is still NH-48

Reports on the **Bandikui–Jaipur link** disagree on its exact opening status,
so the Delhi–Jaipur copy says it opened at the start of 2026 and describes it
as the quicker, higher-toll option without promising an hour figure.

## Files

```
web/src/lib/route-copy.ts          the copy, 18 entries + the lookup
web/src/components/RouteStory.tsx  renders it; renders nothing without it
web/src/app/cabs/[route]/page.tsx  lede, meta hook, FAQ merge, section
```

Adding a route: write both directions in `route-copy.ts`, keep `lede` to one
or two sentences, two or three `road` paragraphs, two or three `faqs` a
generic page could not answer. Nothing else needs touching — a route with no
entry renders exactly as it did before.

### One detail worth knowing

Six of the eighteen answer the one way question in terms of their own road,
which would have left those pages carrying two near-identical questions and a
`FAQPage` schema full of padding. The generic one now steps aside when a
specific one has covered it — verified: **1 distinct one-way question per
page**, never two.

## Verified

Against a production build on port 7011 talking to the **live backend**, so
the cities, per-km rates and distances are the real ones — the same ten served
cities the copy was written for.

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `next build` | clean, 330 pages at `SEO_PRERENDER_ROUTES=6` |
| All 18 routes | 200, custom lede, road section, tips, stops |
| Routes **without** copy (5 sampled) | unchanged — 0 extra sections, 5 FAQs, generic lede |
| Duplicate one-way FAQ | none, on any page checked |
| Meta description | unique on copy routes, template elsewhere |
| `FAQPage` schema | 7 questions vs 5 |
| Mobile 390px | no horizontal overflow, `scrollWidth` exactly 390 |
| JS errors | none |
| All 18 in the live sitemap | yes, 0 missing |

Screenshots: `scratchpad/shots/route-copy-mobile.png`,
`route-copy-desktop.png`, `route-nocopy-mobile.png`.

### Noticed while testing, not caused by this change

The app-download banner that floats over the page covers the "… taxi fare by
car type" heading as you scroll past it on mobile. It does this on every page,
not only these, and predates this work. Worth a look separately.

## Status

**Staged, not committed, not deployed.** Production is on `92db715` and
unchanged.

**The deploy is free until 4 December.** Today's build reused the Next fetch
cache whose entries date from the 27 Nov build and carry a seven-day
revalidate — reusing a fresh entry does not reset its clock, so they expire on
4 Dec 06:09. A web rebuild before then costs almost nothing in Maps calls; the
first one after it pays the full ~$7-8 again. See `DEPLOY_2026-11-30.md` for
the zero-downtime deploy recipe.

## Still ahead, in order

1. **Google Search Console** — still the highest-value step by a wide margin,
   and still not done. A `site:gorataxi.com` search returns nothing: these
   pages, and the 717 before them, are not indexed because nobody has told
   Google they exist.
2. **Kota's state is still `"Raj"`** in the live database, not `"Rajasthan"`.
   One edit in the admin panel.
3. **More routes** — the next obvious ones are Udaipur ↔ Mount Abu, Jodhpur ↔
   Jaisalmer and Jaipur ↔ Agra, all high-volume. None of those cities is in
   the admin list, so adding them there would upgrade the pages at the same
   time.
4. **Cache city-pair distances in the backend.** `/places/route` caches
   nothing; only Next's own fetch cache is protecting the bill, and the KVM4
   migration will leave it behind unless `.next/cache` is copied across.
