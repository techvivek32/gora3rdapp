# Emulator regression pass — 27 Nov 2026

Real Android 14 emulator (`gora_test`, Pixel 6, 1080×2400), debug build of the
app pointed at the **local** backend on `10.0.2.2:7001`, which was itself
pointed at local Mongo. Nothing touched production. The backend's SMS key was
blanked for the run and restored afterwards; the WhatsApp token was already
blank, so no message could leave the machine.

**The app code is unchanged.** Everything staged on this machine is in `web/`.
This pass was a regression check, not a check of a change.

---

## First, the honest part: most of the first hour was the emulator, not the app

The app ANR'd and died on the first three launches. It was not the app.

| What was wrong | How it showed up |
|---|---|
| The emulator was **already running** from before, with `eth0` DOWN and no route at all | every API call failed; the splash never moved |
| `avd.id` / `avd.name` were the literal placeholder `<build>` | — |
| `disk.dataPartition.path = <temp>` — the AVD's **userdata was a temp partition** | installs vanished mid-session: `pm list packages` said the app was installed while `am start` answered *"Activity class does not exist"* |
| After a wipe-and-boot, only **650 MB free** inside the emulator, with Google Search burning 79% CPU | `System UI isn't responding`, and an ANR in `GeolocatorLocationService` before Flutter could paint |

Fixed by editing the AVD config (backup kept at
`~/.android/avd/gora_test.avd/config.ini.bak-claude-20261127`), cold-booting,
and temporarily disabling five heavy Google apps — **all five have been
re-enabled.** After that the app started normally every time.

### The result that matters

```
ANRs in com.taxi.call_taxi_partner   : 0
FATAL EXCEPTION / AndroidRuntime     : 0
Flutter errors in the log            : 0
```

The only log line in the whole session is `Install referrer unavailable` —
expected, the emulator has no Play Store.

So the ANR in the memory note did **not** reproduce once the emulator had
memory and a network. On a 4 GB AVD that is already 85% full it reproduces
every time, which is worth knowing before blaming the app again.

---

## Flows walked, end to end

### Customer

| Step | Result |
|---|---|
| Welcome → **role select** (Customer / Driver-Vendor cards) | renders, both cards work |
| Customer login, **real OTP** (`send-otp` 200 → OTP in the server log → `verify-otp` 200) | signed in |
| Home | wallet, home-content, popup-ads, city = Rajkot all load |
| Cab Booking form | One Way / Round Trip / Local, From, To, **swap button**, Add Stops, trip date |
| Places autocomplete + details (real Google, via the local proxy) | suggestions correct for Jodhpur and Udaipur |
| **One Way** Jodhpur → Udaipur | 263 km · SRT ₹27,065 · Sedan ₹13,667 |
| **Round Trip** same pair | 526 km · SRT ₹53,785 · Sedan ₹32,231 |
| Cab Details, fare breakdown | ₹47,322 + ₹700 driver allowance, GST 12% ₹5,763 → **₹53,785** — arithmetic correct |
| Review page | name, mobile and email prefilled from the profile |
| Confirm (Book at ₹0) | `POST /customer-bookings` **201** → booking **CB5645846363** |

### Driver

| Step | Result |
|---|---|
| Driver login, real OTP | signed in, FCM token registered |
| Home | Offline/Alerts toggles, banners, all six tiles and their icons correct |
| **Booking feed** | the booking just made as a customer appears, correctly |
| Settings | profile, membership, wallet, vehicles, KYC, reports, penalty, notifications |
| Wallet | balance, add-money presets, Pay by QR, Withdraw, Transfer, transaction list |
| Withdraw sheet | Bank / UPI, amount, bank fields, and the correct "held until an admin reviews" note |

---

## The items from your list

| # | Item | Verdict |
|---|---|---|
| 6 | **Separate one way / round trip price** | ✅ **works** — see below |
| 7 | **Driver app not showing round trip days count** | ✅ **works** — see below |
| 4 | **Withdrawal stuck on pending after completion** | ✅ **works** — see below |
| 8 | **From / To clear button** | ✅ both fields carry an **×**, plus a swap button between them |
| 1 | Popup icon glitch | ⚠️ not reproduced — but see the note below |
| 2 | Notification sound | ⛔ **cannot be tested locally** |
| 3 | Offline → push only, online → push + popup | ⛔ **cannot be tested locally** |
| 5 | Real OTP on the website | not part of this pass (that is `web/`, tested separately) |

