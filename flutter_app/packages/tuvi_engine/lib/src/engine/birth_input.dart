// BirthInput (backend/src/engine/chart.ts) — tách riêng để mọi module dùng chung.

class BirthInput {
  String? name;

  /// 'solar' | 'lunar'
  String calendar;
  int year, month, day;
  bool? leapMonth;
  int? hour, minute;

  /// 0 = Tý … 11 = Hợi.
  int? hourChi;

  /// 'nam' | 'nu'
  String gender;
  int? viewYear;

  /// 'next_day' | 'same_day'
  String? lateZiRule;

  /// 'split_15' | 'current' | 'next'
  String? leapMonthRule;

  BirthInput({
    this.name,
    required this.calendar,
    required this.year,
    required this.month,
    required this.day,
    this.leapMonth,
    this.hour,
    this.minute,
    this.hourChi,
    required this.gender,
    this.viewYear,
    this.lateZiRule,
    this.leapMonthRule,
  });

  BirthInput copy() => BirthInput(
        name: name,
        calendar: calendar,
        year: year,
        month: month,
        day: day,
        leapMonth: leapMonth,
        hour: hour,
        minute: minute,
        hourChi: hourChi,
        gender: gender,
        viewYear: viewYear,
        lateZiRule: lateZiRule,
        leapMonthRule: leapMonthRule,
      );

  /// Như JSON.stringify của object TS (bỏ trường undefined). Thứ tự khóa theo decodeInput (lib/params.ts),
  /// nguồn BirthInput phổ biến nhất (req.input).
  Map<String, dynamic> toJson() => {
        'calendar': calendar,
        'year': year,
        'month': month,
        'day': day,
        'gender': gender,
        if (name != null) 'name': name,
        if (leapMonth != null) 'leapMonth': leapMonth,
        if (hour != null) 'hour': hour,
        if (minute != null) 'minute': minute,
        if (hourChi != null) 'hourChi': hourChi,
        if (viewYear != null) 'viewYear': viewYear,
        if (lateZiRule != null) 'lateZiRule': lateZiRule,
        if (leapMonthRule != null) 'leapMonthRule': leapMonthRule,
      };

  static BirthInput? fromJson(Object? v) {
    if (v is! Map) return null;
    int? i(Object? x) => x is num && x == x.truncate() ? x.toInt() : null;
    final y = i(v['year']), m = i(v['month']), d = i(v['day']);
    if (y == null || m == null || d == null) return null;
    return BirthInput(
      name: v['name'] as String?,
      calendar: v['calendar'] == 'lunar' ? 'lunar' : 'solar',
      year: y,
      month: m,
      day: d,
      leapMonth: v['leapMonth'] as bool?,
      hour: i(v['hour']),
      minute: i(v['minute']),
      hourChi: i(v['hourChi']),
      gender: v['gender'] == 'nu' ? 'nu' : 'nam',
      viewYear: i(v['viewYear']),
      lateZiRule: v['lateZiRule'] as String?,
      leapMonthRule: v['leapMonthRule'] as String?,
    );
  }
}
