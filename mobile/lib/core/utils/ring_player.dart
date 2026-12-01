import 'dart:async';
import 'dart:io';

import 'package:audioplayers/audioplayers.dart';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Built-in default tones (used when the user hasn't picked a custom ringtone).
/// Kept per-kind so each default matches what it was before this feature.
const _kRingAsset = 'audio/ring-2.mp4'; // popup default
String _defaultAsset(RingKind kind) =>
    kind == RingKind.notification ? 'audio/gora_ring2.mp4' : 'audio/ring-2.mp4';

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

/// Whether the user has enabled booking alerts (ring + pop-up). Stored in
/// SharedPreferences so EVERY isolate — the UI, the FCM background handler and
/// the overlay engine — reads the same value. Default OFF: nothing rings until
/// the user turns it on from the home screen.
const _kAlertsEnabledKey = 'gora_alerts_enabled';

Future<bool> alertsEnabled() async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload(); // pick up a toggle made in the UI isolate
    return prefs.getBool(_kAlertsEnabledKey) ?? false;
  } catch (_) {
    return false; // fail closed — silence beats an unwanted ring
  }
}

Future<void> setAlertsEnabled(bool on) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kAlertsEnabledKey, on);
  } catch (_) {}
}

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

/// The kind every ALERT plays, so one booking sounds the same wherever the
/// partner happens to be.
///
/// It used to depend on app state: the foreground card played `popup` and the
/// FCM background isolate played `notification`. Those are two separately
/// settable tones in the admin panel, and production has two *different* ones
/// set — "Taxi" against popup, "Car Horan" against notification — so the same
/// booking rang with two different sounds depending only on whether the app
/// was open. Partners asked repeatedly for one tone; this is it.
///
/// Nothing is lost if an admin sets only the other slot: `_toneOnDisk` falls
/// back to it, so whichever tone is configured is the one that plays.
const RingKind kAlertRingKind = RingKind.popup;

String _ringUrlKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_url' : 'ringtone_notification_url';
String _ringTitleKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_title' : 'ringtone_notification_title';
String _ringPathKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_path' : 'ringtone_notification_path';

// ─── Admin-set default tone ──────────────────────────────────────────────────
// The tone a user hears before they pick one themselves. The admin marks it in
// the Ringtones page; the app mirrors it into SharedPreferences (and caches the
// audio) so the FCM background isolate — which has no network guarantee and no
// DI — can play it like any other choice.
String _defaultUrlKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_default_url' : 'ringtone_notification_default_url';
String _defaultTitleKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_default_title' : 'ringtone_notification_default_title';
String _defaultPathKey(RingKind k) => k == RingKind.popup ? 'ringtone_popup_default_path' : 'ringtone_notification_default_path';

/// Title of the admin's default tone for [kind], or '' when they set none.
/// The Alert Sound screen shows this so "Default" names an actual tone.
Future<String> getAdminDefaultTitle(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_defaultTitleKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
}

/// Mirror the admin's defaults from a `/ringtones` payload.
///
/// Call it wherever the app already has that list — it is cheap when nothing
/// changed (the audio is only re-downloaded when the URL actually differs), and
/// it is what makes a brand-new install ring with the admin's tone instead of
/// the bundled one.
Future<void> syncAdminDefaultRingtones(List<Map<String, dynamic>> ringtones) async {
  for (final kind in RingKind.values) {
    final flag = kind == RingKind.popup ? 'isDefaultPopup' : 'isDefaultNotification';
    Map<String, dynamic>? pick;
    for (final r in ringtones) {
      if (r[flag] == true) {
        pick = r;
        break;
      }
    }
    final url = (pick?['audioUrl'] ?? '').toString().trim();
    final title = (pick?['title'] ?? '').toString().trim();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.reload();
      final current = prefs.getString(_defaultUrlKey(kind)) ?? '';
      if (url.isEmpty) {
        // The admin cleared it (or deleted the tone) — drop ours so playback
        // falls back to the bundled asset rather than a stale file.
        await prefs.remove(_defaultUrlKey(kind));
        await prefs.remove(_defaultTitleKey(kind));
        await prefs.remove(_defaultPathKey(kind));
        continue;
      }
      await prefs.setString(_defaultUrlKey(kind), url);
      await prefs.setString(_defaultTitleKey(kind), title);
      // Only re-download when it actually changed, or when we have no file yet.
      final cached = prefs.getString(_defaultPathKey(kind)) ?? '';
      final haveFile = cached.isNotEmpty && File(cached).existsSync();
      if (url != current || !haveFile) {
        final path = await _downloadRingtone(kind, url, nameSuffix: '_default');
        if (path != null) await prefs.setString(_defaultPathKey(kind), path);
      }
    } catch (_) {
      // Never let a ringtone sync break whatever the caller was doing.
    }
  }
}

