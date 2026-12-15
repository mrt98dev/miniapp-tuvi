// Thông tin ngày sinh và cách mã hóa vào query string (giống app/src/lib/params.ts).
import '../core/api.dart';

const kCan = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const kChi = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const kConGiap = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
const kGioRanges = [
  '23:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59', '07:00–08:59', '09:00–10:59',
  '11:00–12:59', '13:00–14:59', '15:00–16:59', '17:00–18:59', '19:00–20:59', '21:00–22:59',
];

String _p2(int n) => n.toString().padLeft(2, '0');
final kGioLabels = [
  for (var i = 0; i < 12; i++) '${kChi[i]} (${_p2((i * 2 + 23) % 24)}:00–${_p2((i * 2 + 1) % 24)}:00)',
];

class BirthInput {
  String? name;
  String gender; // 'nam' | 'nu'
  String calendar; // 'solar' | 'lunar'
  int day, month, year;
  bool leapMonth;
  int? hour, minute, hourChi, viewYear;
  String? lateZiRule, leapMonthRule;

  BirthInput({
    this.name,
    this.gender = 'nam',
    this.calendar = 'solar',
    required this.day,
    required this.month,
    required this.year,
    this.leapMonth = false,
    this.hour,
    this.minute,
    this.hourChi,
    this.viewYear,
    this.lateZiRule,
    this.leapMonthRule,
  });

  BirthInput copyWith({int? viewYear}) => BirthInput(
        name: name,
        gender: gender,
        calendar: calendar,
        day: day,
        month: month,
        year: year,
        leapMonth: leapMonth,
        hour: hour,
        minute: minute,
        hourChi: hourChi,
        viewYear: viewYear ?? this.viewYear,
        lateZiRule: lateZiRule,
        leapMonthRule: leapMonthRule,
      );

  /// Canh giờ (0..11) hoặc -1 nếu không rõ.
  int get chiIndex => hourChi ?? (hour != null ? ((hour! + 1) ~/ 2) % 12 : -1);

  /// Dạng JSON giống BirthInput của engine (`/api/birth/check`, onboard…).
  Map<String, dynamic> toJson() => {
        if (name != null && name!.isNotEmpty) 'name': name,
        'gender': gender,
        'calendar': calendar,
        'day': day,
        'month': month,
        'year': year,
        if (leapMonth) 'leapMonth': true,
        if (hour != null) 'hour': hour,
        if (hour != null) 'minute': minute ?? 0,
        if (hour == null && hourChi != null && hourChi! >= 0) 'hourChi': hourChi,
        if (viewYear != null) 'viewYear': viewYear,
      };

  /// Mã hóa vào query string (n, c, d, nhuan, t|gio, g, xem, ty, nr).
  Map<String, String> toQuery() {
    final q = <String, String>{};
    if (name != null && name!.isNotEmpty) q['n'] = name!;
    q['c'] = calendar == 'lunar' ? 'am' : 'duong';
    q['d'] = '$year-$month-$day';
    if (leapMonth) q['nhuan'] = '1';
    if (hour != null) {
      q['t'] = '$hour:${_p2(minute ?? 0)}';
    } else if (hourChi != null && hourChi! >= 0) {
      q['gio'] = '$hourChi';
    }
    q['g'] = gender;
    if (viewYear != null) q['xem'] = '$viewYear';
    if (lateZiRule == 'same_day') q['ty'] = 'giu';
    if (leapMonthRule != null && leapMonthRule != 'split_15') q['nr'] = leapMonthRule!;
    return q;
  }

  String encode() => Uri(queryParameters: toQuery()).query;

  static BirthInput? decode(String qs) => fromQuery(Uri.splitQueryString(qs));

  static BirthInput? fromQuery(Map<String, String> q, {String prefix = ''}) {
    String? get(String k) => q['$prefix$k'];
    final d = get('d');
    final g = get('g');
    if (d == null || (g != 'nam' && g != 'nu')) return null;
    final parts = d.split('-').map(int.tryParse).toList();
    if (parts.length != 3 || parts.any((x) => x == null || x == 0)) return null;
    final i = BirthInput(calendar: get('c') == 'am' ? 'lunar' : 'solar', year: parts[0]!, month: parts[1]!, day: parts[2]!, gender: g!);
    final n = get('n');
    if (n != null && n.isNotEmpty) i.name = n;
    if (get('nhuan') == '1') i.leapMonth = true;
    final t = get('t');
    if (t != null) {
      final hm = t.split(':');
      i.hour = int.tryParse(hm[0]);
      i.minute = hm.length > 1 ? int.tryParse(hm[1]) ?? 0 : 0;
    } else if (get('gio') != null) {
      i.hourChi = int.tryParse(get('gio')!);
    }
    final xem = get('xem');
    if (xem != null) i.viewYear = int.tryParse(xem);
    if (get('ty') == 'giu') i.lateZiRule = 'same_day';
    final nr = get('nr');
    if (nr == 'current' || nr == 'next') i.leapMonthRule = nr;
    return i;
  }

  /// Dòng tóm tắt "An · Nam · 12/5/1995, giờ Mão (05:00–06:59)".
  String summary() {
    final d = '$day/$month${leapMonth ? ' nhuận' : ''}/$year${calendar == 'lunar' ? ' (âm lịch)' : ''}';
    String h = '';
    if (hour != null) {
      h = ', ${_p2(hour!)}:${_p2(minute ?? 0)}';
    } else if (hourChi != null && hourChi! >= 0) {
      h = ', giờ ${kChi[hourChi!]} (${kGioRanges[hourChi!]})';
    }
    return '${name != null && name!.isNotEmpty ? '$name · ' : ''}${gender == 'nam' ? 'Nam' : 'Nữ'} · $d$h';
  }

  // ---- Ngày sinh gần nhất (tự điền ở công cụ khác) ----
  static const _lastKey = 'tuvi.lastInput.v1';
  static BirthInput? loadLast() {
    final s = Store.getString(_lastKey);
    return s == null ? null : decode(s);
  }

  void saveLast() => Store.setString(_lastKey, encode());
}

/// Lịch sử lá số đã xem (giống loadHistory ở mini-app).
class ChartHistory {
  static const _key = 'tuvi.history.v1';

  static String _norm(String qs) {
    final q = Map<String, String>.from(Uri.splitQueryString(qs))..remove('xem');
    return Uri(queryParameters: q).query;
  }

  static List<Map<String, dynamic>> load() {
    final list = Store.getJson(_key);
    if (list is! List) return [];
    final seen = <String>{};
    return [
      for (final h in list.whereType<Map>())
        if (seen.add(_norm('${h['qs']}'))) Map<String, dynamic>.from(h),
    ];
  }

  static void save(String qs, String label) {
    final list = load().where((h) => _norm('${h['qs']}') != _norm(qs)).toList();
    list.insert(0, {'qs': _norm(qs), 'label': label, 'at': DateTime.now().millisecondsSinceEpoch});
    Store.setJson(_key, list.take(12).toList());
  }

  static void remove(String qs) => Store.setJson(_key, load().where((h) => _norm('${h['qs']}') != _norm(qs)).toList());
}
