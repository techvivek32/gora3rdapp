package com.taxi.call_taxi_partner

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ApplicationInfo
import android.net.Uri
import android.os.Build
import android.provider.Settings
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.embedding.engine.FlutterEngineCache
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channelName = "gora/overlay"

    // Must match flutter_overlay_window's OverlayConstants.CACHED_TAG.
    private val overlayEngineCacheTag = "myCachedEngine"
    private val overlayActionChannel = "gora/overlay_actions"
    private var overlayActionRegistered = false

    // ---- Test-only: make a booking alert happen without a real push --------
    //
    // The alert path cannot be exercised on a device whose backend has no
    // Firebase service account, which is every local setup — so the pop-up and
    // the ring could only ever be reasoned about, not watched. This receiver
    // lets a terminal stand in for Firebase:
    //
    //   adb shell am broadcast -a com.taxi.call_taxi_partner.TEST_ALERT     //     --es pickupCity Jodhpur --es dropCity Jaipur
    //
    // It is registered ONLY in a debug build, at runtime rather than in the
    // manifest, so a release build has no such receiver to find. The Dart side
    // refuses the call in release mode as well — two locks on the same door.
    private val testAlertAction = "com.taxi.call_taxi_partner.TEST_ALERT"
    private val testAlertChannelName = "gora/test_alert"
    private var testAlertChannel: MethodChannel? = null
    private var testAlertReceiver: BroadcastReceiver? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "canDrawOverlays" -> result.success(canDrawOverlays())
                    "openOverlaySettings" -> {
                        openOverlaySettings()
                        result.success(null)
                    }
                    // The online bubble is a native window of its own now, so it
                    // no longer competes with the booking card for the single
                    // window flutter_overlay_window allows. See BubbleOverlay.
                    "showBubble" -> {
                        BubbleOverlay.show(applicationContext)
                        result.success(BubbleOverlay.isShown())
                    }
                    "hideBubble" -> {
                        BubbleOverlay.hide(applicationContext)
                        result.success(true)
                    }
                    "isBubbleShown" -> result.success(BubbleOverlay.isShown())
                    else -> result.notImplemented()
                }
            }
        if (isDebuggableBuild()) {
            testAlertChannel = MethodChannel(flutterEngine.dartExecutor.binaryMessenger, testAlertChannelName)
            registerTestAlertReceiver()
        }
    }

    /**
     * True only for a build signed with the debug key / flagged debuggable.
     *
     * Read from the running app's own flags rather than `BuildConfig.DEBUG`,
     * which AGP 8 no longer generates unless `buildConfig` is switched on — and
     * turning that on for one boolean is a build-wide change for a test hook.
     * This asks the same question of the installed package and needs nothing.
     */
    private fun isDebuggableBuild(): Boolean =
        (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0

    /** Debug builds only — see [testAlertAction]. */
    private fun registerTestAlertReceiver() {
        if (testAlertReceiver != null) return
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                // Pass every string extra straight through, so the command line
                // can override any field of the simulated payload.
                val args = HashMap<String, String>()
                intent?.extras?.keySet()?.forEach { key ->
                    val v = intent.extras?.get(key)
                    if (v is String) args[key] = v
                }
                runOnUiThread { testAlertChannel?.invokeMethod("fire", args) }
            }
        }
        val filter = IntentFilter(testAlertAction)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // Sent by `adb shell am broadcast`, i.e. from outside the app.
            registerReceiver(receiver, filter, Context.RECEIVER_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(receiver, filter)
        }
        testAlertReceiver = receiver
    }

    override fun onDestroy() {
        testAlertReceiver?.let {
            try {
                unregisterReceiver(it)
            } catch (_: Exception) {
                // Already gone; nothing to undo.
            }
        }
        testAlertReceiver = null
        super.onDestroy()
    }

    override fun onResume() {
        super.onResume()
        // The overlay runs in a separate Flutter engine with no plugins and no
        // Activity, so url_launcher can't work there. Register a native channel on
        // that engine so the overlay's Call/WhatsApp buttons can launch intents.
        registerOverlayActionChannel()
    }

    private fun registerOverlayActionChannel() {
        if (overlayActionRegistered) return
        val overlayEngine = FlutterEngineCache.getInstance().get(overlayEngineCacheTag) ?: return
        MethodChannel(overlayEngine.dartExecutor.binaryMessenger, overlayActionChannel)
            .setMethodCallHandler { call, result ->
                val number = (call.argument<String>("number") ?: "").filter { it.isDigit() || it == '+' }
                when (call.method) {
                    "call" -> {
                        launchIntent(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$number")))
                        result.success(true)
                    }
                    "whatsapp" -> {
                        // Pre-fill the chat with the requirement details, matching the
                        // in-app card/alert. `?text=` must be URL-encoded.
                        val message = call.argument<String>("message") ?: ""
                        val url = if (message.isNotEmpty())
                            "https://wa.me/$number?text=${Uri.encode(message)}"
                        else
                            "https://wa.me/$number"
                        launchIntent(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                        result.success(true)
                    }
                    "openApp" -> {
                        // Tapping the floating bubble brings the app forward. Use
                        // the launcher intent (not a fresh MainActivity) so an
                        // already-running task is resumed rather than stacked.
                        val launch = packageManager.getLaunchIntentForPackage(packageName)
                        if (launch != null) {
                            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                            launchIntent(launch)
                        }
                        result.success(true)
                    }
                    else -> result.notImplemented()
                }
            }
        overlayActionRegistered = true
    }

    /**
     * Start an activity from a non-Activity context. Uses the application context +
     * NEW_TASK because the app is in the background when the overlay is tapped; the
     * SYSTEM_ALERT_WINDOW permission exempts us from background-activity-start limits.
     */
    private fun launchIntent(intent: Intent) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            applicationContext.startActivity(intent)
        } catch (_: Exception) {
            // No handler (e.g. WhatsApp not installed) — ignore.
        }
    }

    private fun canDrawOverlays(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(this)
        } else {
            true
        }
    }

    /**
     * Opens the "Display over other apps" permission screen. Different OEMs (MIUI /
     * HyperOS in particular) bury this behind their own permission editor and the
     * standard AOSP intent can open a blank/black page, so we try a chain of
     * intents and stop at the first one that resolves.
     */
    private fun openOverlaySettings() {
        // Order of preference:
        // 1) The app-specific "Display over other apps" toggle (verified to render
        //    correctly, including on MIUI/HyperOS).
        // 2) The full overlay-permission list.
        // 3) The app-details page as a guaranteed fallback.
        val intents = listOf(
            Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")),
            Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION),
            Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")),
        )

        // Try each in order; startActivity throws ActivityNotFoundException when an
        // intent can't be handled (more reliable than resolveActivity, which is
        // filtered by package visibility on Android 11+), so we just catch & retry.
        for (intent in intents) {
            try {
                startActivity(intent)
                return
            } catch (_: Exception) {
                // Try the next fallback.
            }
        }
    }
}
