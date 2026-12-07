# Puro project test — badha flow, 7 Dec 2026

Local only. Live par kai touch nahi karyu, kai push/deploy nahi karyu.

## Result

| Shu test karyu | Kevu rite | Result |
|---|---|---|
| Backend flow suite 1 | 88 assertion | **88 / 88** |
| Backend flow suite 2 | 77 assertion | **77 / 77** |
| Admin panel (badha page) | real browser | **36 / 36** |
| Customer website | real browser | **14 / 14** |
| Driver app | emulator, release build | **3 / 3 card** |
| Expiry cron | 10-min cron ni raah joi | **pass** |
| **Total** | | **218 / 218** |

Aa "200 OK aavyu ke nahi" nathi — har check **outcome** maape chhe: paisa kya gaya, kone malya, ketla, DB ma shu lakhayu.

---

# Suite 1 — 88/88

### AUTH (11)
send-otp, khoto OTP reject, token male, `/auth/me` sahi user, **garbage token 401**, token vagar 401, guest OTP + verificationToken.

### Booking banavvi / edit (9)
cab oneway, roundtrip, local, hire-driver — chare bane. OPEN booking edit thaay ane DB ma save thaay. My-bookings ma dekhaay. **Driver customer na detail route par 403** (by design).

### Advance payment (12)
- 50% reject (khali 10 / 100)
- 10% wallet thi → wallet mathi exact ₹1,154 kapaay, `advanceStatus/Amount/Percent` sahi
- be vaar pay karo → 400, ane **kai charge nathi thatu**
- bija na booking par advance → 403
- wallet ma ochha paisa → 400 ane message ma **banne aankda** (₹100 chhe, ₹11,536 joie)
- reject thayelo advance wallet ne **adakto nathi**

### Offer + commission hold (16)
- wallet ma commission na hoy to offer **block**, message ma ₹1,030 + ₹1,236
- offer karo → exactly ₹2,266 hold
- bijo driver pan hold kare
- **customer ne driver no wallet kyare nathi dekhato**
- select karo → winner no hold settle, **loser no hold pacho**
- khoto offerId → 404, driver select na kari shake

### Trip (18)
- select na thayelo driver start na kari shake
- khoto OTP → 400, sacho OTP → ongoing
- complete pehla charges → 400
- end OTP → completed, **puro advance driver ne**, `advanceReleasedAt` set, cash ₹0
- complete pachi toll ₹400 + parking ₹100 → finalFare ₹12,036, **cash ₹500**
- charges **be vaar edit na thaay**, ane reject thaya pachi finalFare badlatu nathi
- rating ek j vaar

### All-inclusive toll rule (3)
All-inclusive fare par toll **reject** (fare ma already chhe), parking allowed, tollCharge 0 rahe.

### Cancel + refund (15)
| Case | Customer ne pacha | Driver |
|---|---|---|
| Customer cancel | ₹11,536 | commitment ₹2,266 pacha |
| Driver cancel | ₹11,536 | commission gayu (penalty) |
| Mid-trip cancel | ₹11,536 | ₹2,266 pacha |
| Cancel **fari** | ₹0 (sahi) | — |

Dar case ma: `advanceRefundedAt` set, payment row `refunded`, customer ledger ma refund row.

### Marela booking par late payment (4)
Cancelled booking par wallet advance → 400. Forged signature → 400 ane **kai paisa nahi hale**.

---

# Suite 2 — 77/77

### Driver wallet + withdrawal (13)
Balance DB sathe match, balance thi vadhare withdraw → 400, negative → 400, khoto UPI id → 400.
Sacho request → wallet debit + `pending` row. **Admin reject kare → paisa pacha wallet ma.**

### Transfer (3)
Sender debit, recipient credit, potaane transfer → 400.

### Customer wallet (4)
Balance match, ledger route, ane **driver potana customer-pot j jue** (bija no nahi).

### Late gateway advance → refund (7)
Aa navo fix chhe. Cancelled booking par Razorpay payment aave to:
- booking **prepaid nathi thati**
- paisa **customer wallet ma pacha**
- payment row `refunded` + reason
- **retry kare to firthi credit nathi thatu**

### Car pool (8)
Ride post, search ma male, 2 seat book → seats 4→2, 9 seat book → 400 ane **seat count badlato nathi**.

### Requirements B2B (7)
Post, feed, bijo vendor accept, owner assign, DB ma assigned driver, commission edit.

### Chat (7)
Grouped list, chat open, message send, thread ma dekhaay, **bahar no manas na vaanchi shake** (403).

### Invoice (5)
Link male, PDF download thaay, kharekhar `%PDF` chhe, ane **customer no mobile number PDF ma nathi**.

### Admin (16)
Dashboard, payments (advance row sahi unit + naam + gateway revenue ma nahi), refund row gateway revenue ma nahi, bookings/users/withdrawals/settings/analytics, **phone thi driver assign** → confirmed + driver snapshot.

### Notifications + pagination (6)
List, unread count, treen list ma limit respect thaay, limit vagar pan break nathi thatu.

---

# Admin panel — 36/36 (real browser)

Badha page login pachi kholi ne joya: koi crash nahi, koi 500 nahi, koi blank page nahi.

`/ads /analytics /banners /cab-categories /car-pool /cities /complaints /customer-bookings /dashboard /deletion-requests /franchise-leaderboard /franchises /home-content /invoice-design /notifications /payments /plans /pricing /profile /referrals /reports /requirements /ringtones /settings /subscriptions /support-chats /training-videos /users /vehicle-driver-requests /vehicles /verification-requests /wallets /website /website-text /withdrawals`

