import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';

/// One cancellation prompt for every side of a trip.
///
/// The driver was always asked why a trip was being cancelled; the customer was
/// not, so a booking could disappear from the driver's list with no explanation
/// attached. Both now go through here, which also means the wording and the
/// field can only be changed in one place.
///
/// Returns the reason the user typed — an empty string when they confirmed
/// without giving one — or `null` when they backed out, so a caller can tell
/// "cancel with no reason" apart from "did not cancel".
Future<String?> askCancelReason(
  BuildContext context, {
  required String title,
  required String message,
  String confirmLabel = 'Yes, cancel',
  String keepLabel = 'No',
}) async {
  final reasonCtrl = TextEditingController();
  try {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(message, style: const TextStyle(fontSize: 13.5, color: AppColors.textSecondary)),
            const SizedBox(height: 12),
            TextField(
              controller: reasonCtrl,
              maxLines: 2,
              textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(
                hintText: 'Reason (optional)',
                filled: true,
                fillColor: Colors.grey[50],
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: const BorderSide(color: AppColors.border),
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(keepLabel)),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.error, foregroundColor: Colors.white),
            child: Text(confirmLabel),
          ),
        ],
      ),
    );
    if (ok != true) return null;
    return reasonCtrl.text.trim();
  } finally {
    reasonCtrl.dispose();
  }
}
