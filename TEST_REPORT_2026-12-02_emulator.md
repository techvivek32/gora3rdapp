# Emulator regression + fixes — 2 and 4 Dec 2026 (release build 1.3.6+55)

**Build under test:** `app-release.apk`, release-signed with the `upload` key, built with
`--dart-define-from-file` pointing at the LOCAL backend.

| | |
|---|---|
| Emulator | `gora_test`, Android 16 (API 36), 1080x2400 |
| Backend | local `npm run start`, rebuilt from current source, `127.0.0.1:7001` |
| Database | `mongodb://localhost:27017/goracabs` (LOCAL — production never touched) |
| API baked into APK | `10.0.2.2:7001` -> 5 hits, `backend.goracabs.com` -> **0 hits** |
| SMS / WhatsApp | real keys blanked for each run, `.env` restored from backup afterwards |
| Test account | travel_agency `6888888888` (Rajkot), OTP bypass `123456` |

---

# Pass 1 — 2 Dec: the three shipped changes

## 1. Notification text — PASS

Produced by calling the **compiled backend** alert builders directly with stub models, so no push
left the machine for this step:

| Alert | Title | Body |
|---|---|---|
| New requirement | `Gora Taxi BOOKING` | `Jodhpur, Rajasthan -> Jaipur, Rajasthan` / `Sedan car booking on 10-12-26 \| 3:42pm` |
| New customer booking | `Gora Taxi BOOKING` | `Jodhpur -> Jaipur` / `SRT car booking on 20-12-26 \| 5:06pm` |
| New available vehicle | `Gora Taxi AVAILABLE` | `Jodhpur -> Jaipur` / `Sedan car available on 03-12-26 \| 12:00am` |

* The old `5:06 PM` -> `"5:06 PMam"` bug is gone (`fmtTime` takes both `HH:mm` and `h:mm AM`).
* The vehicle alert's `12:00am` is correct — that listing really holds `availableTime: "00:00"`.
* Channel on all three: `gora_cabs_notifications_v4`, `sound=null`, so the app plays the tone itself.
* On the device, the expanded tray entry rendered the three asked-for lines with nothing truncated.

Pushes went to the emulator's own FCM token ONLY — never broadcast, because 16 accounts in the local
DB still carry device tokens and some look real.

## 2. Edit -> back to top + EDITED chip — PASS

* Migration: `bumpedAt` missing = **0** on `requirements` (413), `availableVehicles` (150),
  `customerBookings` (1191). Indexes present on all three.
* Edited a booking created **12 Oct** sitting at feed position #3 -> jumped to **#1**, overtaking two
  newer entries, `createdAt` unchanged.
* The app showed it at the top with the amber **EDITED** chip and "51 days ago" underneath.
* The chip also renders on a **customer booking** card in the same merged feed.
* **Negative test:** a brand-new booking has `bumpedAt` 3 ms *before* `createdAt` (Mongoose applies
  the schema default before the timestamps plugin). The `> 1 second` slack handles it — the new
  booking landed at #1 with **no** chip.

## 3. Ringtones — PASS

Identified by frames delivered, not by ear. Clip lengths read from the MP4 `mdhd` box:
`car-horan.m4a` = 39,936 samples (0.906 s), `taxi.m4a` = 130,325 samples (2.955 s), both 44.1 kHz.

| Route | Expected | Frames delivered | Verdict |
|---|---|---|---|
| Push / app in background (`main.dart` FCM isolate) | car-horan | **38,896** (x2 runs) | car-horan |
| Popup / app in foreground | taxi | **82,980** (x3 runs) | taxi (see note) |
| Settings -> preview "Default" | taxi | **130,048** | taxi |

* Both tones ship inside the APK: `assets/audio/car-horan.m4a` (15,038 B), `taxi.m4a` (45,288 B).
* `Alert Sound` shows **"Built-in"**; no admin-default UI anywhere; explainer text correct.
* The tone picker still works ("Default" + the admin-uploaded "test"), Save present.
* The local ringtone row's `audioUrl` points at `localhost:7001`, unreachable from the emulator — and
  the alert still rang, which is exactly the "no sound because nothing downloaded" case this fixed.
* A repeat of the same `requirementId` was silently dropped (`AlertGate.isDuplicate`) — by design.

**Note on 82,980:** that is 1.88 s of the 2.95 s clip. It cannot be car-horan, which holds only
39,936 samples in total, so the file is right. The shortfall is the emulator's audio HAL dropping
frames under the FCM + heads-up burst — one run logged
`AudioTrack: restartIfDisabled(22) ... disabled due to previous underrun, restarting` and spent
2.54 s of wall clock delivering 1.88 s of audio, stretched rather than cut. The same asset plays
130,048 frames when the app is idle. **Worth one listen on a real handset.**

## 4. Other checks

