import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../di/injection.dart';
import '../network/api_client.dart';
import '../router/app_router.dart';
import '../utils/contact_launcher.dart';
import '../utils/action_url.dart';
import '../utils/ring_player.dart';
import '../../features/requirements/presentation/widgets/requirement_alert.dart';

// Must match the channelId the backend sets on the FCM android payload.
//
// SILENT channel: the app now plays the user's chosen NOTIFICATION ringtone
// itself (via audioplayers, so it can be any admin-uploaded tone) — so the
// system channel must NOT also play a sound, or you'd hear two. Android freezes
// a channel's sound at creation, so switching to silent needs a NEW channel id
// (v4) on both the app and the backend.
const _channelId = 'gora_cabs_notifications_v4';
const _channel = AndroidNotificationChannel(
  _channelId,
  'New Bookings',
  description: 'New ride bookings',
  importance: Importance.high,
  playSound: false,
);

// Everything that is NOT one of the loud alerts (driver assigned, trip OTP, trip
// started/ended, admin messages) uses this quieter channel — the default system
// tone, no loud gora_ring and no full-screen/ring popup.
const _updatesChannelId = 'gora_cabs_updates';
const _updatesChannel = AndroidNotificationChannel(
  _updatesChannelId,
  'Trip & Account Updates',
  description: 'Assignments, trip OTP and other updates',
  importance: Importance.high,
  playSound: true,
);

/// Push types that get the LOUD treatment: the user's ringtone, the full-screen
/// call-style channel and the popup alert card (or the floating overlay when the
/// app is in the background — see `firebaseMessagingBackgroundHandler`).
///
/// These are the "work I can win right now" events a partner is waiting for:
/// another agent's requirement, and a customer's own booking.
///
/// A newly listed AVAILABLE CAR is deliberately NOT here. It is useful to know
/// about but nobody is racing for it, and the popup kept covering whatever the
/// user was doing (it would appear over Settings, mid-form, anywhere). It gets
/// an ordinary notification instead — see `_isNewVehicle` below.
///
/// The backend sends these with the same payload keys (pickupCity, dropCity,
/// vehicleType, tripType, travelDate, travelTime, stops, notes, posterMobile),
/// which is what lets one alert card render them all.
const _loudAlertTypes = {'new_requirement', 'customer_booking_new'};

bool isLoudAlertType(String type) => _loudAlertTypes.contains(type);

/// Push types that RING.
///
/// Deliberately wider than `_loudAlertTypes`, and that difference is the whole
/// point: **a newly listed available car now plays the tone but still gets no
/// pop-up card.** Those two things were one decision before, so switching the
/// card off for available cars switched the sound off with it, and the alert
/// arrived in total silence — the backend pushes all three "new work" types on
/// `gora_cabs_notifications_v4`, which is a deliberately SILENT channel because
/// the app is supposed to play the user's own tone instead. For an available
/// car nothing ever did.
///
/// Reported four times by partners as "Available ki tone band hai". It was.
const _ringingAlertTypes = {'new_requirement', 'customer_booking_new', 'new_vehicle'};

bool isRingingAlertType(String type) => _ringingAlertTypes.contains(type);

/// Feed to open behind a tapped alert card. 'new_requirement' is absent on
/// purpose — its feed is the home screen the user is already on.
const _loudAlertFeed = {
  'customer_booking_new': '/customer-requests',
  'new_vehicle': '/vehicles',
};

/// How far the OS notification permission has got.
///
/// This matters far more on iOS than on Android. Android has TWO alert
/// permissions — notifications (the tray entry) and "display over other apps"
/// (the floating card) — and the app asks for both. iOS has only the first,
/// and it IS the whole alert: deny it and a booking arrives with no banner, no
/// sound, and no card either, because the app is never brought to the front.
/// So on iOS this is the permission the Alerts switch has to chase.
enum NotifyAuth {
  /// Notifications will be delivered (includes iOS provisional/quiet delivery).
  granted,

  /// The OS prompt has not been shown yet, so asking still works.
  notAsked,

  /// The user said no. iOS silently ignores any further request() call, so the
  /// only way forward is the Settings app.
  denied,
}

/// Reads the current notification authorization without prompting.
Future<NotifyAuth> notificationAuthStatus() async {
  try {
    final s = await FirebaseMessaging.instance.getNotificationSettings();
    switch (s.authorizationStatus) {
      case AuthorizationStatus.authorized:
      case AuthorizationStatus.provisional:
        return NotifyAuth.granted;
      case AuthorizationStatus.notDetermined:
        return NotifyAuth.notAsked;
      case AuthorizationStatus.denied:
        return NotifyAuth.denied;
    }
  } catch (_) {
    // Never let a failed query block the Alerts switch — assume the best and
    // let the real delivery path report the truth.
    return NotifyAuth.granted;
  }
}

