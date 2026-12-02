# Full regression — partner app, local backend, 1 Dec 2026

Emulator `gora_test` (6 GB), local backend on `localhost:7001`, local Mongo
`goracabs`. Live SMS/WhatsApp keys blanked for the whole run (backup at
`scratchpad/env.backup3`). Nothing on production was touched.

Logged in as partner **6888888888** ("test", Golden, Rajkot).

---

## The client's four-times-reported tone complaint — FIXED, measured

Proven with real FCM pushes to the emulator (Firebase service account, token
checked against a hard-coded prefix so no real device could be reached).

| Push | Audio frames delivered | What showed |
|---|---|---|
| `new_requirement` (Booking) | **265,216** | loud alert card |
| `new_vehicle` (Available Car) | **265,216** | notification only (correct) |

* Identical frame counts ⇒ **both alerts play the same tone**.
* The tone that played is the **admin-configured** one: the app downloaded
  `popup_default.mpeg` and `notification_default.mpeg` (97,311 bytes each) from
  `/ringtones`. The bundled fallback `ring-2.mp4` is 18,660 bytes (~1.2 s,
  ~51k frames), so the frame count rules it out.
* Exactly **one** `AudioTrack: stop()` per push ⇒ no double sound.
* `Settings → Alert Sound` is now a single row ("One tone for every alert …");
  picking a tone writes `ringtone_popup_title`, which is the slot
  `kAlertRingKind` reads first.
* `GET /ringtones` now fires on the partner **home** screen next to the FCM
  token registration, so the tone is mirrored at launch whatever screen the
  partner lands on.

Note: the download only worked after pointing the tone URL at `10.0.2.2`.
`ringtones.audioUrl` is stored **absolute** in Mongo (baked in at upload time,
not rebuilt from `SERVER_BASE_URL`), so the emulator could not reach a
`localhost:7001` URL. On production the stored URL is the real domain, so this
is a local-only artifact — but it does mean **old ringtone rows would break if
the backend domain ever changes**.

---

## Verified working

### Posting
* **Post Available Car** — `POST /available-vehicles 201` (VEH90394493),
  Jodhpur → Jaipur, Sedan, One Way, 3 Dec. Listing appeared in the feed
  immediately; backend alerted 5 users.
* **Post Booking** (`+` FAB → "Post New" sheet → Booking) —
  `POST /requirements 201` (REQ15283518). Stored exactly right:
  both coordinate pairs, `estimatedDistance 256`, `fare 3846`,
  `fareType "inclusive"`, `secureBooking false`, `hideProfile false`,
  `expiresAt` = travel date + 1 day.
  * Fare cross-checked independently: 256.4 km × ₹15/km (sedan rate from
    `platform_settings.vehiclePrices`) = ₹3,846. The card rounds the distance
    for display but prices the unrounded value — correct.
  * "Hide my profile" correctly stayed locked while "Secure this booking" was off.
* **KYC gate** — posting as an unverified member showed "Verification Required"
  → Later / Verify Now → KYC screen (Pending Review, both documents locked while
  under review). The gate exists on **both** sides: a client pre-check
  (`create_requirement_page.dart:328`) and the server's `VERIFICATION_REQUIRED`
  handler (`:516`).

### Accept / offer — the money path, end to end
Seeded one local customer booking (CB8820709696, Rajkot → Surat, 3 Dec) as open.

1. Feed showed it with **Accept** (Golden member) and
   "₹10300 you keep · collect ₹10860 cash".
2. Accept → **garage-approval gate**: "you need at least one approved vehicle
   and one approved driver … An admin reviews each one before you can use it."
   A newly added vehicle showed "⏳ Pending admin approval" and was not offered.
3. After approving one vehicle + one driver, the sheet listed them and kept
   Accept disabled until both were chosen.
4. With a ₹0 wallet: **"A minimum wallet balance of ₹500 is required … Your
   balance is ₹0"** — caught client-side, no wasted request.
5. With ₹1,000: `POST /customer-bookings/{id}/accept 201`.

Money, checked against an independent recomputation of `platformDueFor`:

