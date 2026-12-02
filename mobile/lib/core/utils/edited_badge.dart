import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

/// "Was this card edited after it was posted?"
///
/// The server stamps `bumpedAt` when a booking or listing is created and again
/// on every owner edit, and both feeds sort on it — so an edited card climbs
/// back to the top. Climbing alone is confusing ("why is this old booking up
/// here again?"), so the card also says so.
///
/// A second of slack absorbs the gap between the two writes on create; without
/// it every brand-new card would claim to have been edited.
bool wasEdited(Map<String, dynamic>? m) {
  if (m == null) return false;
  final bumped = DateTime.tryParse('${m['bumpedAt'] ?? ''}');
  final created = DateTime.tryParse('${m['createdAt'] ?? ''}');
  if (bumped == null || created == null) return false;
  return bumped.difference(created).inSeconds > 1;
}

/// Small amber "EDITED" pill. Deliberately not the card's own accent colour —
/// it has to read as a change notice, not as another status chip.
class EditedChip extends StatelessWidget {
  const EditedChip({super.key, this.compact = false});

  final bool compact;

  @override
  Widget build(BuildContext context) {
    const amber = Color(0xFFB26A00);
    return Container(
      padding: EdgeInsets.symmetric(horizontal: compact ? 6.w : 8.w, vertical: 3.h),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF3E0),
        borderRadius: BorderRadius.circular(6.r),
        border: Border.all(color: amber.withOpacity(0.45)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.edit_outlined, size: compact ? 9.sp : 10.sp, color: amber),
          SizedBox(width: 3.w),
          Text(
            'EDITED',
            style: TextStyle(
              fontSize: compact ? 8.sp : 9.sp,
              fontWeight: FontWeight.w800,
              color: amber,
              letterSpacing: 0.3,
            ),
          ),
        ],
      ),
    );
  }
}
