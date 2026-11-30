import Flutter
import UIKit
import GoogleMaps

@main
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    // Google Maps iOS SDK key. Without this every GoogleMap renders as a blank
    // grey tile — the SDK fails silently, it does not throw.
    //
    // ⚠️ This is currently the SAME key the Android build uses
    // (android/app/src/main/AndroidManifest.xml, com.google.android.geo.API_KEY).
    // It only works here if that key is UNRESTRICTED. If it is restricted to
    // Android apps, iOS maps stay grey — in that case create a separate key:
    //   Google Cloud Console → Credentials → Create API Key
    //   → enable "Maps SDK for iOS"
    //   → Application restrictions: iOS apps → bundle ID com.goracabs.goraCabs
    // and paste it below. Restricting per-platform is the recommended setup.
    GMSServices.provideAPIKey("AIzaSyB9BtnPefOdUXXrKMWjqdaH3Iyy_yOckXQ")

    GeneratedPluginRegistrant.register(with: self)
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}
