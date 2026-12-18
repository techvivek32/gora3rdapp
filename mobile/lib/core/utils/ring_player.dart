import 'dart:async';
import 'dart:io';

import 'package:audioplayers/audioplayers.dart';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Built-in default tones, shipped in the APK.
///
/// These are what rings when the partner has not picked a tone of their own —
/// which is every fresh install, and any install whose chosen tone is not on
/// disk yet. They are assets, not downloads, so a booking is never silent for
/// want of a network call, and they are deliberately loud.
///
/// Two of them, one per alert route, because that is what was asked for:
///   * popup        — the in-app alert card (app open)
///   * notification — the FCM background alert (app closed / backgrounded)
///
/// Note this means one booking can sound different depending on whether the
/// app happened to be open. A tone the partner picks themselves still applies
/// to BOTH routes (see `_toneOnDisk`), so the split only affects the defaults.
const _kPopupAsset = 'audio/taxi.m4a';
const _kNotificationAsset = 'audio/car-horan.m4a';

String _defaultAsset(RingKind kind) =>
    kind == RingKind.notification ? _kNotificationAsset : _kPopupAsset;

/// Safety cap only: how long the background isolate will wait for the clip's
/// "complete" event before giving up (in case some device never fires it). The
/// tone itself plays once and normally finishes well before this.
const _kRingSafetyCap = Duration(seconds: 30);

// The ring played by the FCM **background isolate** lives in that isolate's own
// `_player`, which the overlay (a separate Flutter engine/isolate) cannot touch.
// So the overlay flips this shared-prefs flag on close, and the background isolate
// polls it and stops early. SharedPreferences is file-backed, so it crosses
// isolates (unlike the top-level `_player`).
const _kRingStopKey = 'gora_ring_stop_requested';

/// Booking alerts are no longer optional — this is always `true`.
///
/// There used to be an "Alerts" switch on the home screen backed by a
/// SharedPreferences flag, and a matching `notificationsEnabled` field on the
/// server, both defaulting to OFF. The result on production was that **6,550
/// of 8,021 accounts had it off, 2,981 of them with a live device token** —
/// four out of five reachable partners were receiving no booking push at all,
/// almost none of them by choice. They simply never found the switch.
///
/// A partner app whose whole purpose is to deliver bookings has nothing to
/// gain from an off switch, so the switch is gone and this reports `true` for
/// every isolate that asks. What a partner *is* interested in — which vehicle
/// and trip types — is still theirs to choose, through the filter sheet; and
/// "I am not working right now" is the separate Online switch below, which is
/// what partners actually reached for.
///
/// Kept as a function rather than deleted at every call site so the gate has
/// one obvious place to come back to, should it ever need to.
Future<bool> alertsEnabled() async => true;

/// Whether the partner is Online. Offline means no booking popup and no ring,
/// whatever the alert settings say - it is the "I am not working right now"
/// switch, separate from "what am I interested in".
///
/// Defaults to OFFLINE, like the alerts flag: nothing pops up or rings until
/// the user says they are working.
const _kOnlineKey = 'gora_online';

Future<bool> isOnline() async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload(); // pick up a toggle made in the UI isolate
    return prefs.getBool(_kOnlineKey) ?? false;
  } catch (_) {
    return false; // fail closed - silence beats an unwanted ring
  }
}

Future<void> setOnline(bool on) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kOnlineKey, on);
  } catch (_) {}
}

// ─── User-chosen ringtones (popup vs notification, stored per kind) ───────────
// Each kind stores the chosen ringtone's URL + title. Empty URL = use the bundled
// default. Stored in SharedPreferences so every isolate (UI, FCM background,
// overlay) reads the same choice.
enum RingKind { popup, notification }

/// The slot the single "Alert Sound" picker reads and writes.
///
/// There is one picker, not two: a partner picks ONE tone and expects to hear
/// it whatever the app is doing. Playback honours that by looking in both slots
/// for a chosen tone (`_toneOnDisk`), so writing to this one is enough.
///
/// Only the BUILT-IN defaults differ per route — see `_defaultAsset`.
const RingKind kUserTonePickerKind = RingKind.popup;

String _ringUrlKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_url' : 'ringtone_notification_url';
String _ringTitleKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_title' : 'ringtone_notification_title';
String _ringPathKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_path' : 'ringtone_notification_path';

// The admin-set default tone is gone. It let an admin mark one uploaded tone as
// the default for each kind; the app mirrored that into SharedPreferences and
// downloaded the audio so a fresh install would ring with it. Two problems made
// it not worth keeping: until that download landed there was nothing on disk and
// the alert fell back to a short, quiet bundled clip, and a default saved with
// an unreachable URL left new installs effectively silent. The defaults now ship
// in the APK (see `_defaultAsset`), so they are always there and always loud.
//
// Old installs may still hold `ringtone_*_default_*` keys and a cached file from
// that feature. Nothing reads them any more, so they are harmless; they are left
// alone rather than migrated.

