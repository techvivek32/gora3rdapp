import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../../core/di/injection.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/edited_badge.dart';
import '../../../../core/widgets/directions_button.dart';
import 'booking_card_ui.dart';

/// The return date as written into the booking's free-text notes.
///
/// Only a fallback for rows saved before `tripEndDate` was reliable. It takes
/// the date in either order because the two clients disagree: the app writes
/// "Return date: 28-11-2026" and the website "Return date: 2026-11-28".
/// Which is which is decided by the four-digit part, not by position.
DateTime? _returnDateFromNotes(String notes) {
  final m = RegExp(r'Return date:\s*(\d{2,4})-(\d{2})-(\d{2,4})').firstMatch(notes);
  if (m == null) return null;
  final a = int.tryParse(m.group(1)!), mid = int.tryParse(m.group(2)!), c = int.tryParse(m.group(3)!);
  if (a == null || mid == null || c == null) return null;
  if (m.group(1)!.length == 4) return DateTime(a, mid, c); // yyyy-MM-dd
  if (m.group(3)!.length == 4) return DateTime(c, mid, a); // dd-MM-yyyy
  return null;
}

/// Shared "customer request" card, used by the Customer Rides page. A driver
/// taps Accept to register interest; an admin then assigns one accepted driver.
class CustomerRequestCard extends StatelessWidget {
  final Map<String, dynamic> booking;
  final VoidCallback onApply;
  /// Only Golden members can accept. When false, the card shows a
  /// "Golden membership required" note in place of the Accept button.
  final bool canAccept;
  const CustomerRequestCard(this.booking, {super.key, required this.onApply, this.canAccept = true});

