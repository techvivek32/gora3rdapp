# iOS → Apple App Store Upload Guide (Gora Taxi Partner)

**App:** Gora Taxi Partner · **Bundle ID:** `com.goracabs.goraCabs` · **Version:** 1.3.4+53
**Machine status:** Xcode 26.5 ✅ · CocoaPods 1.16.2 ✅ · Flutter 3.47.5 ✅

---

> ## 🎉 STATUS: IPA બની ગઈ — 30 Nov 2026, 2:27 PM
>
> `mobile/build/ios/ipa/gora_cabs.ipa` (49 MB) · Version 1.3.4 · Build 53
> Bundle `com.goracabs.goraCabs` · Team `95TJND8485` · Deployment target iOS 15.0
>
> **IPA ની અંદર verify કરેલું:**
> `GoogleService-Info.plist` ✅ · બધી permission strings ✅ ·
> `UIBackgroundModes: location, remote-notification` ✅ ·
> `aps-environment: production` ✅ · App Store profile (0 devices) ✅ ·
> icons alpha-free ✅ · GoogleMaps statically linked ✅
>
> **બાકી:** PART 3 (App Store Connect listing) → PART 4.4 (upload) → PART 5 (TestFlight) → PART 6 (submit)

## ✅ PART 0 — Blockers (બધા FIX થઈ ગયા — 2026-11-30)

| # | સમસ્યા | શું કર્યું | File |
|---|---|---|---|
| 1 | Info.plist માં એક પણ permission string નહોતી | 4 usage descriptions + `ITSAppUsesNonExemptEncryption=false` + `UIBackgroundModes` + `LSApplicationQueriesSchemes` ઉમેર્યાં | `ios/Runner/Info.plist` |
| 2 | `GoogleService-Info.plist` Xcode project માં નહોતી | File reference + Copy Bundle Resources માં add (`xcodeproj` gem થી) | `ios/Runner.xcodeproj/project.pbxproj` |
| 3 | App icon માં alpha channel | 21/21 icons માંથી alpha strip (lossless — alpha વપરાયેલી જ નહોતી) | `ios/Runner/Assets.xcassets/AppIcon.appiconset/` |
| 4 | Google Maps iOS key નહોતી | `GMSServices.provideAPIKey()` ઉમેર્યું | `ios/Runner/AppDelegate.swift` |
| 5 | Podfile નહોતી | `flutter build ios --config-only` થી generate + pods install | `ios/Podfile`, `ios/Podfile.lock` |

### સાથે થયેલો એક જરૂરી code change

`lib/features/customer/data/trip_tracker.dart` માં iOS branch પહેલાં
`const LocationSettings(...)` હતું — એનાથી app background માં જતાં જ GPS stream
**suspend** થઈ જાત. એટલે driver ફોન ખિસ્સામાં મૂકે તો trip ~0 km પર પૂરી થાત અને
extra-kilometre charge ખોટા total પરથી bill થાત.

હવે `AppleSettings(allowBackgroundLocationUpdates: true,
showBackgroundLocationIndicator: true, pauseLocationUpdatesAutomatically: false,
activityType: ActivityType.automotiveNavigation)` છે — Android ના foreground
service નું બરાબર iOS equivalent.


### વધારાના blockers જે પછી નીકળ્યા (fix થઈ ગયા)

| સમસ્યા | શું હતું | ઉકેલ |
|---|---|---|
| **Dart compile fail** | `error_mapper.dart` નું `switch (err.type)` dio ના `transformTimeout` ને cover નહોતું કરતું (dio 5.9 માં ઉમેરાયું). Dart 3 માં exhaustive switch ફરજિયાત છે. | `transformTimeout` ને timeout group માં ઉમેર્યું |
| **Archive signing fail** | Automatic signing માં `xcodebuild archive` **Apple Development** certificate વાપરે છે, એટલે Development profile જોઈએ — અને Apple એ profile 0 devices સાથે બનાવતું જ નથી. `-allowProvisioningUpdates` થી પણ ન ચાલ્યું. | iPhone નું UDID portal પર register કર્યું |
| **Push capability** | `Runner.entitlements` નહોતી | Xcode → `+ Capability` → Push Notifications |

