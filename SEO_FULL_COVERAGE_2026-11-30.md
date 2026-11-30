# Anywhere to anywhere — 30 Nov 2026 (local only, not deployed)

Written for: whoever deploys this, and for the client's "what will this cost"
question, which is the real one.

The ask was plain: if somebody searches any city to any other city, this site
should be there. Guwahati to Silchar. Leh to Srinagar. Imphal to Aizawl. Not
just the handful of routes around the ten cities the company operates in.

Those pages already existed and worked. **They were not in the sitemap and
almost nothing linked to them**, so a search engine had no way to learn they
were there. The sitemap listed 717 URLs out of roughly 77,000.

It now lists **all of them**.

| | Before | After |
|---|---|---|
| URLs in the sitemap | 717 | **77,880** |
| Sitemap files | 1 | 1 index + 5 files |
| Route links on a city page | 24 | **302** |
| Google calls to serve a full crawl | ~154,000, **repeated** | ≤38,503, **once, ever** |

---

## Why it was not done this way the first time

Two reasons, and only one of them has gone away.

**The money.** This was the blocker. Every route page needs a real driving
distance, `/places/route` cached nothing, and the toll was a second and dearer
call on top. Inviting a crawler to walk 77,006 pages therefore meant about
154,000 Google calls — and again every time a cache somewhere expired. That is
not a decision anybody should make quietly on someone else's billing account.

**The doorway risk.** Publishing tens of thousands of same-shaped pages from a
domain with no ranking history is the pattern search engines demote, and the
penalty lands on the whole site rather than on the pages that caused it. That
risk has not gone away. It is judged worth taking because these pages are not
empty — each carries a measured road distance, a drive time, a fare per car
class and five FAQs, and eighteen of them now carry a written page about the
road. There is also a brake, described at the end.

---

## 1. The backend remembers distances now — this is what made it affordable

New endpoint **`/places/route-summary`**, backed by a new Mongo collection
`routeCache`. It returns the three numbers a route page needs and nothing
else.

```
GET /places/route-summary?points=26.2389,73.0243;26.9124,75.7873
    → { distanceKm: 333.7, durationSeconds: 20683, tollInr: 0, cached: false }
    → same call again                                        cached: true
    → the two points REVERSED                                cached: true   ← one row, both pages
    → &toll=1  on a cached row     → fetches only the toll   tollInr: 1090
```

Three decisions behind it:

- **Rows never expire.** The road distance between two city centres is not a
  moving figure. Delete a row to force a refresh.
- **The key is the two points sorted**, so Jodhpur→Udaipur and Udaipur→Jodhpur
  share one row and one Google call. Measured, the two directions differ by
  263 km against 264 km — under half a percent. That halves the worst case.
- **Toll is fetched lazily and only when asked.** It is a separate Routes API
  call and a dearer one, so only routes touching a city the operator serves
  ask for it. Everything else shows distance and time and no toll line.

**The app was not touched.** `/places/route` still returns live geometry and
turn-by-turn steps for navigation, uncached, exactly as before — verified
after the change: 250 polyline points and 34 nav steps, unchanged. Caching a
driver's navigation would have been a real bug; this is a separate endpoint on
purpose.

### What a full crawl now costs

| | Calls | At Google's published rates |
|---|---|---|
| Distance, one per **unordered** pair, ever | ≤ 38,503 | ~$190 |
| Toll, only pairs touching a served city | ≤ 2,725 | ~$30 |
| **Worst case, one time** | | **~$220** |

And that is the worst case — the bill is only incurred for pages somebody
actually opens, spread over however long crawling takes. Before this change
the same crawl was roughly 154,000 calls and would have recurred.

**It also makes the website rebuild free permanently.** The earlier note said
a rebuild had to happen before 4 December or pay ~$7-8 again, because Next's
own fetch cache expires after a week. That deadline no longer applies once
this ships: when Next re-asks, the backend answers from Mongo without calling
Google.

## 2. The sitemap is an index now

Next's `app/sitemap.ts` can only emit one `urlset`, and the format caps a file
at 50,000 URLs. So it was replaced with route handlers:

```
/sitemap.xml            the index — robots.txt already points here, unchanged
/sitemaps/core.xml        318 urls   home, sections, 278 cities, 35 states
/sitemaps/routes-0.xml  25,000 urls
/sitemaps/routes-1.xml  25,000 urls
/sitemaps/routes-2.xml  25,000 urls
/sitemaps/routes-3.xml   2,562 urls
                        ─────────
                        77,880 urls
```

Chunks of 25,000 keep the biggest file at **2.18 MB — 4.4% of the 50 MB
limit** and half the URL limit, with room for the city list to grow. Files are
prerendered at build, so a crawler never waits on one, and an unknown file
name is a real 404 rather than a generated empty sitemap.

`lastmod` and `changefreq` are deliberately omitted from route URLs. Both are
hints search engines largely ignore, and at this scale they were the
difference between 2 MB and 6 MB per file. `priority` is kept only to mark the
routes the operator serves (0.8) apart from the national long tail (0.5).

## 3. Every route is now two clicks from anywhere

A sitemap is a suggestion; links are what a crawler actually follows. City
pages linked to 24 destinations, so the other 254 routes out of each city had
nothing pointing at them.