  @override
  Widget build(BuildContext context) {
    final b = booking;
    final service = kServiceNames[(b['serviceType'] ?? '').toString()] ?? 'Booking';
    // Fall back to the city when a booking has no full address object — bookings
    // created from the admin panel / WhatsApp carry only pickupCity & dropCity,
    // and without this the driver's card showed an empty route.
    String loc(String objKey, String cityKey) {
      final a = ((b[objKey] as Map?)?['address'] ?? '').toString().trim();
      if (a.isNotEmpty) return a;
      return (b[cityKey] ?? '').toString().trim();
    }
    final pickup = loc('pickup', 'pickupCity');
    final drop = loc('drop', 'dropCity');
    final date = tripDate(b['travelDate']);
    // Driver-facing amount: what they'd actually take home, i.e. the customer's
    // fare less the platform's cut (our commission + GST). The backend sends this
    // as driverEarning; older backends don't, so fall back to fare minus GST.
    final _total = ((b['estimatedFare'] as num?) ?? 0).toInt();
    final _gst = ((b['gstAmount'] as num?) ?? 0).toInt();
    final fare = ((b['driverEarning'] as num?) ?? (_total - _gst)).toInt();
    // What the customer has ALREADY paid online, so the caption below can ask
    // for the balance instead of the whole bill. Without this the card carried
    // a "Paid Online" badge and "collect ₹11,536 cash" one line apart, and a
    // driver reading the second line charged a rider who had already paid.
    final _cash = cashToCollect(b);
    final applied = b['alreadyApplied'] == true;
    // `subType` is free text and reaches us in several shapes — the app writes
    // "One Way", older rows and other writers use "one_way". Uppercasing alone
    // put a raw "ONE_WAY" on the card next to a tidy "ONE WAY" on the booking
    // feed, so normalise the separator before display.
    final subType = (b['subType'] ?? '').toString().replaceAll('_', ' ');
    // `subType` is free text and production holds every spelling: "Round Trip",
    // "round_trip" and "roundtrip" are all real. Compare on letters alone, so a
    // genuine round trip is never read as one-way — it decides both the route
    // arrow and whether a return date is shown. Declared here because the
    // return-date rule below needs it.
    final isRoundTrip = subType.toLowerCase().replaceAll(RegExp(r'[^a-z]'), '') == 'roundtrip';
    final status = (b['status'] ?? 'open').toString();
    final isOpen = status == 'open';
    // Confirmed/booked ones stay in the feed for 7 days (backend) with a stamp.
    final (String, Color)? stamp = switch (status) {
      'confirmed' || 'ongoing' => ('BOOKED', AppColors.primary),
      'completed' => ('COMPLETED', AppColors.success),
      'cancelled' => ('CANCELLED', AppColors.error),
      'expired' => ('EXPIRED', AppColors.textHint),
      _ => null,
    };

    // When the trip comes back, so the driver can see how many days it is.
    //
    // `tripEndDate` is a real field on the booking and is set on every round
    // trip — read that first. This used to parse the date out of the free-text
    // notes with a dd-MM-yyyy regex, and the website writes them the other way
    // round (2026-11-28), so no website round trip ever showed a day count:
    // measured on production, 66 of 66 app bookings showed it and 0 of 3 web
    // ones did. The notes stay as a fallback for older rows, now reading
    // either order.
    // A one-way or local trip has no return leg, so it must never print one —
    // whatever is stored. Bookings already in the database carry a stray
    // `tripEndDate` from a moment spent on the Round Trip tab, and the card was
    // announcing "Return: 10 Dec" on trips the customer booked ONE WAY. Hire a
    // Driver is a date range, so it keeps its end date.
    final hasReturnLeg = isRoundTrip || (b['serviceType'] ?? '').toString() == 'hire_driver';
    final returnDate = !hasReturnLeg
        ? null
        : tripDate(b['tripEndDate']) ?? _returnDateFromNotes((b['notes'] ?? '').toString());
    // Inclusive day count (25→26 = 2 days), consistent with the other screens.
    int? days = (returnDate != null && date != null)
        ? returnDate.difference(DateTime(date.year, date.month, date.day)).inDays + 1
        : null;
    if (days != null && days < 1) days = null;

    // Fare inclusions + round-trip extra-km terms, shown so the driver knows
    // exactly what's covered before accepting.
    final notes = (b['notes'] ?? '').toString();
    final isInclusive = RegExp(r'all\s*inclusive', caseSensitive: false).hasMatch(notes);
    final includedKm = (b['includedKm'] as num?)?.toInt() ?? 0;
    final extraKmPrice = (b['extraKmPrice'] as num?)?.toInt() ?? 0;
    // Local (in-city hourly package): show the package hours + extra ₹/hr.
    final isLocal = subType.toLowerCase() == 'local';
    final packageHours = (b['packageHours'] as num?)?.toInt() ?? (b['durationHours'] as num?)?.toInt() ?? 0;
    final extraHourPrice = (b['extraHourPrice'] as num?)?.toInt() ?? 0;
    // Hire a Driver: the customer picks the gearbox of THEIR car — show it so the
    // driver knows whether they must drive a manual or an automatic.
    final transmission = RegExp(r'Transmission:\s*(Automatic|Manual)', caseSensitive: false).firstMatch(notes)?.group(1);
    // The customer picks a fuel on the Cab Details page and it rides along in the
    // notes as "Fuel: Petrol". The driver needs it - a CNG car is a different job.
    final fuelType = RegExp(r'Fuel:\s*([A-Za-z/ ]+)', caseSensitive: false)
        .firstMatch(notes)
        ?.group(1)
        ?.trim();

    // One colour for the whole card: the tag, the date box, the icons and the
    // action button all follow it, so nothing is left wearing the brand orange.
    const accent = AppColors.memberPremium;

    return brandCard(
      // Customer-app bookings read as violet, so they are distinct from the
      // partner-posted cards in the same feed.
      color: accent,
      stamp: stamp?.$1,
      stampColor: stamp?.$2,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(padding: EdgeInsets.only(top: 4.h), child: Icon(Icons.circle, size: 10.sp, color: AppColors.info)),
              SizedBox(width: 8.w),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      Text('CUSTOMER', style: TextStyle(fontSize: 14.sp, fontWeight: FontWeight.w700, color: AppColors.info)),
                      SizedBox(width: 6.w),
                      Container(
                        padding: EdgeInsets.symmetric(horizontal: 6.w, vertical: 1.h),
                        decoration: BoxDecoration(color: AppColors.info.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(4.r)),
                        child: Text('APP', style: TextStyle(fontSize: 8.sp, fontWeight: FontWeight.w800, color: AppColors.info)),
                      ),
                      // The customer changed the trip after posting it — which
                      // is also why this card is back near the top.
                      if (wasEdited(b)) ...[
                        SizedBox(width: 6.w),
                        const EditedChip(compact: true),
                      ],
                    ]),
                    Text(service, style: TextStyle(fontSize: 11.sp, color: Colors.grey[600], fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  paymentBadge(b),
                  if (subType.isNotEmpty) ...[
                    SizedBox(height: 6.h),
                    filledChip(subType.toUpperCase(), accent),
                  ],
                  if (days != null) ...[
                    SizedBox(height: 4.h),
                    Text('$days day${days == 1 ? '' : 's'}', style: TextStyle(fontSize: 11.sp, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
                  ],
                  // Local: show the package hours under the LOCAL tag.
                  if (isLocal && packageHours > 0) ...[
                    SizedBox(height: 4.h),
                    Text('$packageHours hours', style: TextStyle(fontSize: 11.sp, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
                  ],
                ],
              ),
            ],
          ),
          SizedBox(height: 10.h),
          const Divider(height: 1, color: Colors.black26),
          SizedBox(height: 10.h),
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Expanded(child: routeTimeline(pickup, drop, stops: b['stops'], roundTrip: isRoundTrip)),
              SizedBox(width: 10.w),
              // Maps shortcut stacked directly above the date box. Straight to
              // Google Maps on this exact route — pickup → stops → drop.
              // Customer bookings keep their coordinates on the pickup / drop
              // objects, so point the button at those.
              Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  DirectionsButton.forBooking(b, color: accent, fromCoordsKey: 'pickup', toCoordsKey: 'drop'),
                  SizedBox(height: 8.h),
                  dateTimeBox(date, (b['travelTime'] ?? '').toString(), accent),
                ],
              ),
            ],
          ),
          SizedBox(height: 4.h),
          const Divider(height: 1, color: Colors.black26),
          SizedBox(height: 10.h),
          Row(children: [
            if ((b['vehicleType'] ?? '').toString().isNotEmpty) ...[
              Icon(Icons.local_taxi_rounded, size: 15.sp, color: accent),
              SizedBox(width: 5.w),
              Flexible(
                child: Text(
                  b['vehicleType'].toString(),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 12.5.sp, fontWeight: FontWeight.w700, color: AppColors.textPrimary),
                ),
              ),
            ],
            if (fuelType != null && fuelType.isNotEmpty) ...[
              SizedBox(width: 8.w),
              Icon(Icons.local_gas_station_rounded, size: 14.sp, color: AppColors.textSecondary),
              SizedBox(width: 3.w),
              Text(fuelType, style: TextStyle(fontSize: 12.sp, fontWeight: FontWeight.w700, color: AppColors.textSecondary)),
            ],
            if (transmission != null) ...[
              SizedBox(width: 8.w),
              Icon(Icons.settings_rounded, size: 14.sp, color: AppColors.textSecondary),
              SizedBox(width: 3.w),
              Text(transmission, style: TextStyle(fontSize: 12.sp, fontWeight: FontWeight.w700, color: AppColors.textSecondary)),
            ],
            const Spacer(),
            // The rupee sign carries the meaning; the words were only noise.
            if (fare != 0) ...[
              Icon(Icons.currency_rupee_rounded, size: 14.sp, color: AppColors.textPrimary),
              Text('$fare', style: TextStyle(fontSize: 13.sp, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
            ],
          ]),
          // TWO different amounts belong to this booking and the card used to
          // show only the smaller one, bare, directly above a line reading
          // "GST included" — so the card contradicted itself, and the driver
          // went in expecting a different number from the one on the
          // customer's bill. `fare` is what they keep (the fare less our
          // commission + GST, which already left their wallet); `_total` is
          // what the customer actually hands them in cash.
          //
          // It sits on its own line rather than beside the amount: the row
          // above already carries vehicle, fuel and transmission, and a
          // caption this long squeezed into it overflows on a narrow phone.
          if (fare != 0 && _cash != fare) ...[
            SizedBox(height: 2.h),
            Align(
              alignment: Alignment.centerRight,
              child: Text(
                _cash == 0
                    ? 'you keep · paid online, collect nothing'
                    : 'you keep · collect ₹$_cash cash',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                    fontSize: 10.sp, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
              ),
            ),
          ],
          // Round-trip return date (so the driver knows when to bring the car back).
          if (returnDate != null) ...[
            SizedBox(height: 8.h),
            Row(children: [
              Icon(Icons.event_repeat_rounded, size: 14.sp, color: accent),
              SizedBox(width: 5.w),
              Text('Return: ${DateFormat('dd MMM yyyy').format(returnDate)}',
                  style: TextStyle(fontSize: 12.sp, fontWeight: FontWeight.w600, color: accent)),
            ]),
          ],
          // Fare inclusions/exclusions (one clean line, no boxed background).
          SizedBox(height: 10.h),
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            // Best Price leaves toll / state tax / parking for the driver to
            // collect on the road, so it is a caution, not a reassurance.
            Icon(isInclusive ? Icons.verified_rounded : Icons.info_outline_rounded,
                size: 15.sp, color: isInclusive ? AppColors.warning : AppColors.error),
            SizedBox(width: 6.w),
            Expanded(
              child: Text(
                isInclusive
                    ? 'All Inclusive — Toll, State tax, Car parking, Driver allowance & GST included'
                    : 'Best Price — Toll, state tax & parking excluded (collect from customer)',
                style: TextStyle(fontSize: 11.sp, fontWeight: FontWeight.w600,
                    color: isInclusive ? AppColors.warning : AppColors.error),
              ),
            ),
          ]),
          // Included-km / extra-km (+ extra ₹/hr for Local) — one clean line.
          if (includedKm > 0 || extraKmPrice > 0 || (isLocal && extraHourPrice > 0)) ...[
            SizedBox(height: 8.h),
            Wrap(spacing: 16.w, runSpacing: 6.h, children: [
              if (includedKm > 0) _kmInfo(Icons.speed_rounded, 'Included $includedKm km'),
              if (extraKmPrice > 0) _kmInfo(Icons.add_road_rounded, 'Extra ₹$extraKmPrice/km'),
              if (isLocal && extraHourPrice > 0) _kmInfo(Icons.more_time_rounded, 'Extra ₹$extraHourPrice/hr'),
            ]),
          ],
          // Accept only while still open; once booked the stamp says it all.
          // Everyone SEES the booking, but only Golden members can accept —
          // others get a "Golden membership required" note instead of the button.
          if (isOpen) ...[
            SizedBox(height: 12.h),
            if (canAccept)
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: applied ? null : onApply,
                  icon: Icon(applied ? Icons.check_rounded : Icons.check_circle_rounded, size: 18.sp),
                  label: Text(applied ? 'Accepted' : 'Accept'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: applied ? AppColors.textHint : accent,
                    foregroundColor: Colors.white,
                    padding: EdgeInsets.symmetric(vertical: 11.h),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.r)),
                  ),
                ),
              )
            else
              // Telling someone they need Golden and leaving them to find the
              // plans themselves is a dead end - this opens them.
              InkWell(
                onTap: () => context.push('/subscriptions'),
                borderRadius: BorderRadius.circular(10.r),
                child: Container(
                  width: double.infinity,
                  padding: EdgeInsets.symmetric(vertical: 11.h, horizontal: 12.w),
                  decoration: BoxDecoration(
                    color: AppColors.warning.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(10.r),
                    border: Border.all(color: AppColors.warning.withValues(alpha: 0.4)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.workspace_premium_rounded, size: 18.sp, color: AppColors.warning),
                      SizedBox(width: 8.w),
                      Flexible(
                        child: Text(
                          'Golden membership required to accept',
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: 12.5.sp, fontWeight: FontWeight.w700, color: AppColors.warning),
                        ),
                      ),
                      SizedBox(width: 6.w),
                      Icon(Icons.arrow_forward_rounded, size: 15.sp, color: AppColors.warning),
                    ],
                  ),
                ),
              ),
          ],
        ],
      ),
    );
  }
}