Covered in the second pass below: **Local hourly packages, Car Pool, Hire a
Driver, extra km and extra hours** — all working, with the arithmetic checked
against the admin configuration.

### 6 — round trip is genuinely priced separately, not doubled

Same two cities, same cars:

| | One Way | Round Trip | ratio |
|---|---|---|---|
| distance | 263 km | **526 km** | ×2.00 |
| SRT | ₹27,065 | ₹53,785 | ×1.99 |
| Sedan | ₹13,667 | ₹32,231 | **×2.36** |

If round trip were just "one way × 2" both ratios would be 2.00. Sedan is 2.36,
so each cab class is carrying its own round-trip rate. That is the fix working.

### 7 — the days count is on the driver's card

The booking made minutes earlier showed in the driver feed as:

```
CUSTOMER  APP                              Paid by Cash
Cabs Booking                                ROUND TRIP
                                               2 days
FROM     Jodhpur, Rajasthan, India
TO       Udaipur, Rajasthan, India        27 Nov 3:59 PM
BACK TO  Jodhpur, Rajasthan, India
SRT · Petrol        ₹48022  you keep · collect ₹53785 cash
Return: 28 Nov 2026
Included 526 km     Extra ₹20/km
```

`ROUND TRIP`, **`2 days`**, the `BACK TO` leg and the return date are all
there, and 27→28 Nov inclusive is two days.

### 4 — a completed withdrawal says Completed

On the driver with real withdrawal history (7 approved, 6 rejected, 2 pending
in the database):

```
Withdrawal request   −₹700    Failed      (red)
Withdrawal request   −₹500    Completed   (green)
Withdrawal request   −₹500    Completed   (green)
```

Nothing stuck on Pending. Approved reads **Completed**, rejected reads
**Failed**.

### 1 — the blank popup is local data, not a bug

A popup did appear on the driver home as a **large blank white box**. The cause
is in the local database, not the code: the active ad's image is

```
http://localhost:7001/api/v1/uploads/ads/9b0a0f4b-….jpeg
```

From inside an emulator `localhost` is the emulator itself, so that image can
never load. The file is fine on the host (HTTP 200). On production the URL is
the real domain and it loads.

**Worth fixing anyway:** when the image fails, the popup still renders at full
size with nothing in it. Hiding the popup, or showing a placeholder, would be
better than a blank sheet with a Got It button.

### 2 and 3 — why push could not be tested here

The local backend logs `Firebase credentials not configured — push
notifications disabled` at boot, so it cannot send an FCM message. The phone
side is fine — the app registered its token (`POST /users/fcm-token` 201) — but
with no sender there is nothing to receive, so neither the notification sound
nor the offline/online popup rule can be exercised on this machine. Those two
need either Firebase service-account credentials in the local `backend/.env`,
or a test on the production backend.

---

## One thing to look at: web and app disagree on the fare

Same route, same cars, same day:

| | Sedan | SRT |
|---|---|---|
| website `/cabs` | ₹13,929 | ₹27,330 |
| app | ₹13,667 | ₹27,065 |
| difference | ₹262 | ₹265 |

Both gaps are almost exactly the distance in rupees (263 km), which points at a
one-rupee-per-kilometre difference between the two fare engines rather than a
rounding wobble. The app and the website are supposed to agree to the rupee.
Not chased further in this pass — flagging it.

---

## Second pass — Local, Car Pool, Hire a Driver, extra km and extra hours

The first pass covered One Way and Round Trip only. These were missed and have
now been walked as well, on the same local setup.

### Local — the hourly rental

The package chips come straight from the admin table
(`localPackageKm`) and match it exactly:

| chip | shown | configured |
|---|---|---|
| 6 hrs | 60 km | 60 |
| 8 hrs | 80 km | 80 |
| 10 hrs | 100 km | 100 |
| 12 hrs | 120 km | 120 |

Local correctly asks for a pickup only — no drop, no stops.

**The fare reconciles to the rupee.** Jodhpur is in Rajasthan, and both cabs
have Rajasthan entries in `statePricing` (SRT ₹100/km, Sedan ₹50/km — note
these differ from the base `pricePerKm`):

| | sum | shown |
|---|---|---|
| SRT | 80 km × ₹100 = 8,000 → −10% = 7,200 → +12% GST = **8,064** | ₹8,064 |
| Sedan | 80 km × ₹50 = 4,000 → −11% → +12% GST = **3,987** | ₹3,987 |

