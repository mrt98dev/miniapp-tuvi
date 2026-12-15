// Port của backend/src/tools/doisong/countdown.ts.
// Đếm ngược tới các ngày lễ (dương/âm lịch), sinh nhật và sự kiện tự thêm.
// Ngày giờ: DateTime UTC coi như giờ Việt Nam (như Clock.nowVN()); `new Date(y, m, d)` → DateTime.utc(y, m + 1, d).
// ignore_for_file: constant_identifier_names
import 'dart:math' as math;

import '../../engine/birth.dart' show resolveBirth;
import '../../engine/lunar.dart';
import '../../js.dart';
import '../../lib/profile.dart';

class CountEvent {
  final String id, name, icon;

  /// 0 giờ ngày sự kiện (giờ VN).
  final DateTime date;

  /// Mô tả ngày, vd. "Mùng 1 tháng Giêng âm lịch".
  final String note;

  /// 'le' | 'sinh-nhat' | 'custom'
  final String kind;
  const CountEvent(this.id, this.name, this.icon, this.date, this.note, this.kind);
}

class CustomEvent {
  final String id, name;

  /// 'solar' | 'lunar'
  final String calendar;
  final int day, month;

  /// Chỉ dùng cho sự kiện dương lịch một lần; null = lặp hằng năm.
  int? year;
  CustomEvent(this.id, this.name, this.calendar, this.day, this.month, [this.year]);
}

DateTime startOfDay(DateTime d) => DateTime.utc(d.year, d.month, d.day);
int _daysInMonth(int y, int m) => DateTime.utc(y, m + 1, 0).day;

/// Lần tới (tính cả hôm nay) của ngày dương lịch lặp hằng năm; 29/2 rơi về 28/2 ở năm thường.
DateTime nextSolar(int day, int month, DateTime from) {
  final today = startOfDay(from);
  for (var y = from.year;; y++) {
    final d = DateTime.utc(y, month, math.min(day, _daysInMonth(y, month)));
    if (!d.isBefore(today)) return d;
  }
}

/// Lần tới (tính cả hôm nay) của ngày âm lịch lặp hằng năm; ngày 30 rơi về 29 nếu tháng thiếu.
DateTime nextLunar(int day, int month, DateTime from) {
  final today = startOfDay(from);
  final ly = solarToLunar(from.day, from.month, from.year).year;
  for (var y = ly - 1; y <= ly + 2; y++) {
    final len = lunarMonthLength(month, y, false);
    if (len == 0) continue;
    final s = lunarToSolar(math.min(day, len), month, y, false);
    if (s == null) continue;
    final d = DateTime.utc(s[2], s[1], s[0]);
    if (!d.isBefore(today)) return d;
  }
  throw JsError('Không tính được ngày âm lịch');
}

class Remaining {
  final bool past;
  final int totalMs, days, hours, minutes, seconds;
  const Remaining(this.past, this.totalMs, this.days, this.hours, this.minutes, this.seconds);
  Map<String, dynamic> toJson() =>
      {'past': past, 'totalMs': totalMs, 'days': days, 'hours': hours, 'minutes': minutes, 'seconds': seconds};
}

Remaining remaining(DateTime target, DateTime now) {
  final totalMs = target.millisecondsSinceEpoch - now.millisecondsSinceEpoch;
  final s = totalMs.abs() ~/ 1000;
  return Remaining(totalMs < 0, totalMs, s ~/ 86400, (s % 86400) ~/ 3600, (s % 3600) ~/ 60, s % 60);
}

/// Số ngày lịch còn lại (0 = hôm nay).
int daysUntil(DateTime target, DateTime now) =>
    jsRound((startOfDay(target).millisecondsSinceEpoch - startOfDay(now).millisecondsSinceEpoch) / 86400000);

const List<String> _LUNAR_MONTH_NAME = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
String lunarDayLabel(int d, int m) => '${d <= 10 ? 'Mùng $d' : d == 15 ? 'Rằm' : 'Ngày $d'} tháng ${_LUNAR_MONTH_NAME[m]} âm lịch';

