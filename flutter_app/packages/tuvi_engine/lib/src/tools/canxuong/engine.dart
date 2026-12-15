// Port của backend/src/tools/canxuong/engine.ts.
// Cân xương tính số (phép "xưng cốt" tương truyền của Viên Thiên Cương).
// Mọi trọng lượng lưu bằng đơn vị "chỉ" (1/10 lượng) để tránh sai số số thực.
import '../../engine/birth.dart';
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../gen/tools_canxuong_engine.g.dart' as g;
import '../../js.dart';

/// Trọng lượng năm theo thứ tự 60 hoa giáp (0 = Giáp Tý), đơn vị chỉ.
final List<int> YEAR_WEIGHTS = List.unmodifiable(g.YEAR_WEIGHTS.cast<int>());

/// Tháng âm 1–12 (chỉ số 0 = tháng Giêng). Tháng nhuận tính như tháng thường cùng số.
final List<int> MONTH_WEIGHTS = List.unmodifiable(g.MONTH_WEIGHTS.cast<int>());

/// Ngày âm 1–30 (chỉ số 0 = mùng 1).
final List<int> DAY_WEIGHTS = List.unmodifiable(g.DAY_WEIGHTS.cast<int>());

/// Giờ Tý..Hợi.
final List<int> HOUR_WEIGHTS = List.unmodifiable(g.HOUR_WEIGHTS.cast<int>());

/// Thang hiển thị (đơn vị chỉ).
const int SCALE_MIN = 21;
const int SCALE_MAX = 72;

class CanXuongPart {
  final String label;
  final String detail;
  final int chi; // đơn vị chỉ
  const CanXuongPart(this.label, this.detail, this.chi);
  Map<String, dynamic> toJson() => {'label': label, 'detail': detail, 'chi': chi};
}

class CanXuongResult {
  final List<CanXuongPart> parts;

  /// Tổng, đơn vị chỉ (21..72).
  final int total;
  final List<String> notes;
  const CanXuongResult(this.parts, this.total, this.notes);
  Map<String, dynamic> toJson() => {'parts': [for (final p in parts) p.toJson()], 'total': total, 'notes': notes};
}

/// 43 chỉ → "4 lượng 3 chỉ"; 50 → "5 lượng".
String formatLuong(int chi) {
  final l = (chi / 10).floor();
  final c = jsRem(chi, 10).toInt();
  if (l == 0) return '$c chỉ';
  return c == 0 ? '$l lượng' : '$l lượng $c chỉ';
}

/// Tính trực tiếp từ chỉ số: yearIdx 0..59, tháng 1..12, ngày 1..30, giờ 0..11.
int weighRaw(int yearIdx, int month, int day, int hourChi) =>
    YEAR_WEIGHTS[yearIdx] + MONTH_WEIGHTS[month - 1] + DAY_WEIGHTS[day - 1] + HOUR_WEIGHTS[hourChi];

CanXuongResult canXuong(BirthInput input) {
  final b = resolveBirth(input);
  final hc = b.hourChi;
  if (hc == null) throw JsError('Cần giờ sinh để cân xương.');
  final yearIdx = giapTyIndex(b.yearCan, b.yearChi);
  final month = b.lunar.month, day = b.lunar.day, leap = b.lunar.leap;
  final notes = [...b.notes];
  if (leap) notes.add('Sinh tháng $month nhuận: theo lệ thường, tính như tháng $month.');
  final parts = [
    CanXuongPart('Năm', '${CAN[b.yearCan]} ${CHI[b.yearChi]}', YEAR_WEIGHTS[yearIdx]),
    CanXuongPart('Tháng', 'Tháng $month${leap ? ' nhuận' : ''} âm lịch', MONTH_WEIGHTS[month - 1]),
    CanXuongPart('Ngày', 'Ngày $day âm lịch', DAY_WEIGHTS[day - 1]),
    CanXuongPart('Giờ', 'Giờ ${CHI[hc]}', HOUR_WEIGHTS[hc]),
  ];
  return CanXuongResult(parts, parts.fold(0, (s, p) => s + p.chi), notes);
}
