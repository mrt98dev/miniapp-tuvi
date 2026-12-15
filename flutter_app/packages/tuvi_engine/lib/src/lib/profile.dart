// Port của backend/src/lib/profile.ts.
import '../engine/birth_input.dart';
import '../js.dart';

class Profile {
  String id, name, gender, calendar;
  int day, month, year;
  bool? leapMonth;
  int? hour, minute, hourChi;
  String? relation;
  int createdAt;

  Profile({
    required this.id,
    required this.name,
    required this.gender,
    required this.calendar,
    required this.day,
    required this.month,
    required this.year,
    this.leapMonth,
    this.hour,
    this.minute,
    this.hourChi,
    this.relation,
    required this.createdAt,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'gender': gender,
        'calendar': calendar,
        'day': day,
        'month': month,
        'year': year,
        if (leapMonth != null) 'leapMonth': leapMonth,
        if (hour != null) 'hour': hour,
        if (minute != null) 'minute': minute,
        if (hourChi != null) 'hourChi': hourChi,
        if (relation != null) 'relation': relation,
        'createdAt': createdAt,
      };
}

BirthInput profileToBirthInput(Profile p) {
  final input = BirthInput(name: p.name, gender: p.gender, calendar: p.calendar, day: p.day, month: p.month, year: p.year);
  if (p.leapMonth == true) input.leapMonth = true;
  if (p.hour != null) {
    input.hour = p.hour;
    input.minute = p.minute ?? 0;
  } else if (p.hourChi != null && p.hourChi! >= 0) {
    input.hourChi = p.hourChi;
  }
  return input;
}

int? _int(Object? v, int min, int max) {
  // Khóa thiếu (undefined trong TS) → Number(undefined) = NaN → không hợp lệ. Không dùng jsInt(null) = 0.
  if (v == null) return null;
  final n = jsInt(v);
  return n != null && n >= min && n <= max ? n : null;
}

String _cut(String s, int n) => s.length > n ? s.substring(0, n) : s;

/// Kiểm tra hồ sơ (dữ liệu lưu trên máy); null nếu sai định dạng.
Profile? sanitizeProfile(Object? v) {
  if (v is! Map) return null;
  final day = _int(v['day'], 1, 31);
  final month = _int(v['month'], 1, 12);
  final year = _int(v['year'], 1800, 2200);
  if (day == null || month == null || year == null) return null;
  if (v['gender'] != 'nam' && v['gender'] != 'nu') return null;
  final id = _cut('${v['id'] ?? ''}', 64);
  final p = Profile(
    id: id.isNotEmpty ? id : 'p${Clock.nowMs()}',
    name: _cut('${v['name'] ?? ''}', 60),
    gender: v['gender'] as String,
    calendar: v['calendar'] == 'lunar' ? 'lunar' : 'solar',
    day: day,
    month: month,
    year: year,
    relation: _cut('${v['relation'] ?? 'Bản thân'}', 40),
    createdAt: _int(v['createdAt'], 0, 9000000000000000) ?? Clock.nowMs(),
  );
  if (v['leapMonth'] == true) p.leapMonth = true;
  final hour = _int(v['hour'], 0, 23);
  if (hour != null) {
    p.hour = hour;
    p.minute = _int(v['minute'], 0, 59) ?? 0;
  } else {
    final hc = _int(v['hourChi'], 0, 11);
    if (hc != null) p.hourChi = hc;
  }
  return p;
}

List<Profile> sanitizeProfiles(Object? v, {int max = 50}) {
  if (v is! List) return [];
  return v.take(max).map(sanitizeProfile).whereType<Profile>().toList();
}