/// The tone file to play, looking in BOTH slots so one tone serves every alert.
///
/// Order: the tone this user chose (preferred slot, then the other), then the
/// admin's default (preferred slot, then the other). Returns null when nothing
/// is on disk, and the caller then rings the bundled asset and fetches the
/// configured tone for next time.
///
/// Checking the other slot is what makes the single-tone promise hold no
/// matter which flag the admin happened to tick: set "Car Horan" against
/// notification only, and it is still what every alert plays.
Future<String?> _toneOnDisk(RingKind preferred) async {
  final other = preferred == RingKind.popup ? RingKind.notification : RingKind.popup;

  for (final k in [preferred, other]) {
    final chosen = await getRingtonePath(k);
    if (chosen.isNotEmpty && File(chosen).existsSync()) return chosen;
  }
  for (final k in [preferred, other]) {
    final fallback = await _adminDefaultPath(k);
    if (fallback.isNotEmpty && File(fallback).existsSync()) return fallback;
  }
  return null;
}

Future<String> _adminDefaultPath(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_defaultPathKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
}

Future<String> _adminDefaultUrl(RingKind kind) async {
  try {
    final prefs = await SharedPreferences.getInstance();
    await prefs.reload();
    return prefs.getString(_defaultUrlKey(kind)) ?? '';
  } catch (_) {
    return '';
  }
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
/// Pull the configured tone down so the NEXT alert can play it from disk.
///
/// Called only when an alert had to fall back to the bundled asset, and never
/// awaited by the caller — the tone that is already playing must not wait for a
/// download. Silent on failure: the bundled asset keeps working, and the next
/// alert tries again.
Future<void> _cacheConfiguredTone(RingKind kind) async {
  try {
    final url = await getRingtoneUrl(kind);
    if (url.isNotEmpty) {
      final p = await _downloadRingtone(kind, url);
      if (p != null) {
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString(_ringPathKey(kind), p);
        return;
      }
    }
    final defaultUrl = await _adminDefaultUrl(kind);
    if (defaultUrl.isEmpty) return;
    final p = await _downloadRingtone(kind, defaultUrl, nameSuffix: '_default');
    if (p != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_defaultPathKey(kind), p);
    }
  } catch (_) {
    // Best effort; the bundled tone already rang.
  }
}

Future<String?> _downloadRingtone(RingKind kind, String url, {String nameSuffix = ''}) async {
  try {
    final dir = await getApplicationSupportDirectory();
    final ringDir = Directory('${dir.path}/ringtones');
    if (!ringDir.existsSync()) ringDir.createSync(recursive: true);
    final rawExt = url.split('?').first.split('.').last.toLowerCase();
    final ext = (rawExt.isNotEmpty && rawExt.length <= 4) ? rawExt : 'mp3';
    // The admin default is cached under its own name so it never overwrites the
    // file for a tone the user chose themselves.
    final file = File('${ringDir.path}/${kind.name}$nameSuffix.$ext');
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
        await player.play(AssetSource(_kRingAsset));
      }
    } else {
      await player.play(AssetSource(_kRingAsset));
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

/// Plays the ring tone bundled at assets/[_kRingAsset] ONCE when a new requirement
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
    //   1. the tone this user chose, as a FILE already on disk
    //   2. the tone the ADMIN set as the default, as a FILE already on disk
    //   3. the bundled asset
    // Step 2 is why a brand-new install rings with the admin's tone.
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
    //   * It was reachable in exactly the case that matters: the admin sets a
    //     default tone, the download fails, and `syncAdminDefaultRingtones`
    //     still stores the URL. Every alert after that is mute. A tone saved
    //     with a `localhost` address — which no phone can ever reach — silences
    //     every partner at once.
    //   * Even with a good URL, streaming a two-second tone over a slow
    //     connection at the moment a booking lands is a race worth losing.
    //
    // So: play what is on disk, and if nothing is, ring the bundled tone and
    // fetch the configured one for next time. Something always sounds.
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
