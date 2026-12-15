// Port của backend/src/tools/phongthuy/helpers.ts.
import '../../engine/birth.dart';
import '../../js.dart';
import '../../lib/profile.dart';

/// Năm sinh âm lịch từ hồ sơ đang dùng (nếu có).
int? profileLunarYear(Profile? p) {
  if (p == null) return null;
  try {
    return resolveBirth(profileToBirthInput(p)).lunar.year;
  } catch (_) {
    return null;
  }
}

double? queryNum(Q q, String k) {
  final s = q.get(k);
  final v = jsNumber(s);
  return s != null && s.isNotEmpty && v.isFinite ? v : null;
}
