// Port của backend/src/tools/doisong/util.ts.
import 'nfd_fold.g.dart';

/// Bỏ dấu tiếng Việt, chữ thường — dùng cho tìm kiếm.
/// Như JS `s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim()`:
/// NFD theo bảng sinh từ node (nfd_fold.g.dart) + phân tách Hangul theo thuật toán Unicode.
String fold(String s) {
  final sb = StringBuffer();
  for (final r in s.runes) {
    if (r >= 0x300 && r <= 0x36f) continue;
    if (r >= 0xAC00 && r <= 0xD7A3) {
      final si = r - 0xAC00;
      sb.writeCharCode(0x1100 + si ~/ 588);
      sb.writeCharCode(0x1161 + (si % 588) ~/ 28);
      final t = si % 28;
      if (t != 0) sb.writeCharCode(0x11A7 + t);
      continue;
    }
    final m = NFD_FOLD[r];
    if (m != null) {
      sb.write(m);
    } else {
      sb.writeCharCode(r);
    }
  }
  return sb.toString().replaceAll(RegExp('[đĐ]'), 'd').toLowerCase().trim();
}
