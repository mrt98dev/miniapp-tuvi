// Port của backend/src/tools/tinhduyen/pair.ts.
// Giải mã hai người trong query (tiền tố a…/b…: ad=1990-5-12&ag=nam&bd=…&bg=nu) và kiểm tra ngày sinh.
import '../../engine/birth.dart' show resolveBirth;
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../js.dart';
import '../../lib/params.dart';
import '../types.dart';

/// Mã hóa hai người vào query (giống client).
Q encodePair(BirthInput a, [BirthInput? b]) {
  final q = Q();
  for (final e in Q.parse(encodeInput(a)).entries) {
    q.set('a${e.key}', e.value);
  }
  if (b != null) {
    for (final e in Q.parse(encodeInput(b)).entries) {
      q.set('b${e.key}', e.value);
    }
  }
  return q;
}

/// Lấy một người theo tiền tố ('a' hoặc 'b').
BirthInput? decodeOne(Q q, String prefix) {
  final sub = Q();
  for (final e in q.entries) {
    if (e.key.startsWith(prefix) && e.key.length > 1) sub.set(e.key.substring(1), e.value);
  }
  return decodeInput(sub.toString());
}

/// Kiểm tra ngày sinh hợp lệ; sai thì báo lỗi nhập liệu.
BirthInput checkBirth(BirthInput i, String who) {
  try {
    resolveBirth(i);
  } on JsError catch (e) {
    throw ToolInputError('$who: ${e.message}');
  }
  return i;
}

/// Hai người; người thứ hai có thể không bắt buộc.
({BirthInput a, BirthInput? b}) needPair(Q q, [bool optionalB = false]) {
  final a = decodeOne(q, 'a');
  final b = decodeOne(q, 'b');
  if (a == null) throw ToolInputError('Thiếu ngày sinh của người thứ nhất.');
  if (b == null && !optionalB) throw ToolInputError('Thiếu ngày sinh của người thứ hai.');
  checkBirth(a, _nameOr(a, 'Người thứ nhất'));
  if (b != null) checkBirth(b, _nameOr(b, 'Người thứ hai'));
  return (a: a, b: b);
}

String _nameOr(BirthInput i, String fallback) => i.name != null && i.name!.isNotEmpty ? i.name! : fallback;

String personLine(BirthInput i) {
  final d = '${i.day}/${i.month}${i.leapMonth == true ? ' nhuận' : ''}/${i.year}${i.calendar == 'lunar' ? ' ÂL' : ''}';
  final h = i.hour != null
      ? ', ${pad2(i.hour!)}:${pad2(i.minute ?? 0)}'
      : (i.hourChi != null && i.hourChi! >= 0 ? ', giờ ${CHI[i.hourChi!]}' : '');
  return '${i.name != null && i.name!.isNotEmpty ? '${i.name} · ' : ''}${i.gender == 'nam' ? 'Nam' : 'Nữ'} · $d$h';
}
