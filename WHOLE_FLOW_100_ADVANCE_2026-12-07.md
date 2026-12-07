# 100% advance — puro flow, ketla paisa, kya jaay

Local end-to-end test, 7 Dec 2026. Backend `localhost:7001`, local Mongo, live par kai touch nahi karyu.

**Test fare (badha test ma ej):**

| | |
|---|---|
| Base fare | ₹10,000 |
| Driver allowance | ₹300 |
| GST (12%) | ₹1,236 |
| **Customer bill** | **₹11,536** |
| Commission | 10% (local 0% hatu, test maate 10%, pachhi restore) |

---

# 1. Driver ne ketla male — short answer

```
customer e apyu  (100% advance)        ₹11,536
(-) commission 10% of (10,000 + 300)   ₹1,030
(-) GST                                ₹1,236
---------------------------------------------
DRIVER NE MALE                         ₹9,270
```

- **Kya male:** driver no **main wallet** (`walletBalance`) — jyathi withdrawal thaay
- **Kyare male:** **trip complete** thay tyare (end OTP verify) — assign pe nahi
- **Cash:** 100% case ma driver ne customer pase thi **kai cash levani nahi**

---

# 2. Paisa ni puri safar (actual test, `CB7296877410`)

| Step | Customer wallet | Driver wallet | Hold |
|---|---|---|---|
| 0. Shuruaat | ₹60,000 | ₹5,000 | ₹0 |
| 1. Customer 100% wallet thi paid | **₹48,464** | ₹5,000 | ₹0 |
| 2. Driver ne offer mokali | ₹48,464 | **₹2,734** | **₹2,266** |
| 3. Driver select thayo | ₹48,464 | ₹2,734 | **₹0** |
| 4. Trip complete (end OTP) | ₹48,464 | **₹14,270** | ₹0 |

**Driver: ₹5,000 → ₹14,270 = net +₹9,270**

### Step-by-step samjo

**Step 1 — customer pay kare**
`POST /customer-bookings/:id/advance/wallet {percent:100}`
₹11,536 customer wallet mathi kapaay. Payment row bane: `method=wallet, status=success, purpose=booking_advance`. Booking par `advanceStatus=paid, advanceAmount=11536, advancePercent=100`.

**Step 2 — driver offer mokale (commission HOLD)**
Driver na wallet mathi `commission + GST` = **₹2,266** hold thaay. Wallet ₹5,000 → ₹2,734, held ₹2,266.
Driver pase pura ₹2,266 na hoy to offer **block** thaay:
> "You need ₹2,266 in your wallet to accept this booking (₹1,030 commission + ₹1,236 GST). Please recharge and try again."

**Step 3 — driver select thaay (commission SETTLE)**
Hold settle thaay — platform ₹2,266 rakhi le. Je driver select na thaay ena hold **release** thai jaay (paisa pacha).

**Step 4 — trip complete (advance RELEASE)**
`customer-bookings.service.ts` ma advance release: **puro ₹11,536** driver na main wallet ma credit. Advance mathi kai pan katato nahi — commission pehle j alag lai lidhu hatu. `advanceReleasedAt` flag thi **ek j vaar** chale.

---

# 3. Driver ne kya-kya dekhaay (badhu test karyu)

| Kya | Shu dekhaay |
|---|---|
| **Wallet screen** (`GET /wallet`) | balance **₹14,270**, held ₹0 |
| **Wallet ledger** | `credit ₹11,536 — Advance released for completed booking CB7296877410`<br>`debit ₹2,266 — Booking commission settled`<br>`debit ₹2,266 — Booking commitment hold` |
| **Booking card** | bill ₹11,536 · earning **₹9,270** · badge **"Paid Online"** · caption **"you keep · paid online, collect nothing"** |
| **Trip summary** | "Amount collected (cash)" = **₹0** |
| **Push** | 💰 Advance credited — ₹11536 advance for booking CB7296877410 has been added to your wallet.<br>🎉 You got the booking! — Customer selected you for CB7296877410. |

### Withdrawal — paisa bahar kadhi sake?
`POST /wallet/withdraw ₹9,270 (UPI)` → **201 OK**
> "Withdrawal request submitted. It will be processed after review."

Wallet ₹14,270 → ₹5,000 (₹9,270 kapaay gaya), withdrawal row `status=pending`. Admin approve kare pachi payout thaay. Etle **ha, paisa withdrawable chhe**.

---

# 4. Toll / parking — 100% prepaid hoy to?

Test `CB7312512529`: driver e trip complete pachi toll ₹400 + parking ₹100 add karyu.

```
bill pehle            ₹11,536   (prepaid)
+ toll                   ₹400
+ parking                ₹100
---------------------------------
finalFare             ₹12,036
cash still to collect    ₹500   <- driver aa ₹500 cash le
```

Card e barabar **₹500** batavyu. Advance no ₹11,536 wallet ma credit thai gayo. Barabar chale chhe.