/// Included-km / extra-km-rate term — plain icon + text, no background.
Widget _kmInfo(IconData icon, String label) {
  return Row(mainAxisSize: MainAxisSize.min, children: [
    Icon(icon, size: 14.sp, color: AppColors.textSecondary),
    SizedBox(width: 5.w),
    Text(label, style: TextStyle(fontSize: 11.5.sp, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
  ]);
}

/// The cash the driver actually takes at the end of THIS booking: the bill less
/// whatever the customer already paid online (0%, 10% or a full 100% advance).
///
/// It exists because the bill and the cash stopped being the same number once
/// customers could prepay. A card that printed the bill told the driver to
/// collect ₹11,536 from a rider whose wallet had already been charged ₹11,536 —
/// directly under a green "Paid Online" badge.
int cashToCollect(Map<String, dynamic> b) {
  final bill = (b['finalFare'] as num?)?.toInt() ?? (b['estimatedFare'] as num?)?.toInt() ?? 0;
  final paid = (b['advanceStatus']?.toString() == 'paid') ? ((b['advanceAmount'] as num?)?.toInt() ?? 0) : 0;
  final due = bill - paid;
  return due > 0 ? due : 0;
}

/// Payment badge for a customer-ride card. Tells the driver how the customer is
/// paying so they know what to collect:
///   • fully prepaid online → "Paid Online" (collect nothing)
///   • partial advance paid  → "Advance Paid" (collect the balance in cash)
///   • nothing paid          → "Paid by Cash" (collect the full fare in cash)
Widget paymentBadge(Map<String, dynamic> b) {
  final fare = (b['finalFare'] as num?)?.toInt() ?? (b['estimatedFare'] as num?)?.toInt() ?? 0;
  final paid = (b['advanceStatus']?.toString() == 'paid') ? ((b['advanceAmount'] as num?)?.toInt() ?? 0) : 0;
  final percent = (b['advancePercent'] as num?)?.toInt() ?? 0;
  final fullyPaid = percent >= 100 || (fare > 0 && paid >= fare);
  final partPaid = !fullyPaid && paid > 0;

  late final String label;
  late final Color bg;
  late final IconData icon;
  if (fullyPaid) {
    label = 'Paid Online';
    bg = AppColors.success;
    icon = Icons.verified_rounded;
  } else if (partPaid) {
    label = 'Advance Paid';
    bg = AppColors.info;
    icon = Icons.account_balance_wallet_rounded;
  } else {
    label = 'Paid by Cash';
    bg = const Color(0xFF1A1A1A);
    icon = Icons.payments_rounded;
  }
  return Container(
    padding: EdgeInsets.symmetric(horizontal: 8.w, vertical: 3.h),
    decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(20.r)),
    child: Row(mainAxisSize: MainAxisSize.min, children: [
      Icon(icon, size: 11.sp, color: Colors.white),
      SizedBox(width: 4.w),
      Text(label, style: TextStyle(fontSize: 9.5.sp, fontWeight: FontWeight.w700, color: Colors.white)),
    ]),
  );
}

/// Content for the "Accept this booking?" dialog. Accepting only registers your
/// interest — our team reviews everyone who accepted and assigns one driver.
/// Accepting is FREE; you only need a minimum wallet balance to be eligible (set
/// by admin). `pct`/`hold` are unused now, kept for call-site compatibility.
Widget acceptHoldContent(int fare, int pct, int hold) {
  return Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        "You're accepting this booking${fare != 0 ? " (customer's budget ₹$fare)" : ''}. Our team will review everyone who accepted and assign one driver — you'll be notified if you're chosen.",
        style: TextStyle(fontSize: 13.sp, color: AppColors.textPrimary, fontWeight: FontWeight.w600),
      ),
      SizedBox(height: 12.h),
      Container(
        padding: EdgeInsets.all(10.w),
        decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.10), borderRadius: BorderRadius.circular(10.r)),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(Icons.verified_rounded, size: 16.sp, color: AppColors.success),
          SizedBox(width: 8.w),
          Expanded(
            child: Text(
              'No commission and nothing is deducted on accept — if assigned, you collect the full fare directly from the customer.',
              style: TextStyle(fontSize: 12.5.sp, fontWeight: FontWeight.w700, color: AppColors.success),
            ),
          ),
        ]),
      ),
      SizedBox(height: 12.h),
      _holdPoint('Eligibility', 'You just need to keep a minimum wallet balance (set by admin) to accept bookings. It is only checked, never charged.'),
    ],
  );
}