const List<(String, String, String, int, int)> _LUNAR_HOLIDAYS = [
  ('tet', 'Tết Nguyên Đán', '🧧', 1, 1),
  ('via-than-tai', 'Vía Thần Tài', '💰', 10, 1),
  ('ram-gieng', 'Rằm tháng Giêng', '🏮', 15, 1),
  ('gio-to', 'Giỗ Tổ Hùng Vương', '🏯', 10, 3),
  ('phat-dan', 'Lễ Phật Đản', '🪷', 15, 4),
  ('doan-ngo', 'Tết Đoan Ngọ', '🍑', 5, 5),
  ('vu-lan', 'Lễ Vu Lan', '🌹', 15, 7),
  ('trung-thu', 'Tết Trung Thu', '🥮', 15, 8),
  ('ong-tao', 'Ông Công ông Táo', '🐟', 23, 12),
];

const List<(String, String, String, int, int)> _SOLAR_HOLIDAYS = [
  ('tet-duong', 'Tết Dương lịch', '🎆', 1, 1),
  ('valentine', 'Lễ Tình nhân', '💝', 14, 2),
  ('8-3', 'Quốc tế Phụ nữ', '💐', 8, 3),
  ('30-4', 'Giải phóng miền Nam', '🇻🇳', 30, 4),
  ('1-5', 'Quốc tế Lao động', '🛠', 1, 5),
  ('1-6', 'Quốc tế Thiếu nhi', '🎈', 1, 6),
  ('2-9', 'Quốc khánh', '🇻🇳', 2, 9),
  ('20-10', 'Phụ nữ Việt Nam', '🌷', 20, 10),
  ('20-11', 'Nhà giáo Việt Nam', '📚', 20, 11),
  ('noel', 'Giáng sinh', '🎄', 25, 12),
];

int _byDate(CountEvent a, CountEvent b) => a.date.millisecondsSinceEpoch - b.date.millisecondsSinceEpoch;

List<CountEvent> holidayEvents(DateTime now) => stableSort([
      for (final (id, name, icon, d, m) in _LUNAR_HOLIDAYS) CountEvent(id, name, icon, nextLunar(d, m, now), lunarDayLabel(d, m), 'le'),
      for (final (id, name, icon, d, m) in _SOLAR_HOLIDAYS)
        CountEvent(id, name, icon, nextSolar(d, m, now), '$d/$m dương lịch', 'le'),
    ], _byDate);

List<CountEvent> birthdayEvents(Profile p, DateTime now) {
  final b = resolveBirth(profileToBirthInput(p));
  final solar = nextSolar(b.solar.day, b.solar.month, now);
  final lunar = nextLunar(b.lunar.day, b.lunar.month, now);
  return [
    CountEvent('sn-duong-${p.id}', 'Sinh nhật ${p.name}', '🎂', solar,
        '${b.solar.day}/${b.solar.month} dương lịch · tròn ${solar.year - b.solar.year} tuổi', 'sinh-nhat'),
    CountEvent('sn-am-${p.id}', 'Sinh nhật âm lịch ${p.name}', '🌙', lunar, lunarDayLabel(b.lunar.day, b.lunar.month), 'sinh-nhat'),
  ];
}

CountEvent customToEvent(CustomEvent c, DateTime now) {
  final y = c.year;
  final date = c.calendar == 'lunar'
      ? nextLunar(c.day, c.month, now)
      : y != null && y != 0
          ? DateTime.utc(y, c.month, c.day)
          : nextSolar(c.day, c.month, now);
  final note = c.calendar == 'lunar'
      ? '${lunarDayLabel(c.day, c.month)}, hằng năm'
      : y != null && y != 0
          ? '${c.day}/${c.month}/$y'
          : '${c.day}/${c.month} dương lịch, hằng năm';
  return CountEvent(c.id, c.name, '⭐', date, note, 'custom');
}