/// Shows the OS permission prompt. Only has any effect while the status is
/// [NotifyAuth.notAsked]; once denied, iOS drops this on the floor, which is
/// why callers must fall back to opening the Settings app.
Future<bool> askNotificationPermission() async {
  try {
    final s = await FirebaseMessaging.instance.requestPermission();
    return s.authorizationStatus == AuthorizationStatus.authorized ||
        s.authorizationStatus == AuthorizationStatus.provisional;
  } catch (_) {
    return false;
  }
}

/// Handles FCM: permission, token registration, foreground heads-up
/// notifications (with Call / WhatsApp actions) and tap navigation.
class PushNotificationService {
  PushNotificationService._();
  static final PushNotificationService instance = PushNotificationService._();

  final _fln = FlutterLocalNotificationsPlugin();
  bool _ready = false;

  Future<void> init() async {
    if (_ready) return;
    _ready = true;
    try {
      await FirebaseMessaging.instance.requestPermission();

      await _fln.initialize(
        settings: const InitializationSettings(
          android: AndroidInitializationSettings('@mipmap/ic_launcher'),
          iOS: DarwinInitializationSettings(),
        ),
        onDidReceiveNotificationResponse: _onResponse,
      );

      final android = _fln.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
      await android?.createNotificationChannel(_channel);
      await android?.createNotificationChannel(_updatesChannel);
      // Android 13+ runtime notification permission.
      await android?.requestNotificationsPermission();

      // Foreground messages don't show automatically — render our own heads-up.
      FirebaseMessaging.onMessage.listen(_showLocal);

      // App opened by tapping an FCM notification (background → foreground).
      FirebaseMessaging.onMessageOpenedApp.listen((m) => _handleData(m.data, openApp: true));

      // App launched from terminated by tapping a notification.
      final initial = await FirebaseMessaging.instance.getInitialMessage();
      if (initial != null) _handleData(initial.data, openApp: true);
    } catch (e) {
      debugPrint('Push init error: $e');
    }
  }

  /// Register the device token with the backend (requires the user to be logged in).
  ///
  /// FCM rotates a token on reinstall, cleared data and sometimes a plain app
  /// update. The replaced token is sent along as `previousToken` so the server
  /// retires it in the same breath — otherwise the account keeps BOTH, FCM
  /// delivers to both while the old one is still registered, and this phone
  /// shows every booking alert twice.
  /// Whether the refresh listener is already attached, so a second call to
  /// `registerToken()` does not post the same token twice.
  bool _refreshBound = false;

  Future<void> registerToken() async {
    // Attached FIRST, and deliberately OUTSIDE the try below.
    //
    // On iOS `getToken()` does not wait for APNs — it throws
    // `[firebase_messaging/apns-token-not-set]` when Apple has not answered the
    // registration yet, which on a cold start it usually has not by the time
    // the home screen mounts. This listener used to sit *after* that call in
    // the same try block, so the throw jumped straight to the catch and the
    // listener was never attached: the device then ignored the token FCM
    // handed out a second later and registered nothing at all, for the whole
    // run of the app, with the only trace a debugPrint. That is iOS push
    // silently never working — Android was unaffected, which is why it went
    // unnoticed.
    if (!_refreshBound) {
      _refreshBound = true;
      FirebaseMessaging.instance.onTokenRefresh.listen((t) async {
        await _postToken(t, previous: _lastToken);
        _lastToken = t;
      });
    }

    try {
      // iOS only hands out an FCM token once it holds an APNs token, so wait
      // for that instead of racing it. ~5s is many times longer than the
      // handshake normally takes; if it still is not there, the listener above
      // picks the token up whenever it does arrive.
      if (!kIsWeb && defaultTargetPlatform == TargetPlatform.iOS) {
        for (var i = 0; i < 10; i++) {
          if (await FirebaseMessaging.instance.getAPNSToken() != null) break;
          await Future<void>.delayed(const Duration(milliseconds: 500));
        }
      }
      final token = await FirebaseMessaging.instance.getToken();
      if (token != null) {
        await _postToken(token);
        _lastToken = token;
      }
    } catch (e) {
      debugPrint('FCM token register error: $e');
    }
  }

  /// The token this device last registered, so a refresh can retire it.
  static const _lastTokenKey = 'fcm_last_token';
  String? _lastTokenCache;

  String? get _lastToken => _lastTokenCache;
  set _lastToken(String? v) {
    _lastTokenCache = v;
    if (v != null) {
      SharedPreferences.getInstance()
          .then((p) => p.setString(_lastTokenKey, v))
          .catchError((_) => false);
    }
  }