Widget _holdPoint(String label, String body) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(label, style: TextStyle(fontSize: 12.sp, fontWeight: FontWeight.w800, color: AppColors.textPrimary)),
      SizedBox(height: 2.h),
      Text(body, style: TextStyle(fontSize: 12.sp, color: AppColors.textSecondary, height: 1.35)),
    ],
  );
}

/// Centered accept dialog: the owner picks a vehicle + driver from their garage
/// (via dropdowns) before accepting a customer booking. Returns the selection
/// payload to send with the accept call, or null if cancelled.
///
/// For a **Hire a Driver** booking the customer already has the car — only the
/// driver is being hired — so the vehicle dropdown is dropped and the payload
/// carries the driver alone.
Future<Map<String, dynamic>?> showAcceptVehicleDriverSheet(BuildContext context, Map<String, dynamic> booking) {
  return showDialog<Map<String, dynamic>>(
    context: context,
    builder: (_) => Dialog(
      insetPadding: EdgeInsets.symmetric(horizontal: 24.w, vertical: 24.h),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20.r)),
      child: _AcceptDialog(booking: booking),
    ),
  );
}

class _AcceptDialog extends StatefulWidget {
  final Map<String, dynamic> booking;
  const _AcceptDialog({required this.booking});

  @override
  State<_AcceptDialog> createState() => _AcceptDialogState();
}

