// Port của backend/src/engine/birth.ts.
// Chuẩn hóa thông tin ngày sinh dùng chung cho mọi công cụ (kể cả công cụ không cần giờ sinh).
import '../js.dart';
import 'birth_input.dart';
import 'constants.dart';
import 'lunar.dart';

/// Ngày dương {day, month, year, hour?, minute?} (giờ/phút bỏ khóa khi null, như undefined của TS).
class SolarDate {
  final int day, month, year;
  final int? hour, minute;
  const SolarDate({required this.day, required this.month, required this.year, this.hour, this.minute});

  Map<String, dynamic> toJson() => {
        'day': day,
        'month': month,
        'year': year,
        if (hour != null) 'hour': hour,
        if (minute != null) 'minute': minute,
      };
}

/// Can chi {year, month, day, hour}; hour null nếu không rõ giờ (JSON null).
class CanChi {
  final String year, month, day;
  final String? hour;
  const CanChi({required this.year, required this.month, required this.day, this.hour});
  Map<String, dynamic> toJson() => {'year': year, 'month': month, 'day': day, 'hour': hour};
}

class ResolvedBirth {
  /// Ngày dương lịch người dùng sinh (trước khi xét giờ Tý muộn).
  final SolarDate solar;

  /// Ngày âm lịch dùng để tính (đã xét giờ Tý muộn nếu có).
  final LunarDate lunar;

  /// Giờ địa chi 0–11, null nếu không rõ giờ sinh.
  final int? hourChi;

  /// Julian day number của ngày dùng để tính can chi ngày.
  final int jd;
  final int yearCan, yearChi;
  final CanChi canChi;
  final List<String> notes;

  ResolvedBirth({
    required this.solar,
    required this.lunar,
    required this.hourChi,
    required this.jd,
    required this.yearCan,
    required this.yearChi,
    required this.canChi,
    required this.notes,
  });

  Map<String, dynamic> toJson() => {
        'solar': solar.toJson(),
        'lunar': lunar.toJson(),
        'hourChi': hourChi,
        'jd': jd,
        'yearCan': yearCan,
        'yearChi': yearChi,
        'canChi': canChi.toJson(),
        'notes': notes,
      };
}

int canOfYear(int y) => (((y + 6) % 10) + 10) % 10;
int chiOfYear(int y) => mod12(y + 8);
String canChiOfYear(int y) => '${CAN[canOfYear(y)]} ${CHI[chiOfYear(y)]}';

/// JS: Math.floor((hour + 1) / 2) % 12 (giữ dấu với giờ âm).
int hourToChi(int hour) => jsRem(((hour + 1) / 2).floor(), 12).toInt();

/// Can/chi của ngày theo JDN: (can, chi).
({int can, int chi}) dayCanChi(int jd) => (can: jsRem(jd + 9, 10).toInt(), chi: jsRem(jd + 1, 12).toInt());

bool hasHour(BirthInput input) => input.hour != null || (input.hourChi != null && input.hourChi! >= 0);

/// JS `new Date(y, m - 1, d).getMonth() === m - 1` (Date tự tràn ngày/tháng; năm 0–99 hiểu là 1900–1999).
bool _validSolar(int d, int m, int y) => DateTime.utc(y >= 0 && y <= 99 ? y + 1900 : y, m, d).month == m;

/// Ném JsError (như `throw new Error` của TS) khi ngày không tồn tại.
ResolvedBirth resolveBirth(BirthInput input) {
  final notes = <String>[];
  int sd, sm, sy;
  if (input.calendar == 'solar') {
    sd = input.day;
    sm = input.month;
    sy = input.year;
    if (!_validSolar(sd, sm, sy)) throw JsError('Tháng $sm/$sy không có ngày $sd');
  } else {
    final s = lunarToSolar(input.day, input.month, input.year, input.leapMonth == true);
    if (s == null) throw JsError('Năm ${input.year} không có tháng ${input.month} nhuận');
    sd = s[0];
    sm = s[1];
    sy = s[2];
    final back = solarToLunar(sd, sm, sy);
    if (back.day != input.day) throw JsError('Tháng ${input.month} âm lịch năm ${input.year} không có ngày ${input.day}');
  }
  int? hourChi;
  var jd = jdFromDate(sd, sm, sy);
  if (input.hour != null) {
    hourChi = hourToChi(input.hour!);
    if (input.hour == 23 && (input.lateZiRule ?? 'next_day') == 'next_day') {
      jd += 1;
      notes.add('Sinh sau 23:00 (giờ Tý muộn): ngày âm được tính sang ngày hôm sau.');
    }
  } else if (input.hourChi != null && input.hourChi! >= 0) {
    hourChi = input.hourChi;
  }
  final dd = jdToDate(jd);
  final lunar = solarToLunar(dd[0], dd[1], dd[2]);
  final yearCan = canOfYear(lunar.year);
  final yearChi = chiOfYear(lunar.year);
  final mCan = (yearCan * 2 + 2 + (lunar.month - 1)) % 10;
  final d = dayCanChi(jd);
  return ResolvedBirth(
    solar: SolarDate(day: sd, month: sm, year: sy, hour: input.hour, minute: input.minute),
    lunar: lunar,
    hourChi: hourChi,
    jd: jd,
    yearCan: yearCan,
    yearChi: yearChi,
    canChi: CanChi(
      year: '${CAN[yearCan]} ${CHI[yearChi]}',
      month: '${CAN[mCan]} ${CHI[mod12(lunar.month + 1)]}',
      day: '${CAN[d.can]} ${CHI[d.chi]}',
      hour: hourChi == null ? null : '${CAN[((d.can % 5) * 2 + hourChi) % 10]} ${CHI[hourChi]}',
    ),
    notes: notes,
  );
}