/// The tone file to play: the one this partner chose, if it is on disk.
///
/// Looks in BOTH slots because there is one picker, and a tone chosen in it must
/// apply to every alert — see `kUserTonePickerKind`. Returns null when the
/// partner has chosen nothing (or the file is not cached yet); the caller then
/// rings the bundled default for [preferred] and fetches the chosen tone for
/// next time.
Future<String?> _toneOnDisk(RingKind preferred) async {
  final other = preferred == RingKind.popup ? RingKind.notification : RingKind.popup;
  for (final k in [preferred, other]) {
    final chosen = await getRingtonePath(k);
    if (chosen.isNotEmpty && File(chosen).existsSync()) return chosen;
  }
  return null;
}

/// Local cached file path for the chosen ringtone (downloaded once). Empty if
/// none/uncached — playback then falls back to the URL, then the default tone.
Future<String> getRingtonePath(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_ringPathKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
}

/// Downloads [url] into the app's support dir so the tone plays from disk every
/// time (no network on each alert, works in the background). Returns the local
/// path, or null if the download failed.
/// Pull the partner's chosen tone down so the NEXT alert can play it from disk.
///
/// Called only when an alert had to fall back to the bundled default, and never
/// awaited by the caller — the tone that is already playing must not wait for a
/// download. Silent on failure: the bundled default keeps working, and the next
/// alert tries again.
Future<void> _cacheConfiguredTone(RingKind kind) async {
  try {
    final url = await getRingtoneUrl(kind);
    if (url.isEmpty) return; // nothing chosen — the bundled default is the tone
    final p = await _downloadRingtone(kind, url);
    if (p != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_ringPathKey(kind), p);
    }
  } catch (_) {
    // Best effort; the bundled tone already rang.
  }
}

Future<String?> _downloadRingtone(RingKind kind, String url) async {
  try {
    final dir = await getApplicationSupportDirectory();
    final ringDir = Directory('${dir.path}/ringtones');
    if (!ringDir.existsSync()) ringDir.createSync(recursive: true);
    final rawExt = url.split('?').first.split('.').last.toLowerCase();
    final ext = (rawExt.isNotEmpty && rawExt.length <= 4) ? rawExt : 'mp3';
    final file = File('${ringDir.path}/${kind.name}.$ext');
    await Dio().download(url, file.path);
    return file.existsSync() ? file.path : null;
  } catch (_) {
    return null;
  }
}

/// Persist a ringtone choice for [kind] AND cache the audio to disk. Pass an
/// empty [url] to reset to the built-in default. Returns true on success.
Future<bool> saveRingtoneChoice(RingKind kind, {required String url, required String title}) async {
  if (url.isEmpty) {
    await setRingtone(kind, url: '', title: '', path: '');
    return true;
  }
  final path = await _downloadRingtone(kind, url);
  // Even if the download failed, store the URL so playback can stream it.
  await setRingtone(kind, url: url, title: title, path: path ?? '');
  return path != null;
}

Future<String> getRingtoneUrl(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_ringUrlKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
}

Future<String> getRingtoneTitle(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_ringTitleKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
}

/// Save a choice for [kind]. Pass an empty [url] to reset to the default tone.
Future<void> setRingtone(RingKind kind, {required String url, required String title, String path = ''}) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    if (url.isEmpty) {
      await prefs.remove(_ringUrlKey(kind));
      await prefs.remove(_ringTitleKey(kind));
      await prefs.remove(_ringPathKey(kind));
    } else {
      await prefs.setString(_ringUrlKey(kind), url);
      await prefs.setString(_ringTitleKey(kind), title);
      if (path.isNotEmpty) {
        await prefs.setString(_ringPathKey(kind), path);
      } else {
        await prefs.remove(_ringPathKey(kind));
      }
    }
  } catch (_) {}
}

AudioPlayer? _player;
StreamSubscription<void>? _completeSub;
AudioPlayer? _previewPlayer;

/// Preview a ringtone in the settings screen. Empty [url] previews the default.
Future<void> playPreview({String url = ''}) async {
  await stopPreview();
  try {
    final player = AudioPlayer();
    _previewPlayer = player;
    await player.setReleaseMode(ReleaseMode.release);
    if (url.isNotEmpty) {
      try {
        await player.play(UrlSource(url));
      } catch (_) {
        await player.play(AssetSource(_kPopupAsset));
      }
    } else {
      await player.play(AssetSource(_kPopupAsset));
    }
  } catch (_) {}
}

