// Port của backend/src/lib/params.ts.
import '../engine/birth_input.dart';
import '../js.dart';

/// Mã hóa đầu vào vào query string.
String encodeInput(BirthInput i) {
  final q = Q();
  if (i.name != null && i.name!.isNotEmpty) q.set('n', i.name!);
  q.set('c', i.calendar == 'lunar' ? 'am' : 'duong');
  q.set('d', '${i.year}-${i.month}-${i.day}');
  if (i.leapMonth == true) q.set('nhuan', '1');
  if (i.hour != null) {
    q.set('t', '${i.hour}:${(i.minute ?? 0).toString().padLeft(2, '0')}');
  } else if (i.hourChi != null && i.hourChi! >= 0) {
    q.set('gio', '${i.hourChi}');
  }
  q.set('g', i.gender);
  if (i.viewYear != null && i.viewYear != 0) q.set('xem', '${i.viewYear}');
  if (i.lateZiRule == 'same_day') q.set('ty', 'giu');
  if (i.leapMonthRule != null && i.leapMonthRule != 'split_15') q.set('nr', i.leapMonthRule!);
  return q.toString();
}

BirthInput? decodeInput(String qs) => decodeQ(Q.parse(qs));

BirthInput? decodeQ(Q q) {
  final d = q.get('d');
  final g = q.get('g');
  if (d == null || d.isEmpty || (g != 'nam' && g != 'nu')) return null;
  final parts = d.split('-').map(jsInt).toList();
  int? at(int k) => k < parts.length ? parts[k] : null;
  final year = at(0), month = at(1), day = at(2);
  if (year == null || year == 0 || month == null || month == 0 || day == null || day == 0) return null;
  final input = BirthInput(calendar: q.get('c') == 'am' ? 'lunar' : 'solar', year: year, month: month, day: day, gender: g!);
  final n = q.get('n');
  if (n != null && n.isNotEmpty) input.name = n;
  if (q.get('nhuan') == '1') input.leapMonth = true;
  final t = q.get('t');
  if (t != null && t.isNotEmpty) {
    final hm = t.split(':');
    input.hour = jsInt(hm[0]);
    final m = hm.length > 1 ? jsInt(hm[1]) : null;
    input.minute = (m == null || m == 0) ? 0 : m;
  } else if (q.get('gio') != null) {
    input.hourChi = jsInt(q.get('gio'));
  }
  final xem = q.get('xem');
  if (xem != null && xem.isNotEmpty) input.viewYear = jsInt(xem);
  if (q.get('ty') == 'giu') input.lateZiRule = 'same_day';
  final nr = q.get('nr');
  if (nr == 'current' || nr == 'next') input.leapMonthRule = nr;
  return input;
}