| Check | Result |
|---|---|
| Removed `PUT /admin/ringtones/:id/default` | **404 Cannot PUT** on the rebuilt backend |
| Leftover code for the removed feature | none (only an explanatory comment) |
| Login / OTP / role-select flow | OK |
| Booking create via API | OK (`GC76083668421`) |
| Car Pool page | loads, correct empty state |
| Settings, Alert Sound, tone picker | OK |
| Expired access token -> `/auth/refresh` -> retry | works silently; feed returned fresh data |
| Feed refetches when the screen is opened | yes — a row inserted straight into Mongo appeared at the top |

## 5. Reported, then disproved

* **"Feed list is cached for the app session."** Not true. The stale list seen once was a 401: the
  device's access token had expired and its refresh token had been overwritten by my own repeated
  `curl` logins (the backend keeps one `refreshToken` per user). Test artifact, not a defect — and
  the same cause as a one-off logout seen that day.
* **"Banner / ad images render as blank blocks."** That orange block is the intended fallback
  (`errorBuilder` -> `_gradientBg()`), and it carries the title and subtitle.

---

# Pass 2 — 4 Dec: fixes

## 6. Blank white popup ad on login — FIXED

`maybeShowAdPopup` already tried to avoid this by pre-loading the image and bailing out on failure.
It never worked: **`precacheImage` does not fail its future when the image cannot be loaded** — it
completes normally and reports the error to its `onError` callback, or to `FlutterError` when that
callback is null. With no callback the `catch` never ran, the dialog opened over an image that was
never there, and the partner saw an empty white card with a "Got It" button.

Now an error marks the ad as unavailable and no dialog opens. A late failure (cache evicted after
the pre-load) closes the card instead of leaving a blank box. Covers both the partner home and the
customer home — they call the same function.

## 7. KYC document tile rendered empty — FIXED

`Image.network` with no `errorBuilder`, so a stored document whose URL would not load looked exactly
like "nothing uploaded yet". Now shows "Could not load — tap to re-upload".

## 8. "Posted by" under some bookings and not others — FIXED

Reported from production with a tray screenshot holding both layouts at once.

**Cause.** Two different places were writing the tray entry for the same event:

* App **closed or in the background** -> Android posts the server's own payload:
  `Gora Taxi BOOKING` / `NOIDA -> KHARAR` / `Ertiga car booking on 03-12-26 | 4:30pm`.
* App **open** -> the system does not post it, so `push_notification_service` built its own body:
  `From: ... / To: ... / ertiga - one way / Posted by: ...`.

So the layout depended on whether the partner happened to have the app open.

**Fix.** The foreground branch now shows the text the server sent (`n.body`). The locally composed
body survives only as a fallback for a push that carries no notification block at all, and it uses
the same route-first shape with no "Posted by" line. There is one `_fln.show` call site in the whole
app, so this is the only place that could produce the old format. `posterName` is still used by the
in-app overlay card and the WhatsApp share text — both correct places for it.

## 9. Device verification of all three fixes

| # | Test | Result |
|---|---|---|
| 1 | Ad image unreachable (`localhost`) -> launch | **No popup at all.** The blank white card is gone |
| 2 | Ad image reachable (`10.0.2.2`) -> launch | **Popup appears with the image**, close button and CTA — the fix suppresses only the broken case |
| 3 | KYC page, stored documents unreachable | Both tiles read **"Could not load — tap to re-upload"** |
| 4 | Foreground push, app top activity (no `Background FCM` line in logcat) | Tray shows `Gora Taxi BOOKING` / `NOIDA -> KHARAR` / `Ertiga car booking on 04-12-26 \| 4:30pm` — **no "Posted by"**, Call/WhatsApp actions kept |

One cosmetic difference remains, and it is not the text: a booking that arrives with the app **open**
carries Call and WhatsApp action buttons, one that arrives with the app **closed** does not, because
the server push carries no actions. Say the word if you want those dropped too.

## 10. The working tree was reset between sessions

The ad-popup fix, the KYC fix, the `pubspec.yaml` bump to `1.3.6+55` and the previous copy of this
report were all gone when pass 2 started — the tree was back at commit `aa58804`. The geolocator ANR
line survived only because it is committed. Everything was re-applied:

```
 M mobile/lib/core/services/push_notification_service.dart
 M mobile/lib/features/home/presentation/widgets/ad_popup.dart
 M mobile/lib/features/profile/presentation/pages/kyc_page.dart
 M mobile/pubspec.yaml
```

Nothing is committed, per the standing rule — **this work will be lost again if the tree resets.**

## 11. State left behind

* `backend/.env` restored byte-identical from backup (real SMS key back in place).
* The running local backend still has the blanked keys in memory — **restart it** before any local
  run that needs SMS.
* The popup-ad `imageUrl` was briefly pointed at `10.0.2.2` for test 2 and has been put back to
  `localhost`.
* The local DB gained a few test rows (`REQ60837870`, `REQ-FEEDTEST-1`, `REQ-FEEDTEST-2`) and one
  edited note on `REQ31855554`. Nothing was deleted — say the word and I will remove them.
