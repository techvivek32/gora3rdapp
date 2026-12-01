import 'package:shared_preferences/shared_preferences.dart';
import '../network/api_client.dart';
import '../utils/ring_player.dart';

/// Small cache of app-wide platform settings the UI reads synchronously (e.g.
/// booking cards). Seeded from SharedPreferences on launch (so it has a value
/// before anything renders) and refreshed from the backend in the background.
class AppConfig {
  AppConfig._();

  /// Whether the app shows the "App Suggested Fare" line on booking cards.
  static bool appSuggestedFareEnabled = true;

  /// Whether the app shows the "N views" count on cards.
  static bool viewsEnabled = true;

  static const _kFareKey = 'cfg_app_suggested_fare';
  static const _kViewsKey = 'cfg_views_enabled';

  /// Read the last-known values from disk. Call once early in main().
  static Future<void> initFromPrefs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      appSuggestedFareEnabled = prefs.getBool(_kFareKey) ?? true;
      viewsEnabled = prefs.getBool(_kViewsKey) ?? true;
    } catch (_) {}
  }

  /// Pull the latest platform settings and persist them. Best-effort.
  static Future<void> refresh(ApiClient api) async {
    try {
      final res = await api.get('/settings');
      final s = (res.data['data'] ?? res.data) as Map<String, dynamic>;
      appSuggestedFareEnabled = s['appSuggestedFareEnabled'] != false; // default true
      viewsEnabled = s['viewsEnabled'] != false; // default true
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_kFareKey, appSuggestedFareEnabled);
      await prefs.setBool(_kViewsKey, viewsEnabled);
    } catch (_) {}

    // Separate try: a ringtone failure must not lose the settings above.
    await syncRingtones(api);
  }

  /// Mirror the admin's default alert tones onto this device.
  ///
  /// Split out of `refresh` because of where `refresh` is called from: two feed
  /// pages, `requirements_feed_page` and `vehicles_feed_page`. For a partner
  /// those are effectively the launch screen, so it usually ran — but "usually"
  /// is the wrong guarantee for the thing that decides whether a booking makes
  /// a sound. Land anywhere else and the admin's tone was never fetched, so the
  /// app fell back to its bundled one and the tone the operator had chosen
  /// simply never played.
  ///
  /// Now the partner home screen calls this directly as well, next to the FCM
  /// token registration it already does, so every logged-in partner mirrors the
  /// tone at launch whatever screen they land on.
  ///
  /// Cheap when nothing changed: `syncAdminDefaultRingtones` only re-downloads
  /// when the URL actually differs or the file is missing.
  static Future<void> syncRingtones(ApiClient api) async {
    try {
      final res = await api.get('/ringtones');
      final list = ((res.data['data'] as List?) ?? [])
          .whereType<Map>()
          .map((e) => Map<String, dynamic>.from(e))
          .toList();
      await syncAdminDefaultRingtones(list);
    } catch (_) {
      // Not logged in yet, or offline — the next launch picks it up. Alerts
      // cannot arrive before login anyway.
    }
  }
}
