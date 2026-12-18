import 'dart:io' show Platform;

import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:go_router/go_router.dart';
// iOS has no "display over other apps" page to send the driver to, but it does
// have a per-app Settings page — and openAppSettings() opens it on both OSes.
import 'package:permission_handler/permission_handler.dart' show openAppSettings;
import '../../../../core/di/injection.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/services/push_notification_service.dart';
import '../../../../core/localization/app_translations.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/contact_launcher.dart';
import '../../../../core/utils/location_ping.dart';
import '../../../../core/utils/app_update_check.dart';
import '../../../../core/utils/ring_player.dart';
import '../widgets/ad_popup.dart';
import '../../../../core/widgets/app_logo.dart';
import '../../../../core/widgets/marquee_text.dart';
import '../../../auth/presentation/bloc/auth_bloc.dart';
import '../../../requirements/presentation/widgets/requirement_overlay.dart';
import '../bloc/home_bloc.dart';
import '../widgets/alert_filter_sheet.dart';
import '../widgets/banner_slider_widget.dart';
import '../widgets/quick_action_grid_widget.dart';
import '../widgets/user_search_widget.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> with WidgetsBindingObserver {
  String _supportPhone = '+919587090620';
  String _supportWhatsapp = '+919587090620';

  bool _alertsOn = false;
  /// Online = available for work. Offline silences the booking popup and ring
  /// without touching what the user has chosen to be alerted about.
  /// Starts OFF and is replaced by the stored value once it is read.
  bool _online = false;
  bool _awaitingOverlayGrant = false;
  List<String> _alertVehicles = [];
  List<String> _alertTrips = [];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    context.read<HomeBloc>().add(LoadHomeDataEvent());
    _fetchSupportContacts();
    // Google Play In-App Update — auto-detects a newer published version and
    // shows the native update popup. No backend/config needed.
    checkForAppUpdate();
    // Capture the user's location once on open so their profile shows "Last Login".
    // Delayed so the location permission dialog doesn't collide with the
    // notification permission request that fires on startup (Android drops a
    // second permission request while the first is still open). Shows a Play-
    // compliant disclosure before the OS prompt.
    Future.delayed(const Duration(seconds: 3), () {
      if (mounted) pingUserLocation(context);
    });
    final auth = context.read<AuthBloc>().state;
    final user = auth is AuthAuthenticated ? auth.user as Map<String, dynamic>? : null;
    // Both switches read from the LOCAL flags - the same ones the FCM background
    // handler and the overlay isolate read. Seeding Alerts from the cached login
    // payload and mirroring it back used to overwrite the user's "off" on every
    // launch, because turning it off never updated that cached copy.
    alertsEnabled().then((v) {
      if (mounted) setState(() => _alertsOn = v);
    });
    isOnline().then((v) {
      if (mounted) setState(() => _online = v);
      // The bubble is NOT raised here. The overlay window does not survive an
      // app restart, but we are on screen right now — over our own UI it only
      // swallows taps. Leaving the app raises it again (lifecycle `paused` in
      // main.dart), which is the only moment it is any use.
    });
    // Show the admin popup ad once per app launch, after the first frame.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) maybeShowAdPopup(context, getIt<ApiClient>());
    });
    _alertVehicles = ((user?['alertVehicleTypes'] as List?) ?? []).map((e) => e.toString()).toList();
    _alertTrips = ((user?['alertTripTypes'] as List?) ?? []).map((e) => e.toString()).toList();
    PushNotificationService.instance.registerToken();
  }

  Future<void> _fetchSupportContacts() async {
    try {
      // Franchise-aware: the backend returns this user's city franchise support
      // numbers when their city has a franchise, else the global Contact Us numbers.
      // Authenticated (the server reads the user's city).
      final res = await getIt<ApiClient>().get('/settings/support-contact');
      final d = (res.data['data'] as Map<String, dynamic>?) ?? {};
      if (!mounted) return;
      setState(() {
        final phone = (d['phone'] ?? '').toString().trim();
        final whatsapp = (d['whatsapp'] ?? '').toString().trim();
        if (phone.isNotEmpty) _supportPhone = phone;
        if (whatsapp.isNotEmpty) _supportWhatsapp = whatsapp;
      });
    } catch (_) {}
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _awaitingOverlayGrant) {
      _awaitingOverlayGrant = false;
      // Re-check whichever permission we actually sent the user off to grant.
      // On iOS that is the notification permission (there is no "display over
      // other apps"), so checking the overlay one would report a permanent
      // failure and tell the driver to turn on a setting iOS does not have.
      final recheck = Platform.isIOS
          ? notificationAuthStatus().then((s) => s == NotifyAuth.granted)
          : isOverlayPermissionGranted();
      recheck.then((granted) {
        if (!mounted) return;
        final String message;
        if (granted) {
          message = Platform.isIOS
              ? 'Booking alerts enabled — new bookings will ring and show a card.'
              : 'On-screen alerts enabled — bookings will pop over other apps.';
        } else {
          message = Platform.isIOS
              ? 'Notifications are still off. Turn on "Allow Notifications" for Gora Taxi to get booking alerts.'
              : 'Permission not granted yet. Turn on "Display over other apps" to see pop-ups.';
        }
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(message),
            backgroundColor: granted ? Colors.green : Colors.redAccent,
          ),
        );
      });
    }
  }

  Future<void> _toggleOnline(bool value) async {
    setState(() => _online = value);
    await setOnline(value); // every isolate reads this, so it takes effect at once
    // Float the Gora logo over OTHER apps while online, so a partner can jump
    // back in from anywhere; it goes away the moment they go offline.
    //
    // Going online does not raise it here: we are the app on screen right now,
    // and over our own UI it is just a tap-swallowing circle. It appears when
    // the app goes to the background — see didChangeAppLifecycleState. The
    // snackbar below is what confirms the switch took effect.
    if (!value) await hideOnlineBubble();
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(value
            ? "You're Online — booking alerts will pop up.".tr
            : "You're Offline — no booking pop-ups until you go back online.".tr),
        backgroundColor: value ? AppColors.success : AppColors.textSecondary,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  Future<void> _toggleAlerts(bool value) async {
    if (!value) {
      setState(() => _alertsOn = false);
      await setAlertsEnabled(false); // silence rings immediately (all isolates)
      // Keep the cached login payload in step - a stale 'true' in there is what
      // used to turn alerts back on by itself.
      final auth = context.read<AuthBloc>().state;
      if (auth is AuthAuthenticated && auth.user is Map) {
        (auth.user as Map<String, dynamic>)['notificationsEnabled'] = false;
      }
      try {
        await getIt<ApiClient>().put('/users/notifications', data: {'enabled': false});
      } catch (_) {
        if (mounted) setState(() => _alertsOn = true);
        await setAlertsEnabled(true);
      }
      return;
    }

    final filters = await showAlertFilterSheet(context, initialVehicles: _alertVehicles, initialTrips: _alertTrips);
    if (filters == null) return;

    final savedVehicles = filters['vehicles'] ?? [];
    final savedTrips = filters['trips'] ?? [];
    setState(() {
      _alertsOn = true;
      _alertVehicles = savedVehicles;
      _alertTrips = savedTrips;
    });
    await setAlertsEnabled(true); // let the ring/overlay fire from every isolate
    try {
      await getIt<ApiClient>().put('/users/notifications', data: {
        'enabled': true,
        'vehicleTypes': savedVehicles,
        'tripTypes': savedTrips,
      });
      if (!mounted) return;
      final auth = context.read<AuthBloc>().state;
      if (auth is AuthAuthenticated && auth.user is Map) {
        final u = auth.user as Map<String, dynamic>;
        u['notificationsEnabled'] = true;
        u['alertVehicleTypes'] = savedVehicles;
        u['alertTripTypes'] = savedTrips;
      }
    } catch (_) {
      if (mounted) setState(() => _alertsOn = false);
      return;
    }
    await _ensureAlertPermissions();
  }

  /// iOS-only: make sure the OS will actually deliver booking notifications.
  ///
  /// Two distinct states, two different remedies — conflating them is why a
  /// "grant permission" button can look broken. While the prompt has never
  /// been shown, `requestPermission()` puts it up and one tap is enough. Once
  /// the driver has said no, iOS ignores every later `requestPermission()`
  /// call and returns the denial straight away, so the only remaining route is
  /// the Settings app.
  Future<void> _ensureIosNotificationPermission() async {
    final status = await notificationAuthStatus();
    if (status == NotifyAuth.granted) return;

    if (status == NotifyAuth.notAsked) {
      if (await askNotificationPermission()) return;
      // Declined on the prompt itself — fall through and offer Settings.
    }

    if (!mounted) return;
    final go = await showDialog<bool>(
      context: context,
      useRootNavigator: true,
      builder: (dialogCtx) => AlertDialog(
        title: const Text('Allow booking notifications'),
        content: const Text(
          'Notifications are turned off for Gora Taxi, so new ride bookings cannot '
          'reach you — no alert, no sound and no booking card.\n\n'
          'Open Settings and turn on "Allow Notifications" to start receiving bookings.',
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialogCtx, false), child: const Text('Not now')),
          ElevatedButton(onPressed: () => Navigator.pop(dialogCtx, true), child: const Text('Open settings')),
        ],
      ),
    );
    if (go == true) {
      _awaitingOverlayGrant = true; // re-checked on resume, per platform
      await openAppSettings();
    }
  }

  /// Chase whatever permission the Alerts switch still needs — which is a
  /// different permission on each platform.
  ///
  /// Android needs "Display over other apps" so the booking card can be drawn
  /// on top of whatever the driver is doing. **iOS has no such permission and
  /// never will** — Apple does not let one app draw over another, which is why
  /// `isOverlayPermissionGranted()` hard-codes `false` and
  /// `requestOverlayPermission()` is a no-op there. The old code asked for it
  /// anyway: on iOS the check returned false, the dialog came up, and "Open
  /// settings" called a function that returned immediately. That is the
  /// "setting does not redirect on iOS" bug — the button was wired to nothing.
  ///
  /// On iOS the permission that actually gates booking alerts is the
  /// notification one, so ask for that instead. Unlike the overlay permission
  /// it can be granted with a single tap on the OS prompt, and when it has
  /// already been denied, `openAppSettings()` DOES work on iOS — so the button
  /// finally goes somewhere.
  Future<void> _ensureAlertPermissions() async {
    try {
      if (Platform.isIOS) {
        await _ensureIosNotificationPermission();
        return;
      }
      if (await isOverlayPermissionGranted()) return;
      if (!mounted) return;
      final go = await showDialog<bool>(
        context: context,
        useRootNavigator: true,
        builder: (dialogCtx) => AlertDialog(
          title: const Text('Show alerts over other apps'),
          content: const Text(
            'To pop new ride bookings on your screen even while you are using other '
            'apps or on the home screen, Gora Cabs needs the "Display over other apps" '
            'permission.',
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(dialogCtx, false), child: const Text('Not now')),
            ElevatedButton(onPressed: () => Navigator.pop(dialogCtx, true), child: const Text('Open settings')),
          ],
        ),
      );
      if (go == true) {
        _awaitingOverlayGrant = true;
        await requestOverlayPermission();
      }
    } catch (_) {}
  }

  Widget _buildBrandTitle() {
    final goraStyle = TextStyle(fontSize: 16.sp, fontWeight: FontWeight.w700, color: AppColors.textPrimary, height: 1.0);
    final partnerStyle = TextStyle(fontSize: 16.sp, fontWeight: FontWeight.w600, color: AppColors.textPrimary, height: 1.0);
    final gw = _textWidth('Gora Taxi', goraStyle);
    final pw = _textWidth('Partner', partnerStyle);
    final sx = pw > 0 ? gw / pw : 1.0;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text('Gora Taxi', style: goraStyle),
        Transform.scale(
          scaleX: sx,
          alignment: Alignment.centerLeft,
          child: Text('Partner', style: partnerStyle),
        ),
      ],
    );
  }

  double _textWidth(String text, TextStyle style) {
    final tp = TextPainter(
      text: TextSpan(text: text, style: style),
      textDirection: TextDirection.ltr,
      maxLines: 1,
    )..layout();
    return tp.width;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: CustomScrollView(
        physics: const NeverScrollableScrollPhysics(),
        slivers: [
          SliverAppBar(
            expandedHeight: 0,
            floating: true,
            snap: true,
            backgroundColor: Colors.white,
            elevation: 0,
            title: Row(
              children: [
                AppLogo(size: 34.w, radius: 8.r),
                SizedBox(width: 10.w),
                _buildBrandTitle(),
              ],
            ),
            titleSpacing: 12,
            actions: [
              Text(
                (_online ? 'Online' : 'Offline').tr,
                style: TextStyle(
                  fontSize: 11.sp,
                  fontWeight: FontWeight.w600,
                  color: _online ? AppColors.success : AppColors.textSecondary,
                ),
              ),
              SizedBox(width: 2.w),
              SizedBox(
                width: 38.w,
                height: 26.h,
                child: FittedBox(
                  fit: BoxFit.contain,
                  child: Switch(
                    value: _online,
                    activeColor: Colors.white,
                    activeTrackColor: AppColors.success,
                    onChanged: _toggleOnline,
                    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                ),
              ),
              SizedBox(width: 8.w),
              Text('Alerts'.tr, style: TextStyle(fontSize: 11.sp, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
              SizedBox(width: 2.w),
              SizedBox(
                width: 38.w,
                height: 26.h,
                child: FittedBox(
                  fit: BoxFit.contain,
                  child: Switch(
                    value: _alertsOn,
                    activeColor: Colors.white,
                    activeTrackColor: AppColors.primary,
                    onChanged: _toggleAlerts,
                    materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                ),
              ),
              SizedBox(width: 6.w),
              PopupMenuButton<String>(
                tooltip: 'Help',
                icon: Icon(Icons.headset_mic, color: AppColors.primary, size: 22.sp),
                position: PopupMenuPosition.under,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12.r)),
                onSelected: (value) {
                  if (value == 'whatsapp') {
                    openWhatsApp(_supportWhatsapp, message: 'Hello, I need help with Gora Taxi Partner');
                  } else if (value == 'help') {
                    callNumber(_supportPhone);
                  } else if (value == 'chat') {
                    context.push('/support-chat');
                  }
                },
                itemBuilder: (context) => [
                  PopupMenuItem(
                    value: 'whatsapp',
                    child: Row(
                      children: [
                        const FaIcon(FontAwesomeIcons.whatsapp, color: Color(0xFF25D366), size: 18),
                        SizedBox(width: 10.w),
                        Text('WhatsApp', style: TextStyle(fontFamily: 'Poppins', fontSize: 14.sp)),
                      ],
                    ),
                  ),
                  PopupMenuItem(
                    value: 'chat',
                    child: Row(
                      children: [
                        Icon(Icons.chat_bubble_outline, color: AppColors.primary, size: 18.sp),
                        SizedBox(width: 10.w),
                        Text('Chat', style: TextStyle(fontFamily: 'Poppins', fontSize: 14.sp)),
                      ],
                    ),
                  ),
                  PopupMenuItem(
                    value: 'help',
                    child: Row(
                      children: [
                        Icon(Icons.call, color: AppColors.primary, size: 18.sp),
                        SizedBox(width: 10.w),
                        Text('Help', style: TextStyle(fontFamily: 'Poppins', fontSize: 14.sp)),
                      ],
                    ),
                  ),
                ],
              ),
              SizedBox(width: 8.w),
            ],
          ),

          SliverToBoxAdapter(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                BlocBuilder<HomeBloc, HomeState>(
                  builder: (context, state) => BannerSliderWidget(
                    banners: state is HomeLoaded ? state.banners : [],
                  ),
                ),

                // Fixed-height row so the marquee's footprint is deterministic — the
                // Row inside MarqueeText centres the text, so the tall Devanagari line
                // box can't leave a big empty gap below the text (the bug on phones).
                Padding(
                  padding: EdgeInsets.symmetric(vertical: 4.h),
                  child: SizedBox(
                    height: 26.h,
                    child: MarqueeText(
                      text:
                          'सावधान: बिना रेफरेंस किसी भी अनजान व्यक्ति को एडवांस पेमेंट न करें।   Caution: Do not make advance payments to any unknown person without a trusted reference.',
                      style: TextStyle(fontSize: 16.sp, fontWeight: FontWeight.w700, color: AppColors.error),
                    ),
                  ),
                ),

                Padding(
                  padding: EdgeInsets.symmetric(vertical: 6.h),
                  child: const UserSearchWidget(),
                ),

                Padding(
                  padding: EdgeInsets.only(top: 4.h),
                  child: SizedBox(
                    height: 26.h,
                    child: MarqueeText(
                      text:
                          'बुकिंग लेने या देने से पहले अकाउंट अवश्य वेरिफाई कर लें।   Please verify account before accepting or posting a booking.',
                      style: TextStyle(fontSize: 16.sp, fontWeight: FontWeight.w700, color: AppColors.error),
                    ),
                  ),
                ),

                const QuickActionGridWidget(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