Each city page now carries **"Every cab route from &lt;city&gt;"** — all 278
destinations, grouped into collapsible blocks by state, the city's own state
open by default. `<details>` content is in the HTML whether open or closed, so
collapsing costs nothing in crawlability and saves the reader a wall of 278
links.

That takes a city page from 24 route links to **302**, and means every one of
the ~77,000 route pages is two clicks from any page on the site.

---

## Verified

Backend built and run locally against local Mongo, with `SMS_AUTH_KEY` blanked
for the run and restored afterwards (WhatsApp was already blank). Website
built against that backend.

| Check | Result |
|---|---|
| `tsc --noEmit`, backend and web | clean |
| `next build`, `nest build` | clean |
| First call to `route-summary` | `cached: false`, 333.7 km |
| Same call again | `cached: true` |
| **Reversed points** | `cached: true` — one row serves both directions |
| `&toll=1` on a cached row | fetches only the toll, stores it, ₹1,090 |
| `&toll=1` again | fully cached |
| 1 point / junk input | 400 |
| App's `/places/route` after the change | 250 polyline points, 34 nav steps — untouched |
| Sitemap index | `sitemapindex`, 5 children |
| Total URLs | 77,880, **zero duplicates** |
| Biggest file | 2.18 MB (4.4% of limit), 25,000 URLs (50% of limit) |
| Long tail present | guwahati-to-silchar, jorhat-to-dibrugarh, imphal-to-aizawl, kohima-to-shillong, port-blair-to-chennai, leh-to-srinagar — all in |
| `/sitemaps/nonsense.xml` | 404 |
| `robots.txt` | unchanged, still points at `/sitemap.xml` |
| Route pages via the new endpoint | Guwahati→Silchar 302 km 8h 52m; Leh→Srinagar 418 km 9h 36m; Imphal→Aizawl 420 km 12h 4m |
| Toll line | shown on Jodhpur→Jaipur (served), absent on the three above — as designed |
| City page | 302 route links, 39 state groups, own state open by default |
| Mobile 390px | no horizontal overflow on any page checked |
| JS errors | none |
| Sitemap brake at `SEO_SITEMAP_ROUTES=1000` | 1 routes file, exactly 1,000 URLs |
| Default (unset) | back to 5 files, 77,880 URLs |

The exact URL total depends on the admin city list — a local build sees 279
cities because the test database holds a few that are not in the national
list. Production, with its ten served cities, will land near 77,300.

---

## Deploying this

**Order matters. Backend first, then web.** The website now calls
`/places/route-summary`, which does not exist in production yet. A web deploy
on its own would leave every route page without a distance until the backend
caught up.

```
1. backend:  git pull, npm run build, pm2 restart backend
2. check:    curl ".../api/v1/places/route-summary?points=26.2389,73.0243;26.9124,75.7873"
             → expect cached:false, then cached:true on a second call
3. web:      build in a staging copy and swap .next  (see DEPLOY_2026-11-30.md)
4. check:    /sitemap.xml is a sitemapindex; /sitemaps/routes-0.xml returns 25,000 urls
```

No migration. Mongo creates `routeCache` on the first write; `npm ci` is not
needed as no dependency changed. Snapshot first either way.

After it is live, **resubmit the sitemap in Search Console** — assuming the
property has been verified by then, which is still the open item blocking all
of this.

### Watch the Google billing dashboard for the first fortnight

This is the change that invites a crawler to walk the whole set, and the cache
is what keeps that affordable. If the bill climbs faster than expected, the
cache is not being hit — check `db.routeCache.countDocuments()` against the
number of pages crawled.

### If search engines react badly

`SEO_SITEMAP_ROUTES` caps how many route URLs are advertised. Unset, every
pair is listed. Set it to a smaller number and redeploy and the routes that
survive are the ones touching a served city, then the big-city pairs. Nothing
is deleted — every page still works and is still linked from its city page, it
is simply no longer advertised. Tested at 1,000.

---

## Status

**Staged, not committed, not deployed.** Production is on `92db715`.

```
backend/src/database/schemas/route-cache.schema.ts   new
backend/src/modules/places/places.service.ts         +routeSummary, +fetchDistance, +cache
backend/src/modules/places/places.controller.ts      +route-summary
backend/src/modules/places/places.module.ts          +RouteCache model
web/src/lib/sitemap-plan.ts                          new — chunking, XML, the brake
web/src/app/sitemap.xml/route.ts                     new — the index
web/src/app/sitemaps/[file]/route.ts                 new — the files
web/src/app/sitemap.ts                               removed (cannot emit an index)
web/src/lib/seo-data.ts                              route-summary, allRoutePairs, destinationsByState
web/src/app/taxi/[city]/page.tsx                     the full route index
```

Shipping alongside: the eighteen hand-written route pages
(`SEO_ROUTE_COPY_2026-11-30.md`).

## Still ahead

1. **Google Search Console.** Unchanged, and still the thing everything else
   is waiting on. 77,880 URLs are ready to be submitted to a property that
   does not exist yet.
2. **Kota's state is still `"Raj"`** in the live database.
3. **More cities.** 278 covers every city of real size, but the list is
   generated from the app's `indian_cities.dart`, and a traveller searching a
   smaller district town still gets a 404. Expanding is quadratic — 400 cities
   would be 159,600 routes — so it is worth doing deliberately, after seeing
   what the current set actually gets indexed.
