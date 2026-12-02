import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../../features/requirements/presentation/widgets/requirement_overlay.dart';
import '../services/push_notification_service.dart';
import 'alert_gate.dart';
import 'ring_player.dart';

/// A way to make a booking alert happen on a test device, without a real push.
///
/// The alert path is the hardest part of this app to see working: it only runs
/// when Firebase delivers a message, so on an emulator — or any build whose
/// backend has no Firebase service account — it cannot be exercised at all.
/// Every fix to the pop-up and the ring has had to be argued from the code
/// instead of watched. This closes that gap.
///
/// DEBUG BUILDS ONLY. The native side registers its receiver behind
/// `BuildConfig.DEBUG` and this handler refuses to do anything when
/// `kReleaseMode` is set, so a release build has no way in even if the
/// broadcast is sent.
///
/// Fire one from a terminal while the app is running (background it first to
/// test the floating card):
///
/// ```
/// adb shell am broadcast -a com.taxi.call_taxi_partner.TEST_ALERT \
///   --es type new_requirement \
///   --es pickupCity Jodhpur --es dropCity Jaipur \
///   --es vehicleType sedan --es tripType one_way
/// ```
///
/// Everything after `-a` is optional; the defaults below make a plausible
/// booking. It deliberately mirrors `firebaseMessagingBackgroundHandler` step
/// for step so what you see is what a real push does — the one difference is
/// the isolate it runs on, which the comments at each step call out.
const _channel = MethodChannel('gora/test_alert');

/// Sample payload, shaped like what the server actually sends.
Map<String, dynamic> _defaults() => {
      'type': 'new_requirement',
      'requirementId': 'TEST-${DateTime.now().millisecondsSinceEpoch}',
      'bookingId': 'TESTBK01',
      'posterName': 'Test Poster',
      'posterMobile': '9999999999',
      'pickupCity': 'Jodhpur',
      'dropCity': 'Jaipur',
      'vehicleType': 'sedan',
      'tripType': 'one_way',
      'notes': 'Simulated alert for testing',
    };

/// Wire up the test listener. Safe to call unconditionally — it returns
/// immediately in a release build.
void installTestAlertListener() {
  if (kReleaseMode) return;
  _channel.setMethodCallHandler((call) async {
    if (call.method != 'fire') return null;
    final extras = <String, dynamic>{..._defaults()};
    final raw = call.arguments;
    if (raw is Map) {
      raw.forEach((k, v) {
        if (k != null && v != null) extras['$k'] = '$v';
      });
    }
    await _fire(extras);
    return 'fired';
  });
  debugPrint('[test-alert] listener installed — '
      'adb shell am broadcast -a com.taxi.call_taxi_partner.TEST_ALERT');
}

/// The same decision table as the real background handler, printed as it goes
/// so a run can be read off `adb logcat` without guessing.
Future<void> _fire(Map<String, dynamic> data) async {
  final type = (data['type'] ?? '').toString();
  debugPrint('[test-alert] ---- simulated push: $type ----');
  debugPrint('[test-alert] payload: ${jsonEncode(data)}');

  // `isRingingAlertType`, not `isLoudAlertType`. A new available car is not a
  // "loud" type — it never gets a card — but it does ring now, so stopping
  // here would make this harness unable to test the one thing partners kept
  // reporting.
  if (!isRingingAlertType(type)) {
    debugPrint('[test-alert] neither rings nor shows a card — a real push '
        'would be a quiet notification only. Nothing to do.');
    return;
  }

  final alerts = await alertsEnabled();
  debugPrint('[test-alert] alertsEnabled = $alerts');
  if (!alerts) {
    debugPrint('[test-alert] STOP: alerts are off, so a real push would be '
        'silent and show no card. Turn Alerts on from the home screen.');
    return;
  }

  final key = '${data['requirementId'] ?? data['bookingId'] ?? ''}';
  final dup = await AlertGate.isDuplicate(key);
  debugPrint('[test-alert] duplicate = $dup (key $key)');
  if (dup) {
    debugPrint('[test-alert] STOP: same booking already alerted recently.');
    return;
  }

  final alertType = (data['type'] ?? '').toString();
  final wantsCard = isLoudAlertType(alertType);
  debugPrint('[test-alert] type = $alertType → rings = ${isRingingAlertType(alertType)}, '
      'card = $wantsCard  (an available car rings but gets no card)');

  final online = await isOnline();
  final gotWindow = (online && wantsCard) ? await AlertGate.takeWindow() : false;
  debugPrint('[test-alert] online = $online, took overlay window = $gotWindow');

  if (gotWindow) {
    debugPrint('[test-alert] showing the alert card…');
    try {
      await showRequirementOverlay(Map<String, dynamic>.from(data));
    } finally {
      await AlertGate.release();
    }
  } else {
    final why = !wantsCard
        ? 'this type never gets one (available car)'
        : !online
            ? 'partner is offline'
            : 'the overlay window was busy';
    debugPrint('[test-alert] no card — $why. The tone still plays, which is the rule.');
  }

  debugPrint('[test-alert] playing the tone…');
  // Simulates a foreground alert, so it rings the popup default like the real
  // foreground route does.
  await playRequirementRing(awaitEnd: true, kind: RingKind.popup);
  debugPrint('[test-alert] ---- done ----');
}