class _AcceptDialogState extends State<_AcceptDialog> {
  final _api = getIt<ApiClient>();
  List<Map<String, dynamic>> _vehicles = [];
  List<Map<String, dynamic>> _drivers = [];
  Map<String, dynamic>? _vehicle;
  Map<String, dynamic>? _driver;
  bool _loading = true;
  String? _err;

  /// "Hire a Driver" means the customer brings the car — so there is no vehicle
  /// to pick and the dialog asks for the driver only.
  bool get _driverOnly => (widget.booking['serviceType'] ?? '').toString() == 'hire_driver';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      // Only admin-APPROVED vehicles & drivers can be used to accept a booking.
      List<Map<String, dynamic>> parse(dynamic raw) =>
          (raw as List? ?? []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
      // Driver-only bookings never show the vehicle list, so don't fetch it.
      final vehicles = _driverOnly
          ? const <Map<String, dynamic>>[]
          : parse((await _api.get('/garage', params: {'approvedOnly': 'true'})).data['data']);
      final d = await _api.get('/garage/drivers', params: {'approvedOnly': 'true'});
      if (!mounted) return;
      setState(() {
        _vehicles = vehicles;
        _drivers = parse(d.data['data']);
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() { _err = '$e'; _loading = false; });
    }
  }

  String _vehicleLabel(Map<String, dynamic> v) {
    final name = (v['modelName'] ?? '').toString().trim();
    final type = (v['vehicleType'] ?? '').toString().trim();
    final base = name.isNotEmpty ? name : (type.isNotEmpty ? type : 'Vehicle');
    final reg = (v['registrationNumber'] ?? '').toString().trim();
    return reg.isNotEmpty ? '$base • $reg' : base;
  }

