# 100% advance → driver ne paisa kai rite ane ketla male

Local end-to-end test, 7 Dec 2026. Backend `localhost:7001`, local Mongo. Live par kai nahi touch karyu.

## Test setup

| | |
|---|---|
| Booking | `CB6356534799` — Rajkot → Jamnagar, Sedan |
| Base fare | ₹10,000 |
| Driver allowance | ₹300 |
| GST (12%) | ₹1,236 |
| **Customer bill** | **₹11,536** |
| Platform commission | 10% (local setting 0% hati, test maate 10% kari — pachhi 0% restore kari didhi) |
| Customer | `6888888888`, customer wallet ₹11,536 |
| Driver | `6665554441`, driver wallet ₹5,000 |

## Step by step — real numbers

| Step | Customer wallet | Driver wallet | Hold |
|---|---|---|---|
| Shuruaat | ₹11,536 | ₹5,000 | ₹0 |
| 1. Customer 100% advance wallet thi paid | **₹0** | ₹5,000 | ₹0 |
| 2. Driver ne offer mokali | ₹0 | **₹2,734** | **₹2,266** |
| 3. Driver select thayo | ₹0 | ₹2,734 | **₹0** |
| 4. Trip complete (end OTP) | ₹0 | **₹14,270** | ₹0 |

### Hold ₹2,266 kya thi aavyu

```
commission = 10% × (base 10,000 + allowance 300) = ₹1,030
GST                                              = ₹1,236
--------------------------------------------------------
platform due (driver na wallet mathi)            = ₹2,266
```

Driver offer kare tyare aa amount **hold** thai jaay. Select thaay tyare **settle** — platform rakhi le. Je driver na select thay, ena hold **release** thai jaay (paisa pacha).

### Trip complete pe shu thayu

`customer-bookings.service.ts:2326` — advance release:

- Driver na **main wallet** ma **puro ₹11,536** credit thayo (customer wallet nahi, withdrawable driver wallet)
- Advance mathi kai pan katato nahi — commission pehle j alag thi lai lidhu hatu
- `advanceReleasedAt` flag thi **ek j vaar** chale, duplicate credit na thay
- Notification gayi: "💰 Advance credited — ₹11,536 advance for booking CB6356534799 has been added to your wallet."

### Driver ledger (actual DB rows)

```
main  credit  ₹11,536  refund  success  Advance released for completed booking CB6356534799
main  debit   ₹2,266   settle  success  Booking commission settled
main  debit   ₹2,266   hold    success  Booking commitment hold
```

## Final answer

**Driver ne ketla male:** `₹5,000 → ₹14,270`, net **+₹9,270**

```
customer e apyu          ₹11,536
(-) commission + GST     ₹2,266
-------------------------------
driver no net            ₹9,270   = bill − (commission + GST)
```

**Kyare male:** trip complete thay tyare (end OTP verify), assign thay tyare nahi. Etle driver trip puri kare pachi j paisa male — safe chhe.

**Kya male:** driver no **main wallet** (`walletBalance`) — jyathi withdrawal thai sake.

**Cash:** 100% case ma driver ne customer pase thi **kai cash levani nahi**.

### 10% advance (farak)

| | 100% | 10% |
|---|---|---|
| Wallet ma credit (trip complete pe) | ₹11,536 (puro bill) | ₹1,154 (advance j) |
| Cash levano | ₹0 | ₹10,382 |
| Commission + GST (offer pe hold) | ₹2,266 | ₹2,266 (same) |
| Driver no total | ₹9,270 | ₹9,270 (same) |

Driver ne banne ma **ek j** paisa male — khali rasto alag: 100% ma badhu wallet ma, 10% ma thodu wallet ma + baaki cash.

---

## Test ma malelo bug — fix kari didho

**Problem:** customer 100% online pay kari de pachi pan driver na card par lakhelu aavtu hatu
`you keep · collect ₹11,536 cash` — ane ej card par green badge **"Paid Online"**.
Driver e line vanchi ne already-paid customer pase thi firthi ₹11,536 maangi leto.

**Karan:** cash-to-collect caption advance ne count karti j nahi hati — direct `finalFare` print karti hati.

**Fix — 2 file:**

- `mobile/lib/features/customer/presentation/widgets/customer_request_card.dart`
  navo shared helper `cashToCollect(b)` = `bill − (paid advance)`, ane caption have advance minus kare
- `mobile/lib/features/customer/presentation/pages/driver_customer_requests_page.dart`
  local `collectable()` kadhine ej shared helper vapare

**Verify (live API payload par):**

| Booking | Advance | Badge | Card have shu bole |
|---|---|---|---|
| CB6356534799 | 100% / ₹11,536 | Paid Online | `you keep · paid online, collect nothing` |
| CB8749435497 | 10% / ₹80 of ₹845 | Advance Paid | `you keep · collect ₹765 cash` |
| CB5626783871 | kai nahi | Paid by Cash | `you keep · collect ₹20,496 cash` |

`flutter analyze` — 0 error (khali pehle thi hoy evi 3 style info).

### Pehle thi sahi hata

- `driver_trip_summary_page.dart:144` — "Amount collected (cash)" ma advance already minus thato hato
- `customer_booking_detail_page.dart:609` — customer ne "Fully paid. Nothing more to pay to the driver."

---

## Local state restore karyu

| | Pacha set karyu |
|---|---|
| `platformCommissionPercent` | 0% (je hatu) |
| Driver `6665554441` wallet | ₹1,140 / hold ₹0 |
| Customer `6888888888` wallet | ₹0 |

4 test booking local DB ma rahi gaya (`CB6356534799`, `CB6325143394`, `CB6303178127`, `CB6293394933`) — delete nahi karyu, tamari permission vagar nahi karu.

## Deploy nahi karyu

Badha change local ma uncommitted chhe. Push/deploy tamari permission vagar nahi karyu.