  Future<void> _postToken(String token, {String? previous}) async {
    try {
      // On a cold start the in-memory value is empty, so fall back to what was
      // stored last run — that is the token a refresh is actually replacing.
      var prev = previous;
      if (prev == null) {
        try {
          prev = (await SharedPreferences.getInstance()).getString(_lastTokenKey);
        } catch (_) {/* storage unavailable — register without it */}
      }
      await getIt<ApiClient>().post('/users/fcm-token', data: {
        'token': token,
        if (prev != null && prev.isNotEmpty && prev != token) 'previousToken': prev,
      });
    } catch (_) {/* a failed registration retries on the next app start */}
  }

  Future<void> _showLocal(RemoteMessage message) async {
    final n = message.notification;
    final data = message.data;

    // New work (requirement / customer booking / available car) gets the loud
    // ring + full-screen popup card. Everything else (driver assigned, trip OTP,
    // trip started/ended, admin messages) is just a quiet notification — no
    // ring, no popup.
    final type = (data['type'] ?? '').toString();
    var isLoud = isLoudAlertType(type);
    // Wider than `isLoud`: an available car rings without getting a card.
    var shouldRing = isRingingAlertType(type);

    // Always true now — booking alerts are no longer opt-in; see
    // [alertsEnabled]. Left wired so the opt-out can come back in one place.
    if (shouldRing && !(await alertsEnabled())) return;

    // OFFLINE: no ring and no pop-up, but the booking still arrives as an
    // ordinary notification.
    //
    // This used to `return` here, and that made the foreground case the odd one
    // out. The server sends a `notification` payload, so when the app is in the
    // background or closed Android puts the booking in the tray by itself — our
    // code never gets a say. Only in the FOREGROUND does this method decide, and
    // returning meant the booking vanished with no trace at all. Same state,
    // same push, two different outcomes depending on whether the app happened
    // to be open — which is what "sometimes it doesn't work" was.
    //
    // Demoting instead of returning gives one rule everywhere:
    //   offline → notification only;  online → notification + ring + pop-up.
    if (!(await isOnline())) {
      isLoud = false;
      shouldRing = false;
    }

    // The tone first, and on its own line, because it is no longer tied to the
    // card. An available car reaches here with `shouldRing` true and `isLoud`
    // false: it rings and then falls through to the ordinary notification
    // below, which is exactly what was asked for — same sound, no pop-up.
    // Foreground route: the app is open, so this is the POPUP default (taxi).
    // The background isolate in main.dart rings the notification one instead.
    if (shouldRing) playRequirementRing(kind: RingKind.popup);

    final ctx = AppRouter.rootNavigatorKey.currentContext;
    if (ctx != null && isLoud) {
      showRequirementAlert(ctx, Map<String, dynamic>.from(data));
      return;
    }

    // Past that `return`, no card is being shown — either the user is offline
    // or there is no navigator yet (startup, or between routes). So this
    // notification has to carry the alert on its own, which means it has to be
    // AUDIBLE; see the channel choice below.

    final title = n?.title ?? 'Gora Taxi BOOKING';
    final mobile = (data['posterMobile'] ?? '').toString();

    // Show the text the SERVER sent, so one booking reads the same whether the
    // app happened to be open or closed.
    //
    // This branch used to compose its own body — "From: / To: / vehicle • trip /
    // Posted by:" — while a booking that arrived with the app closed was put in
    // the tray by Android straight from the server payload (route first, then
    // "Sedan car booking on 03-12-26 | 4:00pm"). Two layouts for the same event,
    // which is why "Posted by" showed under some bookings and not others.
    //
    // What follows is now only a fallback for a push that carried no
    // notification block at all, and it keeps the same route-first shape.
    String titleCase(String s) => s
        .split(RegExp(r'[\s_]+'))
        .where((w) => w.isNotEmpty)
        .map((w) => w[0].toUpperCase() + w.substring(1).toLowerCase())
        .join(' ');
    final tail = RegExp(r',\s*India\s*$', caseSensitive: false);
    final from = (data['pickupCity'] ?? '').toString().replaceAll(tail, '').trim();
    final to = (data['dropCity'] ?? '').toString().replaceAll(tail, '').trim();
    final route = [from, to].where((e) => e.isNotEmpty).join(' \u2192 ');
    final vehicle = titleCase((data['vehicleType'] ?? '').toString());
    final fallback = [
      if (route.isNotEmpty) route,
      if (vehicle.isNotEmpty) '$vehicle car booking',
    ].join('\n');
    final serverBody = (n?.body ?? '').trim();
    final body = serverBody.isNotEmpty
        ? serverBody
        : (fallback.isNotEmpty ? fallback : 'Tap to view');

    // The audible updates channel normally: reaching here used to mean no card
    // AND no ring, so this notification had to carry the sound itself.
    //
    // That stopped being true the moment an available car started ringing
    // without a card. Leaving it audible gave that one event TWO sounds — the
    // partner's alert tone and the system tone on top of it — which is worse
    // than the silence it replaced. When we have already rung, this goes out
    // on the booking channel, which exists precisely for "the app plays the
    // tone itself".
    //
    // It must be the CHANNEL, not `playSound: false`: Android fixes a
    // channel's sound when the channel is created and ignores per-notification
    // overrides from then on.
    final ch = shouldRing ? _channel : _updatesChannel;

    await _fln.show(
      id: DateTime.now().millisecondsSinceEpoch ~/ 1000,
      title: title,
      body: body,
      notificationDetails: NotificationDetails(
        android: AndroidNotificationDetails(
          ch.id,
          ch.name,
          channelDescription: ch.description,
          importance: Importance.high,
          priority: Priority.high,
          category: AndroidNotificationCategory.message,
          playSound: !shouldRing,
          sound: null,
          styleInformation: BigTextStyleInformation(body),
          actions: mobile.isEmpty
              ? const []
              : const [
                  AndroidNotificationAction('call', 'Call', showsUserInterface: true),
                  AndroidNotificationAction('whatsapp', 'WhatsApp', showsUserInterface: true),
                ],
        ),
        iOS: const DarwinNotificationDetails(),
      ),
      payload: jsonEncode(data),
    );
  }