  String _driverLabel(Map<String, dynamic> d) {
    final name = (d['fullName'] ?? 'Driver').toString().trim();
    final phone = (d['phone'] ?? '').toString().trim();
    return phone.isNotEmpty ? '$name • $phone' : name;
  }

  @override
  Widget build(BuildContext context) {
    // Same rule as the feed card — the driver sees their own payout.
    final fare = ((widget.booking['driverEarning'] as num?) ??
            (((widget.booking['estimatedFare'] as num?) ?? 0) -
                ((widget.booking['gstAmount'] as num?) ?? 0)))
        .toInt();
    // What accepting will hold from their wallet (our commission + GST).
    final hold = ((widget.booking['platformDue'] as num?) ?? 0).toInt();
    final canSubmit = _driver != null && (_driverOnly || _vehicle != null);
    final emptyGarage = !_loading &&
        _err == null &&
        (_drivers.isEmpty || (!_driverOnly && _vehicles.isEmpty));

    return Padding(
      padding: EdgeInsets.fromLTRB(20.w, 20.h, 20.w, 16.h),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Accept this booking', style: TextStyle(fontSize: 18.sp, fontWeight: FontWeight.w800, color: AppColors.textPrimary)),
          SizedBox(height: 4.h),
          Text(
            fare != 0
                ? "${_driverOnly ? 'Choose the driver for this job' : 'Choose the vehicle & driver for this trip'}. You earn ₹$fare"
                    "${hold > 0 ? ' — ₹$hold (commission + GST) is held from your wallet' : ''}."
                : (_driverOnly
                    ? 'Choose the driver for this job — the customer provides the car.'
                    : 'Choose the vehicle & driver for this trip.'),
            style: TextStyle(fontSize: 12.5.sp, color: AppColors.textSecondary),
          ),
          SizedBox(height: 18.h),
          if (_loading)
            const Padding(padding: EdgeInsets.symmetric(vertical: 28), child: Center(child: CircularProgressIndicator()))
          else if (_err != null)
            Text('Could not load your vehicles & drivers: $_err', style: TextStyle(fontSize: 12.5.sp, color: AppColors.error))
          else if (emptyGarage) ...[
            Container(
              padding: EdgeInsets.all(12.w),
              decoration: BoxDecoration(color: AppColors.warning.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12.r)),
              child: Row(children: [
                Icon(Icons.info_outline_rounded, size: 18.sp, color: AppColors.warning),
                SizedBox(width: 10.w),
                Expanded(child: Text(
                  // Driver-only never needs a vehicle, so it only ever complains
                  // about a missing driver.
                  _driverOnly || (_drivers.isEmpty && _vehicles.isNotEmpty)
                      ? 'You have no approved driver yet. Add one in Settings → My Vehicles & Drivers, or wait for admin approval.'
                      : _vehicles.isEmpty && _drivers.isEmpty
                          ? 'To accept a booking you need at least one approved vehicle and one approved driver. Add them in Settings → My Vehicles & Drivers. An admin reviews each one before you can use it.'
                          : 'You have no approved vehicle yet. Add one in Settings → My Vehicles & Drivers, or wait for admin approval.',
                  style: TextStyle(fontSize: 12.5.sp, fontWeight: FontWeight.w600, color: AppColors.warning),
                )),
              ]),
            ),
            SizedBox(height: 14.h),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () { Navigator.pop(context); context.push('/my-vehicles-garage'); },
                icon: Icon(_driverOnly ? Icons.person_add_alt_1_rounded : Icons.directions_car_filled_rounded, size: 18.sp),
                label: Text(_driverOnly ? 'Add Driver' : 'Add Vehicle / Driver'),
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white, padding: EdgeInsets.symmetric(vertical: 12.h)),
              ),
            ),
          ] else ...[
            // No vehicle step for Hire a Driver — the customer brings the car.
            if (!_driverOnly) ...[
              _label('Select Vehicle'),
              SizedBox(height: 6.h),
              _dropdown<Map<String, dynamic>>(
                hint: 'Choose a vehicle',
                icon: Icons.directions_car_rounded,
                value: _vehicle,
                items: _vehicles,
                labelFor: _vehicleLabel,
                onChanged: (v) => setState(() => _vehicle = v),
              ),
              SizedBox(height: 16.h),
            ],
            _label('Select Driver'),
            SizedBox(height: 6.h),
            _dropdown<Map<String, dynamic>>(
              hint: 'Choose a driver',
              icon: Icons.person_rounded,
              value: _driver,
              items: _drivers,
              labelFor: _driverLabel,
              onChanged: (d) => setState(() => _driver = d),
            ),
            SizedBox(height: 20.h),
            Row(children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.pop(context),
                  style: OutlinedButton.styleFrom(padding: EdgeInsets.symmetric(vertical: 12.h), side: const BorderSide(color: AppColors.border)),
                  child: Text('Cancel', style: TextStyle(fontSize: 14.sp, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
                ),
              ),
              SizedBox(width: 10.w),
              Expanded(
                flex: 2,
                child: ElevatedButton(
                  onPressed: canSubmit
                      ? () {
                          final v = _vehicle;
                          final d = _driver!;
                          final photos = (v?['carPhotos'] as List?)?.whereType<String>().toList() ?? const [];
                          final name = (v?['modelName'] ?? '').toString().trim();
                          final type = (v?['vehicleType'] ?? '').toString().trim();
                          Navigator.pop(context, {
                            // Driver-only (Hire a Driver): no vehicle keys at all,
                            // so nothing blank is stored on the offer.
                            if (v != null) ...{
                              'vehicle': name.isNotEmpty ? name : type,
                              'vehicleNumber': (v['registrationNumber'] ?? '').toString(),
                              if (photos.isNotEmpty) 'vehicleImage': photos.first,
                            },
                            'driverName': (d['fullName'] ?? '').toString(),
                            'driverPhone': (d['phone'] ?? '').toString(),
                          });
                        }
                      : null,
                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white, padding: EdgeInsets.symmetric(vertical: 12.h), disabledBackgroundColor: AppColors.textHint),
                  child: Text('Accept', style: TextStyle(fontSize: 15.sp, fontWeight: FontWeight.w700)),
                ),
              ),
            ]),
          ],
        ],
      ),
    );
  }

  Widget _label(String t) => Text(t, style: TextStyle(fontSize: 13.5.sp, fontWeight: FontWeight.w800, color: AppColors.textPrimary));

  Widget _dropdown<T>({
    required String hint,
    required IconData icon,
    required T? value,
    required List<T> items,
    required String Function(T) labelFor,
    required ValueChanged<T?> onChanged,
  }) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 12.w),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        borderRadius: BorderRadius.circular(12.r),
        border: Border.all(color: AppColors.border),
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<T>(
          value: value,
          isExpanded: true,
          icon: const Icon(Icons.keyboard_arrow_down_rounded, color: AppColors.textSecondary),
          hint: Row(children: [
            Icon(icon, size: 18.sp, color: AppColors.textSecondary),
            SizedBox(width: 8.w),
            Text(hint, style: TextStyle(fontSize: 13.sp, color: AppColors.textSecondary)),
          ]),
          items: items
              .map((e) => DropdownMenuItem<T>(
                    value: e,
                    child: Row(children: [
                      Icon(icon, size: 18.sp, color: AppColors.primary),
                      SizedBox(width: 8.w),
                      Expanded(child: Text(labelFor(e), maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13.sp, fontWeight: FontWeight.w600, color: AppColors.textPrimary))),
                    ]),
                  ))
              .toList(),
          onChanged: onChanged,
        ),
      ),
    );
  }
}