**Payments page browser ma:**
```
Booking Advance (100%)   ₹11536.00   Wallet   success
Booking Advance (10%)     ₹1154.00   Wallet   success
Refund                   ₹11536.00   Refund   success
Page Revenue: ₹0
```
Pehla aa ₹115.36 dekhaato hato, ane refund row "razorpay" ganai ne revenue ma add thato hato.

# Website — 14/14 (real browser)

Home, `/book/cab`, `/pool`, `/cabs`, `/support`, `/confirm`, `/taxi/rajkot`, `/cab-service/gujarat`, `/booked?id=...` — badha load thaay, booking reference dekhaay, **GTM-5TXR3KZB wired**, console error 0.

(`/about` ane `/contact` nathi — site par `/support` chhe.)

# Driver app — emulator par

Release build install karine login karyu, Booking list kholi:

| Badge | Card shu bole |
|---|---|
| Paid by Cash | `you keep · collect ₹11536 cash` |
| Advance Paid | `you keep · collect ₹10382 cash` |
| **Paid Online** | **`you keep · paid online, collect nothing`** |

---

# Aaje je bug malya ane fix karya

## 1. Prepaid booking par "collect ₹11,536 cash" (FIXED)
Green "Paid Online" badge ni nichhe j cash maangto hato. Driver already-paid customer pase thi firthi paisa leto.
**Fix:** shared `cashToCollect()` helper — `customer_request_card.dart`, `driver_customer_requests_page.dart`.
**Proof:** emulator na treen card upar.

## 2. Cancel / expire thay to customer na paisa GAYAB (FIXED) ⚠️
Advance customer mathi nikli jato, driver ne khali trip-complete pe male — etle **baaki badha** ending ma paisa kyay nahi jato. Ane app policy kahe chhe *"Free cancellation before the driver starts the trip"*.
**Fix:** `refundAdvanceToCustomer()` — customer cancel, driver cancel, expiry cron, treen jaga thi.
**Proof:** 15 assertion + cron no log.

## 3. Payment cancel thaya pachi aave to paisa atki jato (FIXED) ⚠️
QR late scan thaay ke webhook retry thaay — dead booking par `advanceStatus=paid` lagi jato. Pachi na release thaay (complete nathi), na refund thaay (cancel pehle thai gayu).
**Fix:** advance khali **live booking** par lagi shake; na lage to `settleAdvancePayment()` paisa customer wallet ma pacha aape.

## 4. Retried webhook be vaar refund karto (FIXED) ⚠️
Aa **mara pota na fix ma** thi nikalyo, test e pakdyo: refund pachi payment row `REFUNDED` thatu, pan confirm no guard `status != SUCCESS` hato — etle retry e refunded row ne pacho SUCCESS karine **firthi ₹11,536** aapi deto.
**Fix:** confirm khali `PENDING` row par j thaay.
**Proof:** "retry credited nothing extra" check.

## 5. Admin payments ma amount 100x khoto (FIXED)
`payments.amount` ma units mixed — plan=paise, advance=rupees, admin badha ne /100 kare. ₹11,536 nu **₹115.36**. Ane Razorpay advance revenue ma pan ganai jato (advance platform ni aavak j nathi).
**Fix:** `AdminService.paymentRow()` + `_realPlanPayment` ma advance exclude.
**Proof:** browser screenshot + predicate test (`BEFORE ₹16,113 → AFTER ₹15,998`).

## 6. Refund row "Wallet Top-up / razorpay" dekhaato (FIXED)
Ane "Page Revenue" card ma add thai jato. Have `source` pramane sahi label ane method.

---

# Je bug nahi nikalya (check karya)

- `driver_trip_summary_page.dart` — advance pehle thi minus thato hato ✓
- `customer_booking_detail_page.dart` — "Fully paid. Nothing more to pay to the driver." ✓
- Driver ne `GET /customer-bookings/:id` par 403 — by design ✓
- Golden-only pool, verified-only requirement, paid-only chat — **sahi business gates** chhe (test ma entitlement aapine flow test karya, pachi pacha lai lidha) ✓
- Double release, double refund, double cancel, double charges — badha guard kaam kare chhe ✓

---

# Tamara decision joie — 2 (jem chhe tem chhe)

1. **Mid-trip cancel ma driver ne ₹0** — customer ne pura paisa pacha, driver e adhi trip chalavi hoy to pan kai nahi. Policy kahe "charges may apply" pan penalty engine nathi. Me jaani-ne nathi banavyu.
2. **Razorpay advance no refund wallet ma, bank ma nahi** — codebase ma Razorpay refunds API kyay nathi. Bank refund joie to integrate karvi pade, tamari permission + live keys sathe.

---

# Local state

Badhu restore karyu: commission 0%, driver `6665554441` ₹1,140/0, driver `8547963210` ₹1,35,940/0, customer `6888888888` wallet ₹0, membership/verification fields jem hata tem.

Test bookings local DB ma rahi gaya — **delete nahi karya**, tamari permission vagar nahi karu.

# Change thayela file (badha uncommitted)

```
backend/src/database/schemas/customer-booking.schema.ts     advanceRefundedAt
backend/src/database/schemas/wallet-transaction.schema.ts   source 'booking'
backend/src/modules/admin/admin.service.ts                  paymentRow() + revenue guard + labels
backend/src/modules/customer-bookings/customer-bookings.controller.ts   wallet advance route
backend/src/modules/customer-bookings/customer-bookings.service.ts      wallet advance, refund helper,
                                                                        settleAdvancePayment, PENDING guard
mobile/.../pages/cab_confirm_page.dart                      wallet payment option
mobile/.../pages/driver_customer_requests_page.dart         cashToCollect
mobile/.../widgets/customer_request_card.dart               cashToCollect helper
```

`npx tsc --noEmit` clean · `flutter analyze` 0 error · push/deploy kai nahi karyu.