  void _onResponse(NotificationResponse response) {
    Map<String, dynamic> data = {};
    if (response.payload != null && response.payload!.isNotEmpty) {
      try {
        data = Map<String, dynamic>.from(jsonDecode(response.payload!) as Map);
      } catch (_) {}
    }
    final mobile = (data['posterMobile'] ?? '').toString();
    switch (response.actionId) {
      case 'call':
        if (mobile.isNotEmpty) callNumber(mobile);
        break;
      case 'whatsapp':
        if (mobile.isNotEmpty) openWhatsApp(mobile);
        break;
      default:
        _handleData(data, openApp: true);
    }
  }

  void _handleData(Map<String, dynamic> data, {bool openApp = false}) {
    if (!openApp) return;
    final ctx = AppRouter.rootNavigatorKey.currentContext;
    if (ctx == null) return;

    // A booking handed to me: open My Requirements on the Assigned tab. Checked
    // before the block below — this push carries a requirementId too, but it is
    // NOT a new-requirement alert.
    if (data['type'] == 'requirement_assigned') {
      ctx.go('/my-requirements?tab=2');
      return;
    }

    // Trip started/ended: open My Requirements on the Assigned tab.
    if (data['type'] == 'trip_started' || data['type'] == 'trip_ended') {
      ctx.go('/my-requirements?tab=2');
      return;
    }

    final type = (data['type'] ?? '').toString();

    // An available-car notification just opens the vehicles feed — no card, by
    // the same reasoning as above.
    if (type == 'new_vehicle') {
      ctx.push(_loudAlertFeed[type]!);
      return;
    }

    // New work: open the matching feed FIRST, then show the same rich popup card
    // the foreground path shows — so a tapped alert looks identical whether the
    // app was open or not, and closing the card leaves the user on the right
    // list. Requirements need no push: that feed is already the home screen.
    if (isLoudAlertType(type)) {
      final feed = _loudAlertFeed[type];
      if (feed != null) ctx.push(feed);
      showRequirementAlert(ctx, Map<String, dynamic>.from(data));
      return;
    }
    // Other customer-booking events (offer / confirmed / trip / arriving / cancel) → My Rides.
    if (type.startsWith('customer_booking') || type.startsWith('customer_trip') || type.startsWith('customer_driver')) {
      ctx.push('/customer/bookings');
      return;
    }
    // Car Pooling: a new seat booking / cancellation → driver's Pool Rides.
    if (type == 'pool_seat_booked' || type == 'pool_seat_cancelled') {
      ctx.push('/car-pool/my-rides');
      return;
    }
    // Other pool events (started / picked / completed / cancelled / updated) → passenger's bookings.
    if (type.startsWith('pool_')) {
      ctx.push('/car-pool/my-bookings');
      return;
    }

    // Admin broadcast: follow its action URL, otherwise land on the inbox.
    final actionUrl = (data['actionUrl'] ?? '').toString().trim();
    if (actionUrl.isNotEmpty) {
      openActionUrl(ctx, actionUrl);
    } else {
      ctx.push('/notifications');
    }
  }
}