The details page shows `8 hrs · 80 km included | **Extra ₹400/hr**`, which is
SRT's configured `extraHourPrice`. Sedan's is ₹150/hr, SRT's extra km ₹20,
Sedan's ₹15 — all four match the admin values.

### Car Pool

Listing → ride detail → cancel → rebook, all driven for real.

| | |
|---|---|
| `GET /car-pool/available` | the one future ride, Rajkot → Surat, ₹700/seat |
| Ride detail | `#CP6583830797`, Active, 2/3 free, sedan, driver and call button |
| Cancel | status → **Cancelled**, seats → **3/3 free** — the seat was released |
| Rebook | `POST /car-pool/:id/book` 201, back to 1 seat Confirmed, 2/3 free |
| Book sheet | seat stepper, optional pickup point, **"Total (pay driver directly) ₹700"** — matches the pay-the-driver design, no wallet credit |

### Hire a Driver

`₹1500 / day × 2 days = ₹3000` — exactly `driverHirePerDay`, and 27→28 Nov is
two days. Because `driverHireKmPerDay` is 0 the app says **"No km limit"**
rather than printing "0 km". Included/extra list is right: driver for 2 days,
drives your own car; return travel, toll, state tax, parking and fuel paid
directly to the driver.

### Extra km and extra hours — proven on a real bill

A completed Local booking in the database carries both, and the generated
**tax invoice PDF** renders them as separate lines:

```
Cab Service - Rajkot to Rajkot (40 km)   Rs. 61.80/km   2,472.00
Discount (11%)                                           -272.00
Driver allowance                                          100.00
Extra 15 km                              Rs. 12/km        180.00
Extra 3 hr                               Rs. 250/hr       750.00
CGST 4.35% / SGST 4.35%                                   200.00
Total                                                   3,430.00
```

2,472 − 272 + 100 + 180 + 750 + 200 = **3,430**. Extra km 15 × ₹12 = ₹180 and
extra hours 3 × ₹250 = ₹750 both check out, and the stored fields agree
(`extraKm 15`, `extraCharge 180`, `extraHours 3`, `extraHourCharge 750`,
`finalFare 3430`).

Note the rates on that bill (₹12/km, ₹250/hr) are not today's admin values —
they are the rates that were agreed when the booking was made. That is the
right behaviour: a bill must use the rate the customer accepted, not whatever
the panel says months later.

The trip-end code backs this up:

- **extra km** = `round(trackedKm − includedKm) × extraKmPrice`, only when an
  included-km allowance exists
- **extra hours** = `ceil((completedAt − startedAt) / 1h) − packageHours`, only
  for Local packages, and **rounded up** to the next hour
- **toll / parking / other** entered by the driver are added on top

### Two things worth a look

**1. The extras are not taxed.** GST is calculated on the fare agreed at
booking and stored as a fixed amount; the extra km and extra hours added at
trip end are appended **after** it. On the bill above that means ₹930 of extras
carried no GST, and the printed rate reads 4.35% + 4.35% instead of the 12%
quoted at booking — the percentage shrinks because the amount is fixed while
the bill grows. Whether that is what your accountant wants is a business
decision, not a code fault, but it is worth confirming.

**2. A completed booking cannot be opened.** In My Bookings → History the
cards are not tappable and Track is greyed out, so a customer has no way to see
the extra-km / extra-hour breakdown in the app. The invoice has it, and the
invoice endpoints exist (`/customer-bookings/:id/invoice` returned a valid
3.7 KB PDF), but nothing on that screen leads to it.

Also cosmetic: the big green **COMPLETED** stamp sits on top of the route text
on history cards and makes "Rajkot → Gondal → Rajkot" hard to read.

### Still not testable here

Driver-entered **toll / parking / other** at trip end. No booking in the local
database carries those fields and none of the six confirmed bookings has a
driver assigned, so there is no trip to end. The code path is there and folds
them into `finalFare`; it just has no data to exercise.

---

## What was changed on this machine, and what was put back

| | |
|---|---|
| `~/.android/avd/gora_test.avd/config.ini` | **changed** — name fixed, temp userdata removed. Backup: `config.ini.bak-claude-20261127` |
| Five Google apps on the emulator | disabled during the run, **re-enabled** |
| `backend/.env` SMS key | blanked during the run, **restored** |
| Emulator app data | cleared twice to switch accounts (test emulator only) |
| Local Mongo | one new booking, `CB5645846363`, created by the test |
| Repo code | **untouched** — the app is still at `ec9318e` |