**Note:** toll/parking **trip complete pachi** j add thaay (`Add charges after the trip is completed`), ane **ek j vaar** — pachi edit nathi thai shakto.

---

# 5. 10% vs 100% — farak

| | 100% | 10% |
|---|---|---|
| Customer e apyu | ₹11,536 | ₹1,154 |
| Wallet ma credit (trip complete pe) | ₹11,536 | ₹1,154 |
| Driver e cash levano | ₹0 | ₹10,382 |
| Commission + GST (offer pe hold) | ₹2,266 | ₹2,266 |
| **Driver no total** | **₹9,270** | **₹9,270** |

Driver ne banne ma **ej** paisa male — khali rasto alag.

---

# 6. Admin ne shu dekhaay

| Kya | Shu |
|---|---|
| Payments list | row: **"Booking Advance (100%)"** · ₹11,536 · method `wallet` · status `success` |
| Cancel thay to | ej row `status=refunded`, sathe refund row **"Refund" ₹11,536** |
| Dashboard revenue | advance **nahi ganay** — platform ni aavak khali commission chhe |
| Commission | `walletTransactions` ma `source=settle` — local DB ma all-time ₹7,49,240 / 285 bookings |

---

# BUGS — test ma malya ane fix karya

## Bug 1 — "collect ₹11,536 cash" prepaid booking par (FIXED)

Customer 100% online pay kari de pachi pan driver na card par lakhelu aavtu hatu
`you keep · collect ₹11,536 cash` — ane ej card par green badge **"Paid Online"**.
Driver e line vanchi ne already-paid customer pase thi **firthi pura paisa** maangi leto.

**Fix:** navo shared helper `cashToCollect(b)` = `bill − paid advance`
- `mobile/.../widgets/customer_request_card.dart`
- `mobile/.../pages/driver_customer_requests_page.dart`

**Verify (live API data par):**

| Advance | Badge | Card have shu bole |
|---|---|---|
| 100% / ₹11,536 | Paid Online | `you keep · paid online, collect nothing` |
| 10% / ₹80 of ₹845 | Advance Paid | `you keep · collect ₹765 cash` |
| kai nahi | Paid by Cash | `you keep · collect ₹20,496 cash` |
| 100% + toll ₹500 | Paid Online | `you keep · collect ₹500 cash` |

## Bug 2 — cancel/expire thay to customer na paisa GAYAB (FIXED) ⚠️

Aa sauthi moto hato. Advance customer na wallet mathi nikli jato, driver ne **khali trip complete pe** j male — etle **baaki badha** ending ma paisa **kyay nahi** jato:

| Rasto | Pehla | Have |
|---|---|---|
| Customer cancel kare | ₹11,536 **gayab** | ₹11,536 wallet ma pacha |
| Driver cancel kare | ₹11,536 **gayab** | ₹11,536 wallet ma pacha |
| Koi driver na le, booking expire | ₹11,536 **gayab** | ₹11,536 wallet ma pacha |

Ane app customer ne aa **policy batave chhe**:
> "Free cancellation before the driver starts the trip."

**Fix:** navo helper `refundAdvanceToCustomer()` — treen jaga thi call thaay (customer cancel, driver cancel, expiry cron). Je kare chhe:
- customer wallet ma paisa credit
- `walletTransactions` ma row: `customer credit ₹11,536 refund — Advance refunded — you cancelled this booking · CB...`
- payment row `status=refunded` + metadata ma reason
- customer ne push: 💸 Advance refunded
- `advanceRefundedAt` **atomically** claim thaay — double cancel pe **be vaar refund nathi thato** (test: fari cancel → 400, wallet moved ₹0)
- `advanceReleasedAt` set hoy (driver ne already payment thai gayu) to refund **nathi** thato

**Test result:**

| Case | Customer ne pacha malya | Driver |
|---|---|---|
| Customer cancel (confirmed) | **₹11,536** ✓ | commitment ₹2,266 pacha |
| Driver cancel | **₹11,536** ✓ | commission gayu (penalty) |
| Mid-trip cancel | **₹11,536** ✓ | commitment ₹2,266 pacha, net ₹0 |
| Cancel **fari** | ₹0 (sahi) ✓ | — |
| Expire (10-min cron) | test chalu chhe — booking `CB7579007905` prepaid chhe ane eni expiry back-date kari chhe, cron tick ni raah | — |

**Nava file change:** `customer-booking.schema.ts` ma `advanceRefundedAt` field add karyu.

## Bug 3 — admin payments ma amount 100x khoto (FIXED)

`payments.amount` column ma **units mixed** chhe:
- plan/subscription payment → **paise** ma store (₹14,999 → `1499900`)
- booking advance → **rupees** ma store (₹11,536 → `11536`)

Admin payments page badha ne `/100` kare chhe. Etle:
- plan rows → sahi dekhaay
- **booking advance → ₹115.36 dekhaato** (₹11,536 na badle)

