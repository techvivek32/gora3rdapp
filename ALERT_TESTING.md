# Making a booking alert happen on a test device

Written for: whoever is debugging the pop-up card or the ring next.

The alert path used to be the one part of this app nobody could watch. It only
runs when Firebase delivers a push, and no local backend has a Firebase service
account (`FIREBASE_PRIVATE_KEY` is a placeholder), so every fix to the pop-up
and the tone had to be argued from reading the code. This is how you watch it
instead.

## One command

With the app **installed from a debug build** and running:

```
adb shell am broadcast -a com.taxi.call_taxi_partner.TEST_ALERT
```

That is it. The app behaves exactly as if a `new_requirement` push had landed:
the same gates, the same card, the same tone.

Override any field of the payload with `--es`:

```
adb shell am broadcast -a com.taxi.call_taxi_partner.TEST_ALERT \
  --es pickupCity Jodhpur \
  --es dropCity Jaipur \
  --es vehicleType sedan \
  --es tripType one_way \
  --es type customer_booking_new
```

**No spaces in a value** — `am` parses the next word as a new argument and the
broadcast goes nowhere. Use `Jodhpur`, not `Jodhpur City`.

## Reading the result

Every step prints, so a run can be read off the log without guessing:

```
adb logcat -d | grep test-alert
```

```
[test-alert] ---- simulated push: new_requirement ----
[test-alert] payload: {"type":"new_requirement", … }
[test-alert] alertsEnabled = true
[test-alert] duplicate = false (key TEST-1796013998816)
[test-alert] online = true, took overlay window = true
[test-alert] showing the alert card…
[test-alert] playing the tone…
[test-alert] ---- done ----
```

When nothing appears, the log says which gate stopped it — alerts off, a
duplicate booking, offline, or the overlay window already busy.

### Did the tone actually play?

Dart printing "playing the tone" is not proof. The system is:

```
adb logcat -d | grep -E "MediaFocusControl.*call_taxi|AudioTrack.*stop"
```

```
MediaFocusControl: requestAudioFocus() … audioplayers … callingPack=com.taxi.call_taxi_partner
AudioTrack: stop(19): called with 50176 frames delivered
```

`frames delivered` is the number that matters: audio really left the player.
Zero frames, or no `requestAudioFocus` from our package, means silence however
cheerful the Dart log looks.

## Before you fire

Both switches on the partner home screen have to be on, and both default to
**off** on a fresh install:

| | |
|---|---|
| **Online** | no card when off; the tone still plays |
| **Alerts** | nothing at all when off — no card, no tone |

Check them without opening the app:

```
adb shell "run-as com.taxi.call_taxi_partner cat \
  /data/data/com.taxi.call_taxi_partner/shared_prefs/FlutterSharedPreferences.xml" \
  | grep -oE '(gora_alerts_enabled|gora_online)" value="[a-z]+'
```

The floating card also needs "Display over other apps":

```
adb shell appops set com.taxi.call_taxi_partner SYSTEM_ALERT_WINDOW allow
```

To see the card float over another app, press Home first — with the app in
front you get the in-app dialog instead, which is a different code path.

## Why this cannot reach a real user

Two independent locks:

- the native receiver is registered **at runtime** and only when the running
  package is flagged debuggable, so a Play build has no such receiver to find
- the Dart handler returns immediately under `kReleaseMode`

Nothing is added to the manifest, so the broadcast has nothing to bind to in a
release build even if someone sends it.

## The one difference from a real push

A real push runs `firebaseMessagingBackgroundHandler` on Firebase's **own
background isolate**. This runs the same sequence on the UI isolate. Everything
visible is identical — the gates, the card, the window, the tone — but a defect
that depends on two isolates racing each other will not reproduce here. The
`SharedPreferences` hand-off between the FCM isolate and the overlay engine is
the part this cannot exercise.

## Files

```
mobile/lib/core/utils/test_alert.dart       the simulated handler
mobile/android/app/src/main/kotlin/.../MainActivity.kt
                                            the debug-only receiver
mobile/lib/main.dart                        installTestAlertListener()
```