Future<void> stopPreview() async {
  final p = _previewPlayer;
  _previewPlayer = null;
  if (p == null) return;
  try {
    await p.stop();
    await p.dispose();
  } catch (_) {}
}

/// Ask whichever isolate is currently ringing to stop — sets the shared flag AND
/// stops any player in the CURRENT isolate. Call this from every "dismiss" path
/// (overlay close, alert close) so the ring can never outlive the popup.
Future<void> requestStopRing() async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kRingStopKey, true);
  } catch (_) {}
  await stopRequirementRing();
}

Future<bool> _stopRequested() async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload(); // pick up a write made by the overlay isolate
    return prefs.getBool(_kRingStopKey) ?? false;
  } catch (_) {
    return false;
  }
}

Future<void> _clearStopFlag() async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kRingStopKey, false);
  } catch (_) {}
}

/// Plays the ring tone bundled at assets/[_defaultAsset] ONCE when a new requirement
/// arrives (no looping — it stops on its own when the clip ends). Best-effort:
/// silently ignores failures (no audio focus / codec, etc).
///
/// Calling it again restarts the ring rather than layering a second one.
///
/// Set [awaitEnd] when calling from the FCM background isolate: that isolate is
/// torn down once the handler returns, taking the player with it. Awaiting the
/// clip's completion keeps it alive so the tone actually plays through once (and
/// stops early if the user dismisses the popup).
Future<void> playRequirementRing({bool awaitEnd = false, RingKind kind = RingKind.popup}) async {
  await stopRequirementRing();
  await _clearStopFlag(); // fresh start — forget any earlier dismiss request
  try {
    final player = AudioPlayer();
    _player = player;
    // Play ONCE — release (not loop) so the tone ends by itself after one play.
    await player.setReleaseMode(ReleaseMode.release);
    // Resolution order, most specific first:
    //   1. the tone this partner chose, as a FILE already on disk
    //   2. the bundled default for this alert route (`_defaultAsset`)
    //
    // A remote tone is NEVER streamed at alert time, and that is the whole
    // point of this ordering. It used to fall back from "no cached file" to
    // `UrlSource(url)`, which looks like a reasonable second choice and is not:
    //
    //   * `play(UrlSource)` resolves as soon as the source is handed to the
    //     platform player. An unreachable host fails LATER, asynchronously, so
    //     the catch below never runs and the bundled asset is never reached —
    //     the booking simply arrives in silence, which is the worst outcome
    //     this code can produce.
    //   * Even with a good URL, streaming a two-second tone over a slow
    //     connection at the moment a booking lands is a race worth losing.
    //
    // So: play what is on disk, and if nothing is, ring the bundled tone and
    // fetch the chosen one for next time. Something always sounds.
    final onDisk = await _toneOnDisk(kind);
    try {
      if (onDisk != null) {
        await player.play(DeviceFileSource(onDisk));
      } else {
        await player.play(AssetSource(_defaultAsset(kind)));
        unawaited(_cacheConfiguredTone(kind));
      }
    } catch (_) {
      await player.play(AssetSource(_defaultAsset(kind)));
    }

    if (awaitEnd) {
      // Background isolate: keep it alive until the clip finishes OR the user
      // dismisses the popup (shared stop flag). The cap is only a hang-guard.
      final completer = Completer<void>();
      final sub = player.onPlayerComplete.listen((_) {
        if (!completer.isCompleted) completer.complete();
      });
      final end = DateTime.now().add(_kRingSafetyCap);
      while (!completer.isCompleted && DateTime.now().isBefore(end)) {
        await Future<void>.delayed(const Duration(milliseconds: 200));
        if (await _stopRequested()) break;
      }
      await sub.cancel();
      await stopRequirementRing();
      await _clearStopFlag();
    } else {
      // Foreground: the tone plays once; clean up the player when it completes.
      // The popup's close handler also calls stopRequirementRing directly.
      _completeSub = player.onPlayerComplete.listen((_) => stopRequirementRing());
    }
  } catch (e) {
    debugPrint('Ring play error: $e');
    await stopRequirementRing();
  }
}

/// Stops the ring immediately (when the clip completes, or when the user dismisses
/// the popup so the tone doesn't keep playing over them).
Future<void> stopRequirementRing() async {
  await _completeSub?.cancel();
  _completeSub = null;

  final player = _player;
  _player = null;
  if (player == null) return;
  try {
    await player.stop();
    await player.dispose();
  } catch (e) {
    debugPrint('Ring stop error: $e');
  }
}
