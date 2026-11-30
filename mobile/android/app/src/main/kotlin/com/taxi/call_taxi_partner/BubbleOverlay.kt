package com.taxi.call_taxi_partner

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.util.Log
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.ImageView
import kotlin.math.abs

/**
 * The floating "you are online" logo, as a window of its own.
 *
 * It used to be drawn by the Flutter overlay engine, which is also what draws
 * the booking card — and `flutter_overlay_window` allows exactly one window at
 * a time. So the two shared it and decided which to be from a payload flag,
 * which meant they could be told the wrong thing: a bubble payload arriving
 * while the card's window was open rendered a 58dp icon into a window sized at
 * 60% of the screen, and the logo filled the display. They also could not both
 * be on screen, so taking a booking made the online indicator vanish.
 *
 * This is plain Android: a small view added straight to the WindowManager. It
 * has its own window, its own size and no payload, so the card can come and go
 * underneath it without the two ever being confused for one another.
 *
 * Driven from Dart over the `gora/overlay` channel (`showBubble` / `hideBubble`).
 */
object BubbleOverlay {

    private const val TAG = "BubbleOverlay"

    /** Matches `_kBubbleDiameter` on the Dart side. */
    private const val DIAMETER_DP = 58f

    /** Finger travel, in dp, past which a touch is a drag and not a tap. */
    private const val TAP_SLOP_DP = 8f

    private var view: View? = null
    private var params: WindowManager.LayoutParams? = null

    fun isShown(): Boolean = view != null

    @SuppressLint("ClickableViewAccessibility")
    fun show(context: Context) {
        val app = context.applicationContext
        if (view != null) {
            Log.d(TAG, "show: already up")
            return
        }
        if (!canDraw(app)) {
            Log.w(TAG, "show: no overlay permission")
            return
        }

        val wm = app.getSystemService(Context.WINDOW_SERVICE) as? WindowManager ?: run {
            Log.w(TAG, "show: no WindowManager")
            return
        }
        val size = dp(app, DIAMETER_DP)

        // White circle, brand ring, logo inside — the same thing the Flutter
        // bubble drew, minus the shadow. A shadow would need slack around the
        // circle, and every pixel of this window eats a tap: slack the user
        // cannot see is a dead zone over whatever app is underneath.
        val container = FrameLayout(app).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.WHITE)
                setStroke(dp(app, 2f), Color.parseColor("#FF6D00"))
            }
            clipToOutline = true
        }

        val logo = ImageView(app).apply {
            scaleType = ImageView.ScaleType.FIT_CENTER
            val pad = dp(app, 6f)
            setPadding(pad, pad, pad, pad)
            // The logo lives in the Flutter bundle, which is an ordinary asset
            // directory as far as Android is concerned.
            try {
                app.assets.open("flutter_assets/assets/images/gora_logo_white.png").use {
                    setImageBitmap(BitmapFactory.decodeStream(it))
                }
            } catch (_: Exception) {
                // Nothing to draw is better than a crash; the ring still shows
                // that the partner is online.
            }
        }
        container.addView(logo, FrameLayout.LayoutParams(size, size))

        val lp = WindowManager.LayoutParams(
            size,
            size,
            overlayType(),
            // Not focusable: the bubble must never take the keyboard or the
            // back button away from the app underneath it.
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            android.graphics.PixelFormat.TRANSLUCENT,
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            // Parked on the right edge, low down — deliberately BELOW the
            // booking card, which is centred and full width and would
            // otherwise cover it. The two are separate windows now, so the
            // only thing keeping both readable is where this one starts; the
            // partner can drag it anywhere and it snaps back to a side.
            val metrics = app.resources.displayMetrics
            x = metrics.widthPixels - size - dp(app, 8f)
            y = (metrics.heightPixels * 0.72f).toInt()
        }

        val slop = dp(app, TAP_SLOP_DP)
        container.setOnTouchListener(object : View.OnTouchListener {
            private var downX = 0
            private var downY = 0
            private var touchX = 0f
            private var touchY = 0f
            private var dragging = false

            override fun onTouch(v: View, event: MotionEvent): Boolean {
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        downX = lp.x
                        downY = lp.y
                        touchX = event.rawX
                        touchY = event.rawY
                        dragging = false
                        return true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        val dx = (event.rawX - touchX).toInt()
                        val dy = (event.rawY - touchY).toInt()
                        if (!dragging && (abs(dx) > slop || abs(dy) > slop)) dragging = true
                        if (dragging) {
                            lp.x = downX + dx
                            lp.y = downY + dy
                            try {
                                wm.updateViewLayout(v, lp)
                            } catch (_: Exception) {
                            }
                        }
                        return true
                    }
                    MotionEvent.ACTION_UP -> {
                        if (!dragging) openApp(app) else snapToEdge(app, wm, v, lp, size)
                        return true
                    }
                }
                return false
            }
        })

        try {
            wm.addView(container, lp)
            view = container
            params = lp
            Log.d(TAG, "show: bubble added at ${lp.x},${lp.y} size $size")
        } catch (e: Exception) {
            Log.e(TAG, "show: addView failed", e)
            view = null
            params = null
        }
    }

    fun hide(context: Context) {
        val v = view ?: return
        view = null
        params = null
        try {
            val wm = context.applicationContext
                .getSystemService(Context.WINDOW_SERVICE) as? WindowManager
            wm?.removeView(v)
        } catch (_: Exception) {
            // Already gone.
        }
    }

    /** Chat-head behaviour: let go and it returns to the nearer side. */
    private fun snapToEdge(
        context: Context,
        wm: WindowManager,
        v: View,
        lp: WindowManager.LayoutParams,
        size: Int,
    ) {
        val metrics = context.resources.displayMetrics
        val margin = dp(context, 8f)
        lp.x = if (lp.x + size / 2 < metrics.widthPixels / 2) margin
        else metrics.widthPixels - size - margin
        lp.y = lp.y.coerceIn(0, metrics.heightPixels - size)
        try {
            wm.updateViewLayout(v, lp)
        } catch (_: Exception) {
        }
    }

    /**
     * Bring the app forward. The same thing the Flutter bubble did through the
     * overlay action channel, done directly now that there is no Flutter engine
     * behind this view.
     */
    private fun openApp(context: Context) {
        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        try {
            context.startActivity(launch)
        } catch (_: Exception) {
        }
    }

    private fun overlayType(): Int =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        else
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE

    private fun canDraw(context: Context): Boolean =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Settings.canDrawOverlays(context) else true

    private fun dp(context: Context, value: Float): Int = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP, value, context.resources.displayMetrics,
    ).toInt()
}