> ⚠️ **`mobile/pubspec.lock` gitignored છે** (`.gitignore` line 23). એટલે દરેક fresh clone સૌથી નવા packages ખેંચે છે — dio વાળો bug એ જ કારણે આવ્યો, અને **Android build પણ એ જ રીતે તૂટી શકે**. App repo માં lockfile commit કરવી જોઈએ.

### Location strategy — "Always" permission જાણીજોઈને નથી માંગી

`AndroidManifest.xml` માં લખેલું છે કે `ACCESS_BACKGROUND_LOCATION` એટલે નથી
વાપર્યું કે Play એને strictest prominent-disclosure review માં નાખે છે. iOS પર
એ જ strategy રાખી છે:

- ✅ `NSLocationWhenInUseUsageDescription` — ફક્ત "While Using the App"
- ✅ `UIBackgroundModes: location` — trip દરમિયાન background tracking ચાલુ રહે
- ❌ `NSLocationAlwaysAndWhenInUseUsageDescription` — **ઉમેર્યું નથી**

iOS માં "While Using the App" grant + `UIBackgroundModes: location` હોય તો
background updates મળે જ છે (blue status-bar pill દેખાય). એટલે Apple નું કડક
"Always" location review **ટળી જાય છે**, અને code માં `Permission.location`
(= WhenInUse) જ વપરાય છે એટલે આ consistent પણ છે.

> ⚠️ હજી પણ review notes માં background location સમજાવવું **પડશે** — PART 6 જુઓ.

### Flutter એ આપોઆપ બદલેલી 2 વસ્તુ (ધ્યાન રાખો)

1. **Minimum iOS 13.0 → 15.0.** Flutter 3.47 ને iOS 15+ જોઈએ, એટલે build વખતે
   એણે જાતે bump કર્યું. મતલબ iOS 13/14 વાળા iPhones (iPhone 6s/7) પર app નહીં ચાલે.
   આજે એ ~1-2% users છે, એટલે સામાન્ય રીતે વાંધો નહીં.
2. **Swift Package Manager integration ઉમેરાયું.** હવે મોટાભાગના plugins (Firebase
   સહિત) SPM થી આવે છે, CocoaPods થી નહીં. ફક્ત 3 plugins CocoaPods વાપરે છે
   (`device_info_plus`, `flutter_secure_storage`, `google_maps_flutter_ios`).
   એટલે `Podfile.lock` માં Firebase નહીં દેખાય — એ normal છે, ભૂલ નથી.

### 🔑 તમારે જાતે કરવાનું બાકી — Google Maps key

`AppDelegate.swift` માં અત્યારે **Android વાળી જ key** મૂકી છે
(`AIzaSyB9Btn...ckXQ`). એ iOS પર કામ કરશે **ફક્ત જો એ key unrestricted હોય**.

Google Cloud Console → Credentials માં એ key ખોલીને જુઓ:
- **Application restrictions = None** હોય → અત્યારે કામ કરશે, પણ security માટે
  અલગ iOS key બનાવવી સારી
- **Android apps** પર restricted હોય → **iOS પર map ગ્રે જ રહેશે**, નવી key બનાવવી **પડશે**:
  Create API Key → "Maps SDK for iOS" enable → iOS apps → bundle ID `com.goracabs.goraCabs`

TestFlight પર map ખૂલે છે કે નહીં એ ચેક કરીને ખબર પડી જશે.

### ✅ જે પહેલેથી સારું છે
- **Delete Account** feature છે (`profile_page.dart`) — Apple Guideline 5.1.1(v) પૂરી થાય
- **Social login નથી** (ફક્ત phone OTP) → **Sign in with Apple જરૂરી નથી** 🎉
- Android-only plugins guard કરેલા છે: `install_referrer` ✅, `flutter_overlay_window` ✅,
  `in_app_update` try/catch માં ✅ — iOS પર crash નહીં થાય, ખાલી no-op થશે