| | |
|---|---|
| customer pays | ₹10,860 = base ₹10,000 + driver allowance ₹300 + GST ₹560 |
| platform due | ₹560 (commission ₹0 at `platformCommissionPercent: 0`, + GST) |
| driver earning | ₹10,300 |
| wallet after | **₹440 available + ₹560 held = ₹1,000** — ledger conserved |
| ledger row | ₹560 debit, source `hold`, "Booking commitment hold" |

Offer stored: `quotedFare 10860`, `holdAmount 560`, `vehicle "Swift Dzire 2"`,
`vehicleNumber "RJ19TEST"`, `assignedDriverName "Test Driver"`,
`assignedDriverPhone "9999900001"`, `status "applied"`.

### Screens
* **Booking feed** — customer bookings and requirements interleaved, EXPIRED /
  CANCELLED stamps on past items, commission line, included-km + extra ₹/km.
* **Available Cars feed** — correct empty state, then the new listing.
* **Hire a Driver** — Available / My Offers tabs, stamps, "You have not sent any
  offers yet".
* **Car Pooling** — `POST /car-pool 201` (#CP4241666738), 4/4 free, ₹800/seat,
  Edit / Stop Ride / Start Ride.
* **Recharge Plans** — current plan Golden (39 days left); every SAVE badge
  checks out (16 % / 50 % / 22 % / 33 %); static feature matrix renders.
* **Chat** — list, thread with the booking header (₹15000 / ₹1500 commission)
  and the **Edit Commission Amount** button; sending a message returned 201.
* **Notifications** — list renders, Mark All Read clears the dots and refreshes
  the unread count.
* **My Bookings** — Running / Booked / Assigned; the new post appeared with its
  app-suggested fare and verified badge.
* **Wallet** — ₹0 state, held-amount explainer, Withdraw and Transfer correctly
  disabled below their ₹500 / ₹100 minimums.
* **My Vehicles & Drivers** — add vehicle, add driver (with the "the driver
  doesn't need an account yet" note), approval badges.
* **Settings**, **KYC**, **Alert Sound** + tone picker.

---

## Issues found

1. **Car Pool accepts a departure already in the past.** The form defaults to
   today at 7:00 AM; posting at 2:07 PM created an **Active** ride for
   7:00 AM that morning. No validation on date+time.
2. **Admin popup banner renders as a blank white box** when its image fails to
   load — no fallback, just an empty sheet with "Got It".
3. **Leftover "Requirement" wording** after the rename to "Booking": the splash
   tagline "Taxi Requirement Network", the feature chip "Verified Requirements",
   and the Alert Sound explainer ("a new requirement, a customer booking …").
4. **`ringtones.audioUrl` is stored absolute** (see above) — a domain change
   would break every existing tone row.
5. Minor: the pool-ride "Price per seat (₹)" field has a numeric keyboard but no
   `inputFormatters`, so pasted text gets in.
6. Minor: leaving Time blank on Post Available Car shows "12:00 am" on the card.

---

## Not tested

* **Payments** — Add Money / Razorpay and plan purchase: real money, skipped
  deliberately.
* Customer side: My Bookings → detail → cancel → invoice from the UI, and the
  customer picking a driver from the offers.
* Trip-end charges **form** in the UI (the API path was verified earlier).
* Help & Support complaint, Invite Friends, My Reports, Penalty, Training
  Videos, Language.
* Franchise panel, admin panel, iOS.

---

## Local test data created (local Mongo only — never production)

* partner 6888888888 set to `verified`, wallet seeded to ₹1,000
* garage vehicle RJ19TEST + garage driver "Test Driver" 9999900001, both approved
* requirement REQ15283518, available vehicle VEH90394493, pool ride CP4241666738
* customer booking CB8820709696 re-opened with a future travel date, now holding
  an offer from this partner

---

# Part 2 — customer side, 1 Dec 2026 (same local setup)

Logged in as customer **6555555555** ("Amit Patel", Rajkot). The partner account
stays 6888888888.

## Verified working

### Account & roles
* Role-select page after sign-out (both illustrated cards render), Customer
  login → OTP → customer home.
* **Single-session enforcement works.** Logging the same account in elsewhere
  made the app show "Logged out — This account was just logged in on another
  device" and drop to role-select. (Found by accident: an API login with the
  same number kicked the emulator out.)
* `Switch to Customer` / `Switch to Driver / Vendor` present on both sides.

### Customer booking funnel — end to end
Cab Booking → Explore Cabs → results → Cab Details → Review → **CONFIRM**
created **CB5114636190** and the backend alerted 5 drivers.
* Results page: Best Price / All Inclusive, "674 km · round", per-cab cards with
  included km, post-limit ₹/km, discount badge and Fare breakup.
* Fare maths cross-checked: base 60,678 + driver allowance 350 = 61,028;
  GST 12 % = 7,323; **total 68,351** — matches the card, the detail page, the
  review page and the stored document. The ₹75,902 strike-through is the same
  sum before the 10 % discount (60,678 / 0.9 = 67,420 → ×1.12 = 75,902). Correct.
* Review page: contact prefilled, **Book at ₹0 (Pay later)** / Pay 10 % (₹6,835 =
  10 % exactly) / Pay 100 %. Pay-later used, so no real payment was touched.
* Stored document is consistent: `estimatedDistance 674`, `includedKm 674`,
  `extraKmPrice 20`, `fareMode best_price`, `source app`, `expiresAt` = travel
  date + 1 day, `advanceStatus none`.

### My Bookings
* Upcoming / Ongoing / History; OPEN / CONFIRMED / EXPIRED / COMPLETED states
  with stamps; "2 OFFERS" badges; Cancel / Edit / Track.
* Booking detail: Trip Details / Inclusions / Exclusions, payment breakdown,
  driver card with call button, full trip-history timeline (placed → accepted →
  confirmed "Assigned by the Gora team" → started "Your OTP was verified" →
  completed), cancellation policy, Rate your trip, Download Invoice.

### Cancel — money verified
Cancelled CB6601550406 from the UI:

| | before | after |
|---|---|---|
| booking | open | **cancelled** |
| offer | applied | **released** |
| driver available | ₹3,100 | **₹3,620** |
| driver held | ₹520 | **₹0** |

plus a `walletTransactions` row: ₹520 credit, source `release`, "Booking hold
released". Total conserved.

### Invoice
`Download Invoice` → `GET /{id}/invoice-link 200` → opens in the browser.
Fetched the file myself and checked it: **valid PDF, 3,707 bytes**,
`Content-Type: application/pdf`, `Content-Disposition: … Gora-Invoice-CB9604776751.pdf`,
`X-Content-Type-Options: nosniff`, behind a signed expiring token
(`<bookingId>.<expiry>.<v>.<hmac>`, base64). Decoded text is right:
GSTIN 08AAMCG5008P1Z3, place of supply Rajasthan (08), customer name + phone,
Rajkot → Jamnagar (200 km) @ ₹100/km = 20,000, discount −2,000, driver allowance
300, CGST 6 % 1,098 + SGST 6 % 1,098, **total 20,496**, amount in words, T&C,
"computer generated receipt" note. 18,300 × 1.12 = 20,496 ✓.

### Other screens
* **Customer wallet** — ₹0, explicit "separate from your driver / vendor wallet",
  quick-add chips, min ₹100, Withdraw and Transfer correctly disabled at ₹0,
  "No transactions yet". Add Money not tapped (real money).
* **Help & Support** — 7 topics + My Complaints with the admin's reply;
  submitting "Other complaint" returned `POST /customer-complaints 201`.
* Customer Settings, profile, Notifications, Privacy Policy.
* Partner side leftovers now covered: **Invite Friends** (referral code = mobile,
  Copy / Share, 0 invited) and its **Leaderboard** (podium, 30 / 11 / 9 invites —
  cross-checked against `referralCount` in Mongo, no mismatch), **My Reports**
  (All / Pending / Resolved / Dismissed, empty state), **Penalty** (SLA table),
  **Training Videos**, **Language**.

---

## New issues found

7. **The customer can never choose between the drivers who accepted.**
   The booking card shows "2 OFFERS", but nothing opens an offer list: the card
   and the badge are not tappable (`customer_my_bookings_page.dart:149` — only
   **Track** navigates), and the detail page says "A driver has accepted — our
   team is assigning your driver." `CustomerRepository.selectOffer()` (and the
   backend's `POST /customer-bookings/:id/select`) exist, but **nothing in the
   app calls `selectOffer`** — it is dead code. Today every booking is settled by
   an admin through `POST admin/:id/assign`. Either wire the picker up or stop
   advertising an offer count the customer cannot act on.

8. **No date/time validation anywhere in the booking forms.** Same gap as the
   Car Pool one, now confirmed on the customer side too: a Round Trip was
   accepted with **trip end 4:39 PM before trip start 5:06 PM on the same day**,
   and by the time it was confirmed the pickup time was already in the past.
   Stored exactly that way: `travelTime "5:06 PM"`, `tripEndTime "4:39 PM"`,
   same `tripEndDate`. Neither the client nor the server objects.

9. **~33 strings marked for translation have no entry in any language.**
   Switching to Hindi translates most of Settings but leaves
   "Alert Sound", "Chat", "Car Pooling", "Hire a Driver", "Recharge Plans",
   "My Vehicles & Drivers", "Switch to Customer", "Add Driver", "Complete KYC",
   "Pay by QR", "Verify driving licence" and others in English. They are written
   as `'…'.tr` but are missing from every map in
   `lib/core/localization/app_translations.dart` (hi 195 keys / gu 194 / mr 162 /
   ta 160, and the same 33 misses in each). Separately, **"Delete Account" is not
   wrapped in `.tr` at all** (`profile_page.dart:168` and `:272`).

10. Nit: the invoice prints `Distance: 91 km` (the real road distance) directly
    above a fare line billed on `200 km` (the included-km package). Both numbers
    are legitimate but unlabelled, so the invoice reads as if it contradicts
    itself.

11. Nit: customer home banner carousel and the "Travel Made Better" tiles render
    as plain dark boxes when their images fail — same missing-fallback pattern as
    the blank popup ad (issue 2).

---

## Still not tested
* **Payments** — Add Money / Razorpay, Pay 10 % / Pay 100 %, plan purchase.
* Partner trip run: arrived → OTP → start → **trip-end charges form** in the UI.
* Admin panel, franchise panel, iOS.

## Extra local test data created
* customer booking **CB5114636190** (Jodhpur → Jaipur round trip, ₹68,351, open)
* **CB6601550406** cancelled (hold released to Mj Rajput)
* one customer complaint ("regression test") on account 6555555555

---

# Part 3 — admin assign + the driver trip run, 1 Dec 2026

## Verified working

### Admin
* `POST /auth/login` with the admin credentials returns a **super_admin** token.
* Admin panel builds and serves on `localhost:7000` (`npm run dev`). Note its
  `.env` has `NEXTAUTH_URL=http://localhost:3000` while the dev script runs on
  **7000** — I had to override it to sign in. Worth fixing in the file.
* **`POST /customer-bookings/admin/:id/assign` — the real settle path.**
  Assigned the partner to CB8820709696:

| | before | after |
|---|---|---|
| booking | open | **confirmed** |
| winning offer | applied | **selected** |
| other offer | applied | **released** |
| partner available | ₹440 | ₹440 |
| partner held | ₹560 | **₹0** |
| ledger | — | ₹560 debit, source `settle`, "Booking commission settled" |

  `driverSnapshot` came back as the **assigned garage driver** ("Test Driver",
  9999900001, Swift Dzire 2 / RJ19TEST), not the vendor account — the
  assign-driver-by-phone design working as intended.

  With Part 1 (hold) and Part 2 (release) this closes the whole money lifecycle:
  **hold → settle** on assign, **hold → release** on cancel, nothing ever lost
  or created.

### Driver trip run
* The assigned booking shows in **My Bookings → Assigned** as **WON**, with
  "₹10300 you keep · collect ₹10860 cash", Hold ₹560, Paid by Cash.
* **Privacy gate verified.** More than an hour before pickup the card shows
  🔒 "Customer number & trip start unlock 1 hour before pickup" and only
  Cancel Trip. After moving the pickup to 30 minutes away, the same card
  revealed the customer's **name + phone with a call button** and
  **Open Trip & Navigate**.
* Trip page opens with the live map, the car marker, turn-by-turn ETA and the
  `Swipe to Arrive` action. **No ANR on opening the map** — the
  `getLastKnownPosition` fix in `driver_trip_page.dart:318` is still in place.
* `POST /{id}/arrived 201` fired, `driverArrivedAt` persisted, the customer was
  notified, and the step advanced to **At Pickup / Swipe to Start Trip**.

---

## New issues found

12. **After a successful "Swipe to Arrive" the slider is left stuck and the trip
    cannot be started.** `_arrive()` (`driver_trip_page.dart:708`) only calls
    `_slideKey.currentState?.reset()` in its **catch** block, never on success.
    The `SlideAction` keeps the same `GlobalKey` across the rebuild, so it stays
    in its submitted (spinner) position while only the label changes to
    "Swipe to Start Trip", and the package's own post-submit `reset()` runs
    against a disposed controller:

    ```
    POST /customer-bookings/{id}/arrived 201
    Uncaught async error: 'animation_controller.dart': Failed assertion:
    line 513 pos 7: '_ticker != null':
    AnimationController.reverse() called after AnimationController.dispose()
    ```

    Measured: after that, swiping again produced **no API call at all** —
    the driver is stuck at the pickup. The same `reset()`-after-dispose is
    already commented as benign at `:997` for the *end* path (where the page is
    being popped); on the **arrive** path the page stays, so it is not benign.

13. **Re-opening the trip shows "Swipe to Arrive" again.** The page reads
    `_arrived = _b['driverArrivedAt'] != null` (`:183`) from the booking map the
    **list** handed it, and the list is not refreshed after the arrive. So the
    driver who backs out and re-enters is asked to arrive a second time, which
    sends the customer a second "Your driver is arriving" push.
    (`driverArrivedAt` *is* stored server-side — the backend is fine.)

14. **The app ANR'd twice, both times with the geolocator service named.**
    ```
    ANR in com.taxi.call_taxi_partner
    Reason: executing service com.baseflow.geolocator.GeolocatorLocationService
    ...
    E FlutterGeolocator: Geolocator position updates stopped
    E FlutterGeolocator: There is still another flutter engine connected,
                         not stopping location service
    ANR ... Input dispatching timed out ... Waited 5006ms
    ```
    The second one came ~40 s after leaving the trip map; the bookings list then
    sat on a spinner having issued **no request**, and touches stopped being
    delivered. This is the same area as the earlier fixed home-screen ANR, but
    on the **foreground-location-service teardown** path, which is not fixed.
    Caveat: seen on the emulator, which was unstable today.

15. Minor: on the trip screen the main shell's floating **"+" button and bottom
    nav bar sit on top of the action slider** — the FAB covers its centre and the
    nav bar covers its lower edge. My first swipe was swallowed by the map
    because of it.

---

## Still not tested
* **Payments** — Add Money / Razorpay, Pay 10 % / 100 %, plan purchase.
* **Trip-end charges form** (`driver_trip_summary_page.dart`: Toll / Parking /
  Other, save-once-only). It is only reachable *after* completing a trip, and
  completing needs start → OTP → photos, which issue 12 blocks and the emulator
  would not survive. The backend path for it was verified in an earlier session.
* Admin panel **UI** (only its API and that it boots were checked), franchise
  panel, iOS.

## Local state left behind (local Mongo only)
* CB8820709696: confirmed → set to `ongoing` by hand to reach the completion
  step; pickup moved to today. Its ₹560 commission is settled.
* `backend/.env` restored byte-for-byte to how it was found (the SMS key is back).
* The admin dev server is still running on **localhost:7000**.