Ane revenue ma pan: Razorpay thi paid advance `razorpayPaymentId` sathe aave, etle dashboard revenue ma **ganai jato** — ₹11,536 nu ₹115 banine. Pan advance to platform ni aavak j **nathi** — e badhu driver ne jaay chhe.

**Fix (backend only, admin frontend ma kai change nahi):**
- navo `AdminService.paymentRow()` — advance rows ne ×100 kare, "Booking Advance (100%)" naam aape, ane `method` ne `advance`/`wallet` rakhe (razorpay nahi, jethi "Page Revenue" card ma na ganay)
- `_realPlanPayment` ma `'metadata.purpose': { $ne: 'booking_advance' }` add — advance revenue mathi bahar

**Verify (query predicate test, real data touch nahi karyu):**

```
BEFORE:  3 rows -> revenue ₹16,113   (plan ₹14,999 + plan ₹999 + FAKE ₹115 advance)
AFTER:   2 rows -> revenue ₹15,998   (khali sacha plan payments)
```

Admin payments row have:
```
"Booking Advance (100%)"  amount=1153600 (= ₹11,536)  method=wallet  status=success
"Refund"                  amount=1153600 (= ₹11,536)  method=refund  status=success
```

## Bug 4 — "Wallet Top-up / razorpay" khota label (FIXED)

Customer wallet na booking-debit ane refund rows admin list ma **"Wallet Top-up" + method razorpay** dekhaata hata — ane "Page Revenue" card `method === 'razorpay'` ne ganay chhe, etle refund **revenue ma add** thato.

**Fix:** have `source` pramane label — `refund` → "Refund", `booking` → "Booking Payment", ane method pan ej (razorpay nahi).

---

# Jyaa bug nahi nikalyo (check karya)

- `driver_trip_summary_page.dart` — "Amount collected (cash)" ma advance pehle thi minus thato hato ✓
- `customer_booking_detail_page.dart` — customer ne "Fully paid. Nothing more to pay to the driver." ✓
- `GET /customer-bookings/:id` driver ne 403 — **by design**, driver `/my-applications` vapare ✓
- Double-release — `advanceReleasedAt` guard ✓
- Withdrawal — ₹9,270 request 201, wallet debit, admin review pending ✓
- Dashboard revenue — `razorpayRevenue()` wallet top-up ne rupees ane plan ne paise barabar handle kare ✓

---

# TAMARA DECISION joie — 2 cheez

### 1. Mid-trip cancel — driver ne kai nahi male
Have: trip chalu hoy ane customer cancel kare, to customer ne **pura ₹11,536** pacha male ane driver ne **₹0** (commission pacho male, bas). Driver e adhi trip chalavi hoy to pan.

App ni policy kahe chhe: *"After the trip starts, charges may apply as per driver terms"* — pan code ma koi **penalty/charge engine nathi**. Me jaani-ne penalty nathi banavyu — e tamaro business call chhe.

**Options:** (a) jem chhe tem rakho, (b) mid-trip cancel pe X% driver ne aapo, (c) KM pramane divide karo.

### 2. Razorpay thi paid advance no refund wallet ma jaay, bank ma nahi
Codebase ma **Razorpay refunds API kyay vaparayu nathi**. Etle card/UPI thi apel advance cancel thay to me e **customer wallet** ma credit karyu — bank ma pacha nahi.

Customer e paisa next booking ma vapar sake, pan bank ma nahi jaay. Bank refund joie to Razorpay refunds API integrate karvi padse — **tamari permission ane live keys** joie.

---

# Test bookings ane local state

**Test bookings banya (local DB):** `CB7296877410`, `CB7312512529`, `CB7312772268`, `CB7312922199`, `CB7313042897`, `CB7579007905`, `CB7683609497` ane pehla na 4. **Delete nahi karya** — tamari permission vagar nahi karu.

**Restore karyu:** commission 0%, driver `6665554441` wallet ₹1,140 / hold ₹0, customer `6888888888` wallet.

# Deploy nahi karyu

Badha change **local ma uncommitted** chhe:

```
backend/src/database/schemas/customer-booking.schema.ts     advanceRefundedAt field
backend/src/database/schemas/wallet-transaction.schema.ts   source 'booking'
backend/src/modules/admin/admin.service.ts                  paymentRow() + revenue guard + labels
backend/src/modules/customer-bookings/customer-bookings.controller.ts   wallet advance route
backend/src/modules/customer-bookings/customer-bookings.service.ts     wallet advance + refund helper
mobile/.../pages/cab_confirm_page.dart                      wallet payment option
mobile/.../pages/driver_customer_requests_page.dart         cashToCollect
mobile/.../widgets/customer_request_card.dart               cashToCollect helper
```

`npx tsc --noEmit` — clean. `flutter analyze` — 0 error.
Push/deploy tamari permission vagar nahi karyu.