- Razorpay: taxi ride એ **physical service** છે → Apple IAP જરૂરી નથી (Guideline 3.1.3(e)) ✅

---

## PART 1 — Apple Developer Account ✅ (તમારી પાસે પહેલેથી છે)

> તમે account લઈ લીધું છે, એટલે આ part skip કરીને **PART 2** થી શરૂ કરો.
> નીચેનું ફક્ત reference માટે રાખ્યું છે.

1. **[developer.apple.com/programs](https://developer.apple.com/programs/)** → Enroll
2. **Account type પસંદ કરો:**
   - **Organization** (ભલામણ — company name થી app દેખાય): **D-U-N-S Number** જોઈએ
     ([મફત મેળવો](https://developer.apple.com/support/D-U-N-S/), 5-14 દિવસ લાગે) + legal entity
     + authority to sign
   - **Individual**: ફક્ત Apple ID + credit card, પણ app પર તમારું **personal નામ** દેખાશે
3. **Fee:** $99/year (~₹9,900)
4. Approval: Individual = 24-48 કલાક · Organization = 1-2 અઠવાડિયા (verification call આવી શકે)

> 💡 Taxi business માટે Organization જ લો — users ને "Gora Cabs" દેખાય, તમારું નામ નહીં.
> D-U-N-S માં time લાગે એટલે **આજે જ apply કરી દો**.

---

## PART 2 — Certificates, Identifier, Profile

Xcode automatic signing આ બધું સંભાળી લે છે, પણ પહેલાં **Identifier** બનાવવું પડે.

### 2.1 App ID (Identifier) બનાવો
1. [developer.apple.com/account/resources/identifiers](https://developer.apple.com/account/resources/identifiers) → **+**
2. **App IDs** → Continue → **App** → Continue
3. Description: `Gora Taxi Partner`
4. Bundle ID: **Explicit** → `com.goracabs.goraCabs`  ← **બરાબર આ જ, typo ન થાય**
5. **Capabilities** માં આ ✅ કરો:
   - **Push Notifications** (firebase_messaging માટે જરૂરી)
   - **Maps** (જો MapKit વાપરો — Google Maps માટે જરૂરી નથી)
6. Continue → Register

### 2.2 APNs Key બનાવો (Push Notifications માટે)
Firebase ને iOS પર notification મોકલવા માટે આ **જરૂરી** છે:
1. [Keys](https://developer.apple.com/account/resources/authkeys/list) → **+**
2. Name: `Gora FCM Key` → ✅ **Apple Push Notifications service (APNs)** → Continue → Register
3. **Download `.p8` file** — ⚠️ **એક જ વાર download થાય, ફરી નહીં મળે!** સાચવીને રાખો
4. **Key ID** અને **Team ID** note કરો
5. [Firebase Console](https://console.firebase.google.com) → Project Settings → **Cloud Messaging**
   → Apple apps → **APNs Authentication Key** → `.p8` upload + Key ID + Team ID નાખો

### 2.3 Xcode માં signing
```bash
open /Users/krupalivekariya/office/gora3rdapp/mobile/ios/Runner.xcworkspace
```
1. Left panel → **Runner** (ઉપરનું blue icon) → **TARGETS → Runner**
2. **Signing & Capabilities** tab
3. ✅ **Automatically manage signing**
4. **Team:** તમારી developer account select કરો
5. Bundle Identifier = `com.goracabs.goraCabs` verify કરો
6. **+ Capability** → **Push Notifications** add કરો
7. Background location જોઈએ તો: **+ Capability** → **Background Modes** →
   ✅ Location updates, ✅ Remote notifications

ઉપર error ન દેખાય એટલે signing ready છે.

---

## PART 3 — App Store Connect માં app બનાવો

1. **[appstoreconnect.apple.com](https://appstoreconnect.apple.com)** → **My Apps** → **+** → **New App**
2. ભરો:
   - **Platform:** iOS
   - **Name:** `Gora Taxi Partner` (App Store માં દેખાશે; 30 characters max; unique હોવું જોઈએ)
   - **Primary Language:** English (India)
   - **Bundle ID:** dropdown માંથી `com.goracabs.goraCabs` select કરો
   - **SKU:** `GORACABS001` (internal only, user ને નહીં દેખાય)
   - **User Access:** Full Access
3. Create

### 3.1 તૈયાર રાખવાની content
| શું | Requirement |
|---|---|
| **Screenshots** | 6.9" iPhone (1320×2868 અથવા 2868×1320) — **મિનિમમ 1, મહત્તમ 10**. 6.5"/5.5" હવે optional છે |
| **iPad screenshots** | ફક્ત જો app iPad support કરે (તમારું `UISupportedInterfaceOrientations~ipad` છે → iPad પર ચાલશે, એટલે 13" iPad screenshots જોઈશે **અથવા** iPhone-only કરી દો) |
| **App Icon** | 1024×1024, **no alpha** (Blocker 3 જુઓ) |
| **Description** | 4000 characters max |
| **Keywords** | 100 characters, comma-separated |
| **Support URL** | જરૂરી — e.g. `https://goracabs.com/support` |
| **Privacy Policy URL** | **જરૂરી** — repo માં `privacy-policy.html` છે, host કરીને live URL આપો |
| **Promotional text** | 170 chars, optional (review વગર બદલી શકાય) |

> 💡 **iPad નો સૌથી સહેલો રસ્તો:** Xcode → Runner target → **General** → Supported Destinations
> માંથી **iPad કાઢી નાખો**. પછી iPad screenshots ની જરૂર નહીં અને iPad પર review ના bugs પણ નહીં.

### 3.2 App Privacy (આ ભૂલશો નહીં — submit block થાય છે)
App Store Connect → તમારી app → **App Privacy** → Get Started.
તમારી app જે collect કરે છે એ પ્રમાણે ભરો:
- **Location** → Precise Location → App Functionality (+ linked to user)
- **Contact Info** → Name, Phone Number, Email → App Functionality
- **Identifiers** → User ID, Device ID → App Functionality / Analytics
- **Usage Data** → Product Interaction → Analytics (Firebase)
- **Diagnostics** → Crash Data, Performance Data → App Functionality (Crashlytics)
- **Financial Info** → Payment Info → ⚠️ Razorpay જો તમારા server પર card data ન રાખતા હોય તો
  "not collected" કહી શકાય — Razorpay ના docs check કરો

---

## PART 4 — Build અને Upload

### 4.1 Pre-build cleanup
```bash
cd /Users/krupalivekariya/office/gora3rdapp/mobile

flutter clean
flutter pub get
cd ios && pod install --repo-update && cd ..
```

### 4.2 Version check
`pubspec.yaml` માં:
```yaml
version: 1.3.4+53
#        ^^^^^  ^^
#        │      └── build number (CFBundleVersion) — દરેક upload માં વધારવું **જરૂરી**
#        └───────── version name (CFBundleShortVersionString)
```
⚠️ **નિયમ:** એક જ build number બે વાર upload નહીં થાય. દર વખતે `+53` → `+54` → `+55` કરો.
આ Android સાથે share થાય છે, એટલે Android પર પણ એ જ number વધશે — વાંધો નહીં.

### 4.3 Release build (IPA)
```bash
cd /Users/krupalivekariya/office/gora3rdapp/mobile
flutter build ipa --release
```
આ `build/ios/ipa/gora_cabs.ipa` બનાવે. **પહેલી વાર 10-20 મિનિટ** લાગે.

Error આવે તો:
```bash
flutter build ipa --release --verbose 2>&1 | tail -60
```

### 4.4 Upload — 2 રસ્તા

**રસ્તો A — Transporter app (સૌથી સહેલો, ભલામણ)**
1. Mac App Store માંથી **Transporter** install કરો (મફત, Apple નું)
2. ખોલો → Apple ID થી sign in
3. `build/ios/ipa/gora_cabs.ipa` **drag & drop** કરો
4. **Deliver** દબાવો → 5-15 મિનિટ

**રસ્તો B — Command line**
```bash
# App Store Connect → Users and Access → Integrations → App-Specific Password બનાવો
xcrun altool --upload-app \
  -f build/ios/ipa/gora_cabs.ipa \
  -t ios \
  -u "your-apple-id@email.com" \
  -p "xxxx-xxxx-xxxx-xxxx"
```

**રસ્તો C — Xcode થી સીધું**
```bash
flutter build ios --release          # IPA નહીં, ખાલી archive માટે
open ios/Runner.xcworkspace
```
Xcode માં: device dropdown → **Any iOS Device (arm64)** → menu **Product → Archive**
→ Organizer ખુલે → **Distribute App** → **App Store Connect** → **Upload** → Next…Upload

### 4.5 Upload પછી
- **15-60 મિનિટ** processing (email આવશે)
- App Store Connect → તમારી app → **TestFlight** tab માં build દેખાશે
- **Export Compliance** પૂછે તો: *"Does your app use encryption?"* → HTTPS ફક્ત વાપરતા હો તો
  **No** (Blocker 1 માં `ITSAppUsesNonExemptEncryption = false` add કરી દીધું હોય તો આ નહીં પૂછાય)

---

## PART 5 — TestFlight થી test કરો (skip ન કરો)

Production માં મોકલતા પહેલાં **ખાસ કરીને આ project માં** test કરવું જરૂરી છે, કારણ કે
iOS build આજ સુધી કદી run થયું નથી.

1. App Store Connect → **TestFlight** → build select કરો
2. **Internal Testing** → group બનાવો → તમારી team ના Apple ID add કરો (100 લોકો સુધી,
   **review વગર તરત**)
3. Testers ને email આવશે → iPhone પર **TestFlight** app install કરો → app install
4. **આ બધું ખાસ check કરો:**
   - [ ] App launch પર crash નથી થતી (= Firebase/GoogleService-Info fix થયું)
   - [ ] Location permission popup આવે છે અને map load થાય છે (= Blocker 1 + 4 fix થયા)
   - [ ] Phone OTP login કામ કરે છે
   - [ ] Push notification આવે છે (= APNs key fix થયો)
   - [ ] Camera/gallery થી document upload થાય છે
   - [ ] Razorpay payment flow ખુલે છે
   - [ ] Trip tracking માં live location update થાય છે
   - [ ] Delete Account કામ કરે છે (reviewer આ **ખાસ check કરશે**)

External testers (10,000 સુધી) માટે Apple નું light review જોઈએ — 1-2 દિવસ.

---

## PART 6 — Review માટે submit કરો

1. App Store Connect → તમારી app → ડાબે **"1.3.4 Prepare for Submission"**
2. **Build** section → **+** → upload કરેલો build select કરો
3. બાકીનું ભરો:
   - **App Review Information** — ⚠️ **સૌથી મહત્વનું**
     - **Sign-in required:** ✅ Yes
     - **Demo account:** કામ કરતો phone number + OTP આપો.
       OTP SMS થી આવે તો reviewer અટકી જશે → એટલે **fixed OTP વાળો test number રાખો**
       (જેમ કે `9999999999` / OTP `123456`) અને **Notes માં સમજાવો**
     - **Notes:** આ લખો —
       ```
       Gora Taxi Partner connects taxi drivers with customers who need rides.

       TEST ACCOUNT
       Phone: 9999999999
       OTP: 123456  (this test number bypasses SMS — enter OTP directly)

       HOW TO REVIEW
       1. Log in with the test number above
       2. Home screen shows nearby taxi requirements posted by customers
       3. Tap any requirement to see details and submit a bid
       4. Profile tab → Delete Account is available as required

       LOCATION USAGE
       Precise location is required to (a) show taxi requirements near the
       driver and (b) share the driver's live position with the customer
       while a trip is in progress, so the customer can track their cab.
       [Background location વાપરતા હો તો:] Background location is used only
       during an active trip so tracking continues when the screen is off.

       PAYMENTS
       Payments are for real-world transportation services (physical goods
       and services), processed via Razorpay, per Guideline 3.1.3(e).
       ```
4. **Version Release:** *Manually release this version* (ભલામણ — approve થયા પછી તમે નક્કી કરો
   ક્યારે live કરવું)
5. **Add for Review** → **Submit**

### Timeline
| Stage | સમય |
|---|---|
| Waiting for Review | 1-24 કલાક |
| In Review | 1-48 કલાક |
| **કુલ (પહેલી app)** | સામાન્ય રીતે **24-72 કલાક** |
| Rejection પછી resubmit | ઘણી વાર ઝડપી |

---

## PART 7 — તમારી app માટે ખાસ rejection risks

| Risk | કેમ | બચવાનો રસ્તો |
|---|---|---|
| 🔴 **Background location** | Apple ને જોઈએ "clear benefit to user" | Review notes માં trip tracking સમજાવો. જો જરૂર ન હોય તો `UIBackgroundModes` કાઢી નાખો |
| 🔴 **Demo account કામ ન કરે** | #1 rejection કારણ | SMS વગર ચાલતો fixed-OTP test number આપો |
| 🟡 **Permission string ખરાબ** | "needs location" જેવું generic લખ્યું હોય | કારણ સાથે લખો — "to show nearby taxi requirements" |
| 🟡 **Guideline 4.2 (Minimum Functionality)** | website ને app માં wrap કરી હોય એવું લાગે | native app છે એટલે વાંધો નહીં, પણ screenshots થી value દેખાડો |
| 🟡 **Delete Account** | Guideline 5.1.1(v) mandatory | છે ✅ — પણ એ *request* નહીં, ખરેખર delete કરવું જોઈએ. Backend `/users/account/delete-request` fully delete કરે છે એ confirm કરો |
| 🟡 **iPad પર તૂટે** | App iPad support કરે છે | iPad support કાઢી નાખો, અથવા iPad પર test કરો |
| 🟢 **Payments** | Razorpay external payment | Taxi = physical service → allowed. Notes માં લખી દો |

---

## Quick Reference — બીજી વારના uploads

પહેલી વાર setup થયા પછી દર update માં ખાલી આટલું:

```bash
cd /Users/krupalivekariya/office/gora3rdapp/mobile

# 1. pubspec.yaml માં build number વધારો: 1.3.4+53 → 1.3.5+54

# 2. Build
flutter clean && flutter pub get
cd ios && pod install && cd ..
flutter build ipa --release

# 3. Transporter માં IPA drag કરો → Deliver

# 4. App Store Connect → નવું version બનાવો → build select → Submit
```

---

## ક્રમ પ્રમાણે checklist

**થઈ ગયું:**
- [x] Apple Developer Program account
- [x] Blocker 1: Info.plist permission strings
- [x] Blocker 2: GoogleService-Info.plist Xcode project માં
- [x] Blocker 3: App icon નું alpha કાઢ્યું
- [x] Blocker 4: Google Maps key wire કરી (⚠️ restriction verify કરવાનું બાકી)
- [x] Blocker 5: Podfile + pods

**હવે આ કરો:**
- [ ] Google Maps key Android-restricted છે કે નહીં verify કરો (PART 0 જુઓ)
- [ ] App ID બનાવો (Push Notifications સાથે)
- [ ] APNs `.p8` key બનાવો → Firebase માં upload
- [ ] Xcode signing set કરો
- [ ] App Store Connect માં app બનાવો
- [ ] App Privacy ભરો
- [ ] Screenshots બનાવો (6.9" iPhone)
- [ ] Privacy policy host કરો
- [ ] Build upload કરો
- [ ] TestFlight પર test કરો
- [ ] Demo account સાથે review માટે submit કરો
