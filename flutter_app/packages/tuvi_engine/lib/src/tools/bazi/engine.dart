// Port của backend/src/tools/bazi/engine.ts.
// Engine Bát tự tứ trụ (Four Pillars) — giờ Việt Nam (UTC+7).
// Trụ năm đổi tại Lập Xuân (kinh độ mặt trời 315°), trụ tháng theo 12 tiết.
// Kiểu Hanh / TenGod / GodGroup / GodRole / PillarKey / RelationKind của TS là String trong Dart.
// ignore_for_file: constant_identifier_names, non_constant_identifier_names
import 'dart:math' as math;

import '../../engine/birth.dart' show SolarDate, resolveBirth;
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../engine/lunar.dart';
import '../../js.dart';

export '../../engine/constants.dart' show CAN, CHI;

const int TZ = 7;
const List<String> HANH_LIST = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];

/// JS `x % n` cho số thực (fmod, cùng dấu với x).
double _fm(num x, num n) => x.toDouble().remainder(n);

/// JS `((x % n) + n) % n` cho số thực.
double _pm(num x, num n) => _fm(_fm(x, n) + n, n);

// ---------------------------------------------------------------- cơ bản
String canHanh(int can) => HANH_LIST[can ~/ 2];
const List<String> CHI_HANH_BZ = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
String chiHanh(int chi) => CHI_HANH_BZ[chi];
bool isYang(int can) => can % 2 == 0;

/// Hành sinh ra h (mẹ).
String parentOf(String h) => HANH_LIST.firstWhere((x) => SINH[x] == h);

/// Hành khắc h.
String controllerOf(String h) => HANH_LIST.firstWhere((x) => KHAC[x] == h);
String canChiName(int can, int chi) => '${CAN[can]} ${CHI[chi]}';

// ---------------------------------------------------------------- tàng can
/// Tàng can theo địa chi: [can chính, can trung, can dư].
const List<List<int>> TANG_CAN = [
  [9], // Tý: Quý
  [5, 9, 7], // Sửu: Kỷ Quý Tân
  [0, 2, 4], // Dần: Giáp Bính Mậu
  [1], // Mão: Ất
  [4, 1, 9], // Thìn: Mậu Ất Quý
  [2, 4, 6], // Tỵ: Bính Mậu Canh
  [3, 5], // Ngọ: Đinh Kỷ
  [5, 3, 1], // Mùi: Kỷ Đinh Ất
  [6, 8, 4], // Thân: Canh Nhâm Mậu
  [7], // Dậu: Tân
  [4, 7, 3], // Tuất: Mậu Tân Đinh
  [8, 0], // Hợi: Nhâm Giáp
];
const Map<int, List<double>> _HIDDEN_WEIGHTS = {
  1: [1],
  2: [0.7, 0.3],
  3: [0.6, 0.3, 0.1],
};
const List<String> _ROLES = ['chính', 'trung', 'dư'];

// ---------------------------------------------------------------- thập thần
/// Thập thần của can `s` so với nhật chủ `dm`.
String tenGod(int dm, int s) {
  final a = canHanh(dm);
  final b = canHanh(s);
  final same = isYang(dm) == isYang(s);
  if (a == b) return same ? 'Tỷ Kiên' : 'Kiếp Tài';
  if (SINH[a] == b) return same ? 'Thực Thần' : 'Thương Quan';
  if (KHAC[a] == b) return same ? 'Thiên Tài' : 'Chính Tài';
  if (KHAC[b] == a) return same ? 'Thất Sát' : 'Chính Quan';
  return same ? 'Thiên Ấn' : 'Chính Ấn';
}

/// Hành tương ứng với từng nhóm thập thần, theo hành nhật chủ (khóa theo thứ tự TS).
Map<String, String> groupHanh(String dmHanh) => {
      'Tỷ Kiếp': dmHanh,
      'Thực Thương': SINH[dmHanh]!,
      'Tài': KHAC[dmHanh]!,
      'Quan Sát': controllerOf(dmHanh),
      'Ấn': parentOf(dmHanh),
    };

String groupOfHanh(String dmHanh, String h) {
  final g = groupHanh(dmHanh);
  return g.keys.firstWhere((k) => g[k] == h);
}

// ---------------------------------------------------------------- trường sinh
const List<String> TRUONG_SINH_12 = [
  'Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', //
  'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng',
];

/// Cung khởi Trường Sinh của 10 can (dương thuận, âm nghịch).
const List<int> _TS_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
String truongSinh(int can, int chi) {
  final s = _TS_START[can];
  return TRUONG_SINH_12[isYang(can) ? mod12(chi - s) : mod12(s - chi)];
}

// ---------------------------------------------------------------- tiết khí
const List<String> TIET_NAMES = [
  'Lập Xuân', 'Kinh Trập', 'Thanh Minh', 'Lập Hạ', 'Mang Chủng', 'Tiểu Thử', //
  'Lập Thu', 'Bạch Lộ', 'Hàn Lộ', 'Lập Đông', 'Đại Tuyết', 'Tiểu Hàn',
];
double _wrap180(double x) {
  var v = _pm(x, 360);
  if (v > 180) v -= 360;
  return v;
}

const double _DAYS_PER_DEG = 365.2422 / 360;

/// Kinh độ biểu kiến của mặt trời: dựa trên sunLongitudeDeg (kinh độ hình học),
/// cộng hiệu chỉnh ΔT (≈ TT − UT), quang sai và chương động (Meeus, ch. 25).
double apparentSunLongitude(num jdUT) {
  final year = 2000 + (jdUT - 2451545) / 365.25;
  final u = year - 2000;
  final double dT = year >= 2005
      ? 62.92 + 0.32217 * u + 0.005589 * u * u
      : year >= 1950
          ? 29 + (year - 1950) * 0.62
          : 24;
  final jdTT = jdUT + math.min(dT, 200) / 86400;
  final T = (jdTT - 2451545) / 36525;
  final omega = ((125.04 - 1934.136 * T) * math.pi) / 180;
  return _pm(sunLongitudeDeg(jdTT) - 0.00569 - 0.00478 * math.sin(omega), 360);
}

/// Thời điểm (JD UT) mặt trời đạt kinh độ `target` gần nhất với `approxJd` (±12 ngày), tìm bằng chia đôi.
double findTermJd(num target, num approxJd) {
  var lo = approxJd - 12.0;
  var hi = approxJd + 12.0;
  double f(double jd) => _wrap180(apparentSunLongitude(jd) - target);
  for (var i = 0; i < 60; i++) {
    final mid = (lo + hi) / 2;
    if (f(mid) < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/// JD UT của tiết có kinh độ `deg` trong năm dương lịch `year` (theo xấp xỉ ngày Xuân phân 20/3).
double termInYear(num deg, int year) {
  final spring = jdFromDate(20, 3, year);
  var approx = spring + deg * _DAYS_PER_DEG;
  if (approx > jdFromDate(31, 12, year) + 1) approx -= 365.2422;
  return findTermJd(deg, approx);
}

/// Ngày giờ địa phương {day, month, year, hour, minute}.
class LocalTime {
  final int day, month, year, hour, minute;
  const LocalTime(this.day, this.month, this.year, this.hour, this.minute);
  Map<String, dynamic> toJson() => {'day': day, 'month': month, 'year': year, 'hour': hour, 'minute': minute};
}

/// Đổi JD UT → ngày giờ địa phương.
LocalTime jdToLocal(num jdUT, [num tz = TZ]) {
  final local = jdUT + 0.5 + tz / 24;
  final day = local.floor();
  var mins = jsRound((local - day) * 1440);
  var d = day;
  if (mins >= 1440) {
    mins -= 1440;
    d += 1;
  }
  final r = jdToDate(d);
  return LocalTime(r[0], r[1], r[2], mins ~/ 60, mins % 60);
}

/// Tiết (bội 30° lệch 15°) kế tiếp / trước đó so với thời điểm jd.
double _adjacentTiet(double jd, int dir) {
  final lam = apparentSunLongitude(jd);
  final k = (_pm(lam - 15, 360) / 30).floor();
  final target = dir == 1 ? (15 + 30 * (k + 1)) % 360 : (15 + 30 * k) % 360;
  final dist = dir == 1 ? _pm(target - lam, 360) : _pm(lam - target, 360);
  return findTermJd(target, jd + dir * dist * _DAYS_PER_DEG);
}

// ---------------------------------------------------------------- trụ theo thời điểm
/// Can tháng Dần theo ngũ hổ độn.
int danMonthCan(int yearCan) => ((yearCan % 5) * 2 + 2) % 10;

/// Can giờ Tý theo ngũ thử độn.
int tyHourCan(int dayCan) => ((dayCan % 5) * 2) % 10;
int hourToChi(int hour) => ((hour + 1) / 2).floor() % 12;

class YearMonth {
  final int baziYear;
  final List<int> year, month;
  final int monthIdx;
  final double lapXuanJd;
  const YearMonth(this.baziYear, this.year, this.month, this.monthIdx, this.lapXuanJd);
}

/// Năm, tháng theo tiết khí tại một thời điểm JD UT.
YearMonth yearMonthAt(double jdUT, int solarYear) {
  final lx = termInYear(315, solarYear);
  final by = jdUT < lx ? solarYear - 1 : solarYear;
  final yCan = mod(by + 6, 10);
  final yChi = mod12(by + 8);
  final lam = apparentSunLongitude(jdUT);
  final monthIdx = (_pm(lam - 315, 360) / 30).floor();
  final mCan = (danMonthCan(yCan) + monthIdx) % 10;
  final mChi = (2 + monthIdx) % 12;
  return YearMonth(by, [yCan, yChi], [mCan, mChi], monthIdx, lx);
}

List<int> dayPillarOfJdn(int jdn) => [(jdn + 9) % 10, (jdn + 1) % 12];

/// RawPillars & { jdUT, dayJdn } của TS.
class RawPillars {
  final List<int> year, month, day;
  final List<int>? hour;

  /// Chỉ số tháng tiết 0=Dần … 11=Sửu.
  final int monthIdx;
  final double lapXuanJd;
  final double jdUT;
  final int dayJdn;
  const RawPillars(this.year, this.month, this.day, this.hour, this.monthIdx, this.lapXuanJd, this.jdUT, this.dayJdn);
}

/// Tứ trụ của một thời điểm địa phương. hour = null → không có trụ giờ (dùng 12:00 để xét tiết).
/// lateZi: 'next_day' (mặc định) — 23:00–23:59 tính sang ngày hôm sau.
RawPillars pillarsAt(int day, int month, int year, [int? hour, int minute = 0, String lateZi = 'next_day']) {
  final jdUT = jdFromDateTime(day, month, year, hour ?? 12, hour == null ? 0 : minute, TZ);
  final ym = yearMonthAt(jdUT, year);
  var dayJdn = jdFromDate(day, month, year);
  if (hour == 23 && lateZi == 'next_day') dayJdn += 1;
  final dp = dayPillarOfJdn(dayJdn);
  List<int>? hp;
  if (hour != null) {
    final hc = hourToChi(hour);
    // Giờ Tý đêm giữ ngày cũ: can giờ vẫn khởi theo can ngày hôm sau.
    final baseCan = hour == 23 && lateZi == 'same_day' ? (dp[0] + 1) % 10 : dp[0];
    hp = [(tyHourCan(baseCan) + hc) % 10, hc];
  }
  return RawPillars(ym.year, ym.month, dp, hp, ym.monthIdx, ym.lapXuanJd, jdUT, dayJdn);
}

// ---------------------------------------------------------------- lá số
const Map<String, String> PILLAR_LABEL = {'year': 'Năm', 'month': 'Tháng', 'day': 'Ngày', 'hour': 'Giờ'};

class HiddenStem {
  final int can;
  final String name, hanh, role;
  final double weight;
  final String tenGod;
  const HiddenStem(this.can, this.name, this.hanh, this.role, this.weight, this.tenGod);
  Map<String, dynamic> toJson() =>
      {'can': can, 'name': name, 'hanh': hanh, 'role': role, 'weight': weight, 'tenGod': tenGod};
}

class Pillar {
  final String key, label;
  final int can, chi;
  final String canName, chiName, canHanh, chiHanh;
  final NapAm napAm;
  final List<HiddenStem> hidden;

  /// null với trụ ngày (chính là nhật chủ).
  final String? canTenGod;
  final String truongSinh;
  final List<String> thanSat;
  bool khongVong;
  Pillar({
    required this.key,
    required this.label,
    required this.can,
    required this.chi,
    required this.canName,
    required this.chiName,
    required this.canHanh,
    required this.chiHanh,
    required this.napAm,
    required this.hidden,
    required this.canTenGod,
    required this.truongSinh,
    required this.thanSat,
    required this.khongVong,
  });
  Map<String, dynamic> toJson() => {
        'key': key,
        'label': label,
        'can': can,
        'chi': chi,
        'canName': canName,
        'chiName': chiName,
        'canHanh': canHanh,
        'chiHanh': chiHanh,
        'napAm': napAm.toJson(),
        'hidden': [for (final h in hidden) h.toJson()],
        'canTenGod': canTenGod,
        'truongSinh': truongSinh,
        'thanSat': thanSat,
        'khongVong': khongVong,
      };
}

class Strength {
  final int score;
  final String level;
  final bool dacLenh, dacDia, dacThe;
  final String seasonState;
  final List<String> roots, helpers;
  final double supportRatio;
  const Strength({
    required this.score,
    required this.level,
    required this.dacLenh,
    required this.dacDia,
    required this.dacThe,
    required this.seasonState,
    required this.roots,
    required this.helpers,
    required this.supportRatio,
  });
  Map<String, dynamic> toJson() => {
        'score': score,
        'level': level,
        'dacLenh': dacLenh,
        'dacDia': dacDia,
        'dacThe': dacThe,
        'seasonState': seasonState,
        'roots': roots,
        'helpers': helpers,
        'supportRatio': supportRatio,
      };
}

class Gods {
  final String dung, hy, ky, cuu, nhan;
  final List<String> method;
  final String? dieuHau, dieuHauNote;
  const Gods(this.dung, this.hy, this.ky, this.cuu, this.nhan, this.method, this.dieuHau, this.dieuHauNote);
  Map<String, dynamic> toJson() => {
        'dung': dung,
        'hy': hy,
        'ky': ky,
        'cuu': cuu,
        'nhan': nhan,
        'method': method,
        'dieuHau': dieuHau,
        'dieuHauNote': dieuHauNote,
      };
}

class Relation {
  final String kind;
  final List<String> members;
  final String text;

  /// 'good' | 'bad' | 'mid'
  final String tone;
  const Relation(this.kind, this.members, this.text, this.tone);
  Map<String, dynamic> toJson() => {'kind': kind, 'members': members, 'text': text, 'tone': tone};
}

class ThanSat {
  final String name;
  final List<int> chi;
  final List<String> hits;
  const ThanSat(this.name, this.chi, this.hits);
  Map<String, dynamic> toJson() => {'name': name, 'chi': chi, 'hits': hits};
}

class LuckPillar {
  final int index, can, chi;
  final String name, napAm, tenGod, branchGod;
  final int ageFrom, fromYear, toYear;
  const LuckPillar({
    required this.index,
    required this.can,
    required this.chi,
    required this.name,
    required this.napAm,
    required this.tenGod,
    required this.branchGod,
    required this.ageFrom,
    required this.fromYear,
    required this.toYear,
  });
  Map<String, dynamic> toJson() => {
        'index': index,
        'can': can,
        'chi': chi,
        'name': name,
        'napAm': napAm,
        'tenGod': tenGod,
        'branchGod': branchGod,
        'ageFrom': ageFrom,
        'fromYear': fromYear,
        'toYear': toYear,
      };
}

class DaiVan {
  final bool forward;
  final double days;
  final int startYears, startMonths, startYear;
  final String termName;
  final LocalTime termLocal;
  final List<LuckPillar> pillars;
  const DaiVan({
    required this.forward,
    required this.days,
    required this.startYears,
    required this.startMonths,
    required this.startYear,
    required this.termName,
    required this.termLocal,
    required this.pillars,
  });
  Map<String, dynamic> toJson() => {
        'forward': forward,
        'days': days,
        'startYears': startYears,
        'startMonths': startMonths,
        'startYear': startYear,
        'termName': termName,
        'termLocal': termLocal.toJson(),
        'pillars': [for (final p in pillars) p.toJson()],
      };
}

class DayMasterInfo {
  final int can;
  final String name, hanh;
  final bool yang;
  const DayMasterInfo(this.can, this.name, this.hanh, this.yang);
  Map<String, dynamic> toJson() => {'can': can, 'name': name, 'hanh': hanh, 'yang': yang};
}

class BaziClock {
  final int hour, minute;
  const BaziClock(this.hour, this.minute);
  Map<String, dynamic> toJson() => {'hour': hour, 'minute': minute};
}

class BaziChart {
  final BirthInput input;
  final String name;

  /// 'nam' | 'nu'
  final String gender;
  final SolarDate solar;
  final LunarDate lunar;

  /// Năm can chi theo Lập Xuân (năm bát tự).
  final int baziYear;
  final bool hasHour;

  /// Giờ đồng hồ đã dùng để tính (có thể là giữa canh giờ).
  final BaziClock? clock;
  final List<Pillar> pillars;
  final DayMasterInfo dayMaster;

  /// Tổng hợp ngũ hành (can lộ = 1, mỗi chi = 1 chia theo tàng can). Khóa theo HANH_LIST.
  final Map<String, double> tally;
  final Map<String, int> tallyPct;
  final Strength strength;
  final Gods gods;
  final List<Relation> relations;
  final List<ThanSat> thanSat;
  final List<int> khongVong;
  final DaiVan daiVan;
  final List<String> notes;
  final int monthIdx;
  const BaziChart({
    required this.input,
    required this.name,
    required this.gender,
    required this.solar,
    required this.lunar,
    required this.baziYear,
    required this.hasHour,
    required this.clock,
    required this.pillars,
    required this.dayMaster,
    required this.tally,
    required this.tallyPct,
    required this.strength,
    required this.gods,
    required this.relations,
    required this.thanSat,
    required this.khongVong,
    required this.daiVan,
    required this.notes,
    required this.monthIdx,
  });
  Map<String, dynamic> toJson() => {
        'input': input.toJson(),
        'name': name,
        'gender': gender,
        'solar': solar.toJson(),
        'lunar': lunar.toJson(),
        'baziYear': baziYear,
        'hasHour': hasHour,
        'clock': clock?.toJson(),
        'pillars': [for (final p in pillars) p.toJson()],
        'dayMaster': dayMaster.toJson(),
        'tally': tally,
        'tallyPct': tallyPct,
        'strength': strength.toJson(),
        'gods': gods.toJson(),
        'relations': [for (final r in relations) r.toJson()],
        'thanSat': [for (final t in thanSat) t.toJson()],
        'khongVong': khongVong,
        'daiVan': daiVan.toJson(),
        'notes': notes,
        'monthIdx': monthIdx,
      };
}

List<HiddenStem> _hiddenOf(int chi, int dm) {
  final list = TANG_CAN[chi];
  final w = _HIDDEN_WEIGHTS[list.length]!;
  return [
    for (final (i, c) in list.indexed) HiddenStem(c, CAN[c], canHanh(c), _ROLES[i], w[i], tenGod(dm, c)),
  ];
}

/// Không vong (tuần không) của một trụ can chi.
List<int> khongVongOf(int can, int chi) {
  final startChi = mod12(chi - can); // chi của ngày Giáp đầu tuần
  return [mod12(startChi + 10), mod12(startChi + 11)];
}

// ---- thần sát
const List<List<int>> _THIEN_AT = [
  [1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3], //
];
const List<int> _VAN_XUONG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
int _group3(int chi) => [8, 0, 4].contains(chi)
    ? 0
    : [5, 9, 1].contains(chi)
        ? 1
        : [2, 6, 10].contains(chi)
            ? 2
            : 3;
const List<int> _DAO_HOA = [9, 6, 3, 0];
const List<int> _DICH_MA = [2, 11, 8, 5];
const List<int> _HOA_CAI = [4, 1, 10, 7];

const List<String> THAN_SAT_NAMES = ['Thiên Ất Quý Nhân', 'Văn Xương', 'Đào Hoa', 'Dịch Mã', 'Hoa Cái', 'Không Vong'];

({List<ThanSat> list, List<int> kv}) _computeThanSat(List<Pillar> pillars) {
  final y = pillars[0];
  final d = pillars[2];
  List<int> uniq(List<int> a) => a.toSet().toList();
  final defs = <(String, List<int>)>[
    ('Thiên Ất Quý Nhân', uniq([..._THIEN_AT[d.can], ..._THIEN_AT[y.can]])),
    ('Văn Xương', uniq([_VAN_XUONG[d.can], _VAN_XUONG[y.can]])),
    ('Đào Hoa', uniq([_DAO_HOA[_group3(y.chi)], _DAO_HOA[_group3(d.chi)]])),
    ('Dịch Mã', uniq([_DICH_MA[_group3(y.chi)], _DICH_MA[_group3(d.chi)]])),
    ('Hoa Cái', uniq([_HOA_CAI[_group3(y.chi)], _HOA_CAI[_group3(d.chi)]])),
  ];
  final kv = khongVongOf(d.can, d.chi);
  defs.add(('Không Vong', kv));
  final list = [
    for (final (name, chi) in defs)
      ThanSat(name, chi, [
        for (final p in pillars)
          if (chi.contains(p.chi) && !(name == 'Không Vong' && p.key == 'day')) p.key,
      ]),
  ];
  for (final s in list) {
    for (final k in s.hits) {
      final p = pillars.firstWhere((x) => x.key == k);
      p.thanSat.add(s.name);
      if (s.name == 'Không Vong') p.khongVong = true;
    }
  }
  return (list: list, kv: kv);
}

// ---- quan hệ can chi
const Map<String, String> _LUC_HOP_HANH = {'0-1': 'Thổ', '2-11': 'Mộc', '3-10': 'Hỏa', '4-9': 'Kim', '5-8': 'Thủy', '6-7': 'Hỏa'};
const List<(List<int>, String)> _TAM_HOP = [
  ([8, 0, 4], 'Thủy'),
  ([11, 3, 7], 'Mộc'),
  ([2, 6, 10], 'Hỏa'),
  ([5, 9, 1], 'Kim'),
];
const List<String> _NGU_HOP_HANH = ['Thổ', 'Kim', 'Thủy', 'Mộc', 'Hỏa'];
const List<(List<int>, String)> _HINH_GROUPS = [
  ([2, 5, 8], 'hình vô ân (Dần–Tỵ–Thân)'),
  ([1, 10, 7], 'hình trì thế (Sửu–Tuất–Mùi)'),
];
const List<int> _TU_HINH = [4, 6, 9, 11];

/// Node {key, can, chi} của TS.
class BzNode {
  final String key;
  final int can, chi;
  const BzNode(this.key, this.can, this.chi);
}

/// {kind, detail} của TS.
typedef KindDetail = ({String kind, String detail});

/// Quan hệ giữa hai địa chi (dùng cả cho lưu niên / đại vận).
List<KindDetail> branchRelations(int a, int b) {
  final out = <KindDetail>[];
  final key = (a <= b ? [a, b] : [b, a]).join('-');
  if (a != b && (a + b) % 12 == 1) out.add((kind: 'Lục hợp', detail: 'hợp hóa ${_LUC_HOP_HANH[key]}'));
  if (mod12(a - b) == 6) out.add((kind: 'Lục xung', detail: ''));
  if (a != b && (a + b) % 12 == 7) out.add((kind: 'Tương hại', detail: ''));
  if ((a == 0 && b == 3) || (a == 3 && b == 0)) out.add((kind: 'Tương hình', detail: 'hình vô lễ (Tý–Mão)'));
  for (final g in _HINH_GROUPS) {
    if (a != b && g.$1.contains(a) && g.$1.contains(b)) out.add((kind: 'Tương hình', detail: g.$2));
  }
  if (a == b && _TU_HINH.contains(a)) out.add((kind: 'Tự hình', detail: '${CHI[a]} gặp ${CHI[b]}'));
  for (final g in _TAM_HOP) {
    if (a != b && g.$1.contains(a) && g.$1.contains(b) && (g.$1[1] == a || g.$1[1] == b)) {
      out.add((kind: 'Bán hợp', detail: 'bán hợp ${g.$2} cục'));
    }
  }
  return out;
}

List<KindDetail> stemRelations(int a, int b) {
  final out = <KindDetail>[];
  if ((a - b).abs() == 5) out.add((kind: 'Thiên can ngũ hợp', detail: 'hợp hóa ${_NGU_HOP_HANH[math.min(a, b)]}'));
  if ((a - b).abs() == 6) out.add((kind: 'Thiên can tương xung', detail: ''));
  return out;
}

const Map<String, String> RELATION_TONE = {
  'Lục hợp': 'good', 'Tam hợp': 'good', 'Bán hợp': 'good', 'Thiên can ngũ hợp': 'good', //
  'Lục xung': 'bad', 'Thiên can tương xung': 'bad', 'Tương hình': 'bad', 'Tự hình': 'mid', 'Tương hại': 'mid',
};

List<Relation> computeRelations(List<BzNode> nodes) {
  final rels = <Relation>[];
  String lbl(String k) => PILLAR_LABEL[k]!.toLowerCase();
  // Tam hợp đủ bộ
  final fullTam = <int>{};
  for (final (gi, g) in _TAM_HOP.indexed) {
    final present = [
      for (final c in g.$1)
        () {
          for (final n in nodes) {
            if (n.chi == c) return n;
          }
          return null;
        }(),
    ];
    if (present.every((n) => n != null)) {
      fullTam.add(gi);
      rels.add(Relation(
        'Tam hợp',
        [for (final n in present) n!.key],
        '${g.$1.map((c) => CHI[c]).join(' – ')} tam hợp ${g.$2} cục',
        'good',
      ));
    }
  }
  for (var i = 0; i < nodes.length; i++) {
    for (var j = i + 1; j < nodes.length; j++) {
      final A = nodes[i];
      final B = nodes[j];
      final where = '(trụ ${lbl(A.key)} – trụ ${lbl(B.key)})';
      for (final r in branchRelations(A.chi, B.chi)) {
        if (r.kind == 'Bán hợp' &&
            _TAM_HOP.indexed.any((e) => fullTam.contains(e.$1) && e.$2.$1.contains(A.chi) && e.$2.$1.contains(B.chi))) {
          continue;
        }
        rels.add(Relation(r.kind, [A.key, B.key],
            '${CHI[A.chi]} – ${CHI[B.chi]}${r.detail.isNotEmpty ? ': ${r.detail}' : ''} $where', RELATION_TONE[r.kind]!));
      }
      for (final r in stemRelations(A.can, B.can)) {
        rels.add(Relation(r.kind, [A.key, B.key],
            '${CAN[A.can]} – ${CAN[B.can]}${r.detail.isNotEmpty ? ': ${r.detail}' : ''} $where', RELATION_TONE[r.kind]!));
      }
    }
  }
  return rels;
}

// ---- mùa & vượng suy
String seasonHanh(int monthChi) {
  if ([2, 3].contains(monthChi)) return 'Mộc';
  if ([5, 6].contains(monthChi)) return 'Hỏa';
  if ([8, 9].contains(monthChi)) return 'Kim';
  if ([11, 0].contains(monthChi)) return 'Thủy';
  return 'Thổ';
}

String seasonState(String h, int monthChi) {
  final v = seasonHanh(monthChi);
  if (h == v) return 'Vượng';
  if (SINH[v] == h) return 'Tướng';
  if (SINH[h] == v) return 'Hưu';
  if (KHAC[h] == v) return 'Tù';
  return 'Tử';
}

String levelOf(int score) {
  if (score >= 62) return 'Vượng';
  if (score >= 54) return 'Hơi vượng';
  if (score >= 46) return 'Trung hòa';
  if (score >= 38) return 'Hơi nhược';
  return 'Nhược';
}

Map<String, double> _emptyTally() => {'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0};
double _r2(double x) => jsRound(x * 100) / 100;

Strength _computeStrength(List<Pillar> pillars) {
  final dm = pillars[2].can;
  final E = canHanh(dm);
  final P = parentOf(E);
  final monthChi = pillars[1].chi;
  final t = _emptyTally();
  for (final p in pillars) {
    if (p.key != 'day') t[p.canHanh] = t[p.canHanh]! + 1;
    final f = p.key == 'month'
        ? 2.5
        : p.key == 'day'
            ? 1.2
            : 1;
    for (final h in p.hidden) {
      t[h.hanh] = t[h.hanh]! + h.weight * f;
    }
  }
  final total = HANH_LIST.fold<double>(0, (s, h) => s + t[h]!);
  final support = t[E]! + t[P]!;
  final ratio = support / total;
  final score = math.max(3, math.min(97, jsRound(50 + (ratio - 0.39) * 120)));
  final mainMonth = canHanh(TANG_CAN[monthChi][0]);
  final roots = [
    for (final p in pillars)
      if (p.hidden.any((h) => h.hanh == E)) '${PILLAR_LABEL[p.key]} (${p.chiName})',
  ];
  final helpers = [
    for (final p in pillars)
      if (p.key != 'day' && (p.canHanh == E || p.canHanh == P)) '${PILLAR_LABEL[p.key]} (${p.canName})',
  ];
  return Strength(
    score: score,
    level: levelOf(score),
    dacLenh: mainMonth == E || mainMonth == P,
    dacDia: roots.isNotEmpty,
    dacThe: helpers.length >= 2,
    seasonState: seasonState(E, monthChi),
    roots: roots,
    helpers: helpers,
    supportRatio: _r2(ratio),
  );
}

Gods _computeGods(String dmHanh, Map<String, double> tally, Strength strength, int monthChi) {
  final g = groupHanh(dmHanh);
  final method = <String>[];
  String dung, hy, ky, cuu;
  if (strength.score >= 50) {
    final anHeavy = tally[g['Ấn']]! > tally[g['Tỷ Kiếp']]!;
    ky = anHeavy ? g['Ấn']! : g['Tỷ Kiếp']!;
    cuu = anHeavy ? g['Tỷ Kiếp']! : g['Ấn']!;
    if (anHeavy) {
      dung = g['Tài']!;
      hy = g['Thực Thương']!;
      method.add(
          'Nhật chủ thiên vượng, phần trợ lực đến nhiều từ Ấn (${g['Ấn']}) nên lấy Tài ($dung) để chế Ấn, Thực Thương ($hy) làm hỷ thần giúp tiết bớt khí.');
    } else if (tally[g['Quan Sát']]! >= 0.8) {
      dung = g['Quan Sát']!;
      hy = g['Tài']!;
      method.add(
          'Nhật chủ thiên vượng do Tỷ Kiếp (${g['Tỷ Kiếp']}) nhiều; trong cục có Quan Sát nên dùng Quan Sát ($dung) để kiềm chế, Tài ($hy) sinh Quan làm hỷ thần.');
    } else {
      dung = g['Thực Thương']!;
      hy = g['Tài']!;
      method.add(
          'Nhật chủ thiên vượng do Tỷ Kiếp (${g['Tỷ Kiếp']}) nhiều mà Quan Sát yếu, nên lấy Thực Thương ($dung) để tiết tú, Tài ($hy) tiếp nối làm hỷ thần.');
    }
  } else {
    final drains = stableSort(['Quan Sát', 'Tài', 'Thực Thương'], (String a, String b) => cmpNum(tally[g[b]]! - tally[g[a]]!));
    ky = g[drains[0]]!;
    cuu = g[drains[1]]!;
    if (drains[0] == 'Tài') {
      dung = g['Tỷ Kiếp']!;
      hy = g['Ấn']!;
      method.add('Nhật chủ thiên nhược, áp lực lớn nhất đến từ Tài ($ky); lấy Tỷ Kiếp ($dung) để gánh Tài, Ấn ($hy) làm hỷ thần.');
    } else {
      dung = g['Ấn']!;
      hy = g['Tỷ Kiếp']!;
      method.add(drains[0] == 'Quan Sát'
          ? 'Nhật chủ thiên nhược, Quan Sát ($ky) mạnh; lấy Ấn ($dung) để hóa Sát sinh thân, Tỷ Kiếp ($hy) làm hỷ thần.'
          : 'Nhật chủ thiên nhược, Thực Thương ($ky) làm hao khí; lấy Ấn ($dung) để chế Thực Thương và sinh thân, Tỷ Kiếp ($hy) làm hỷ thần.');
    }
  }
  final nhan = HANH_LIST.firstWhere((h) => ![dung, hy, ky, cuu].contains(h));
  if (strength.level == 'Trung hòa') {
    method.add('Lá số gần trung hòa nên dụng thần chỉ mang tính điều chỉnh nhẹ, không cần bổ sung quá mức.');
  }
  method.add('Phương pháp: phù ức (mạnh thì tiết/chế, yếu thì sinh/phù).');
  String? dieuHau;
  String? dieuHauNote;
  if ([11, 0, 1].contains(monthChi) && tally['Hỏa']! < 1) {
    dieuHau = 'Hỏa';
    dieuHauNote = 'Sinh vào mùa đông mà cục thiếu Hỏa, khí hậu lạnh — theo phép điều hầu nên chú ý thêm Hỏa để sưởi ấm cục.';
  } else if ([5, 6, 7].contains(monthChi) && tally['Thủy']! < 1) {
    dieuHau = 'Thủy';
    dieuHauNote = 'Sinh vào mùa hè mà cục thiếu Thủy, khí hậu khô nóng — theo phép điều hầu nên chú ý thêm Thủy để làm dịu cục.';
  }
  return Gods(dung, hy, ky, cuu, nhan, method, dieuHau, dieuHauNote);
}

/// Giờ đồng hồ đại diện cho một canh giờ (giữa canh: Tý → 00:00, Sửu → 02:00…).
int midHourOfChi(int chi) => chi * 2;

BaziChart computeBazi(BirthInput input) {
  final rb = resolveBirth(input);
  final notes = <String>[];
  final day = rb.solar.day, month = rb.solar.month, year = rb.solar.year;
  BaziClock? clock;
  if (input.hour != null) {
    clock = BaziClock(input.hour!, input.minute ?? 0);
  } else if (input.hourChi != null && input.hourChi! >= 0) {
    clock = BaziClock(midHourOfChi(input.hourChi!), 0);
    notes.add('Chỉ biết giờ ${CHI[input.hourChi!]}: dùng mốc ${pad2(clock.hour)}:00 (giữa canh giờ) để xét tiết khí.');
  }
  final lateZi = input.lateZiRule ?? 'next_day';
  final raw = pillarsAt(day, month, year, clock?.hour, clock?.minute ?? 0, lateZi);
  if (clock?.hour == 23) {
    notes.add(lateZi == 'next_day'
        ? 'Sinh trong khoảng 23:00–23:59 (giờ Tý đêm): trụ ngày tính sang ngày hôm sau.'
        : 'Sinh trong khoảng 23:00–23:59: giữ trụ ngày của hôm đó (lối "Tý đêm"), can giờ khởi theo ngày hôm sau.');
  }
  // Ngày sinh trùng ngày giao tiết?
  final prevT = _adjacentTiet(raw.jdUT, -1);
  final nextT = _adjacentTiet(raw.jdUT, 1);
  double? near;
  for (final t in [prevT, nextT]) {
    if ((t - raw.jdUT).abs() < 1) {
      near = t;
      break;
    }
  }
  if (near != null) {
    final l = jdToLocal(near);
    final msg = 'Ngày sinh sát thời điểm giao tiết (${pad2(l.hour)}:${pad2(l.minute)} ngày ${l.day}/${l.month}/${l.year})';
    notes.add(clock != null
        ? '$msg — trụ tháng phụ thuộc giờ sinh chính xác.'
        : '$msg — không rõ giờ sinh nên trụ tháng (có thể cả trụ năm) chưa chắc chắn; đang tính theo 12:00.');
  }
  if (clock == null) {
    notes.add('Không rõ giờ sinh: chỉ lập được 3 trụ (năm, tháng, ngày); phần ngũ hành và vượng suy kém chính xác hơn.');
  }
  final baziYear = raw.year[0] == mod(year + 6, 10) ? year : year - 1;
  if (rb.lunar.year != baziYear) {
    notes.add(
        'Năm bát tự tính theo Lập Xuân là ${canChiName(raw.year[0], raw.year[1])} (khác năm âm lịch ${rb.canChi.year} tính theo Tết).');
  }

  final dm = raw.day[0];
  Pillar mk(String key, List<int> cz) {
    final c = cz[0], z = cz[1];
    return Pillar(
      key: key,
      label: PILLAR_LABEL[key]!,
      can: c,
      chi: z,
      canName: CAN[c],
      chiName: CHI[z],
      canHanh: canHanh(c),
      chiHanh: chiHanh(z),
      napAm: napAm(c, z),
      hidden: _hiddenOf(z, dm),
      canTenGod: key == 'day' ? null : tenGod(dm, c),
      truongSinh: truongSinh(dm, z),
      thanSat: [],
      khongVong: false,
    );
  }

  final pillars = <Pillar>[mk('year', raw.year), mk('month', raw.month), mk('day', raw.day)];
  if (raw.hour != null) pillars.add(mk('hour', raw.hour!));

  final tally = _emptyTally();
  for (final p in pillars) {
    tally[p.canHanh] = tally[p.canHanh]! + 1;
    for (final h in p.hidden) {
      tally[h.hanh] = tally[h.hanh]! + h.weight;
    }
  }
  for (final h in HANH_LIST) {
    tally[h] = _r2(tally[h]!);
  }
  final sum = HANH_LIST.fold<double>(0, (s, h) => s + tally[h]!);
  final tallyPct = <String, int>{for (final h in HANH_LIST) h: jsRound((tally[h]! / sum) * 100)};

  final strength = _computeStrength(pillars);
  final gods = _computeGods(canHanh(dm), tally, strength, raw.month[1]);
  final relations = computeRelations([for (final p in pillars) BzNode(p.key, p.can, p.chi)]);
  final ts = _computeThanSat(pillars);

  // Đại vận
  final forward = isYang(raw.year[0]) == (input.gender == 'nam');
  final termJd = forward ? nextT : prevT;
  final days = (termJd - raw.jdUT).abs();
  final totalMonths = jsRound(days * 4); // 3 ngày = 1 năm → 1 ngày = 4 tháng
  final startYears = totalMonths ~/ 12;
  final startMonths = totalMonths % 12;
  final startJd = raw.jdUT + days * 120;
  final startYear = jdToLocal(startJd).year;
  final termLocal = jdToLocal(termJd);
  final lam = jsRound(apparentSunLongitude(termJd + 0.01));
  final termIdx = (mod(lam - 315, 360) / 30 + 0.01).floor() % 12;
  final lp = <LuckPillar>[];
  for (var i = 1; i <= 10; i++) {
    final c = mod(raw.month[0] + (forward ? i : -i), 10);
    final z = mod12(raw.month[1] + (forward ? i : -i));
    final from = startYear + (i - 1) * 10;
    lp.add(LuckPillar(
      index: i,
      can: c,
      chi: z,
      name: canChiName(c, z),
      napAm: napAm(c, z).name,
      tenGod: tenGod(dm, c),
      branchGod: tenGod(dm, TANG_CAN[z][0]),
      ageFrom: startYears + (i - 1) * 10,
      fromYear: from,
      toYear: from + 9,
    ));
  }

  return BaziChart(
    input: input,
    name: (input.name == null || input.name!.isEmpty) ? 'Bạn' : input.name!,
    gender: input.gender,
    solar: rb.solar,
    lunar: rb.lunar,
    baziYear: baziYear,
    hasHour: clock != null,
    clock: clock,
    pillars: pillars,
    dayMaster: DayMasterInfo(dm, CAN[dm], canHanh(dm), isYang(dm)),
    tally: tally,
    tallyPct: tallyPct,
    strength: strength,
    gods: gods,
    relations: relations,
    thanSat: ts.list,
    khongVong: ts.kv,
    daiVan: DaiVan(
      forward: forward,
      days: _r2(days),
      startYears: startYears,
      startMonths: startMonths,
      startYear: startYear,
      termName: TIET_NAMES[termIdx],
      termLocal: termLocal,
      pillars: lp,
    ),
    notes: notes,
    monthIdx: raw.monthIdx,
  );
}

// ---------------------------------------------------------------- lưu niên & vận khí
/// 'dụng' | 'hỷ' | 'nhàn' | 'cừu' | 'kỵ'
String roleOf(Gods g, String h) {
  if (h == g.dung) return 'dụng';
  if (h == g.hy) return 'hỷ';
  if (h == g.ky) return 'kỵ';
  if (h == g.cuu) return 'cừu';
  return 'nhàn';
}

const Map<String, int> _ROLE_POINTS = {'dụng': 2, 'hỷ': 1, 'nhàn': 0, 'cừu': -1, 'kỵ': -2};

class PeriodRelation {
  final String kind, text, tone;
  const PeriodRelation(this.kind, this.text, this.tone);
  Map<String, dynamic> toJson() => {'kind': kind, 'text': text, 'tone': tone};
}

class PeriodReading {
  final int can, chi;
  final String name, napAm, stemGod, branchGod, stemRole, branchRole;
  final List<PeriodRelation> relations;
  final int score;
  const PeriodReading({
    required this.can,
    required this.chi,
    required this.name,
    required this.napAm,
    required this.stemGod,
    required this.branchGod,
    required this.stemRole,
    required this.branchRole,
    required this.relations,
    required this.score,
  });
  Map<String, dynamic> toJson() => {
        'can': can,
        'chi': chi,
        'name': name,
        'napAm': napAm,
        'stemGod': stemGod,
        'branchGod': branchGod,
        'stemRole': stemRole,
        'branchRole': branchRole,
        'relations': [for (final r in relations) r.toJson()],
        'score': score,
      };
}

/// Đánh giá một can chi (năm/tháng/ngày/đại vận) đối với lá số.
PeriodReading evaluatePeriod(BaziChart chart, int can, int chi, [num weight = 1]) {
  final dm = chart.dayMaster.can;
  final sH = canHanh(can);
  final bH = canHanh(TANG_CAN[chi][0]);
  final stemRole = roleOf(chart.gods, sH);
  final branchRole = roleOf(chart.gods, bH);
  num score = 50 + 9 * _ROLE_POINTS[stemRole]! + 9 * _ROLE_POINTS[branchRole]!;
  final relations = <PeriodRelation>[];
  for (final p in chart.pillars) {
    for (final r in branchRelations(chi, p.chi)) {
      if (r.kind == 'Bán hợp' || r.kind == 'Tự hình') continue;
      final tone = RELATION_TONE[r.kind]!;
      final w = p.key == 'day' ? 2 : 1;
      score += (tone == 'good'
              ? 3
              : tone == 'bad'
                  ? -4
                  : -2) *
          w;
      relations.add(PeriodRelation(
          r.kind,
          '${CHI[chi]} ${r.kind.toLowerCase()} ${CHI[p.chi]} (trụ ${PILLAR_LABEL[p.key]!.toLowerCase()})${r.detail.isNotEmpty ? ' — ${r.detail}' : ''}',
          tone));
    }
    for (final r in stemRelations(can, p.can)) {
      final tone = RELATION_TONE[r.kind]!;
      score += tone == 'good' ? 2 : -2;
      relations.add(PeriodRelation(
          r.kind,
          '${CAN[can]} ${r.kind == 'Thiên can ngũ hợp' ? 'hợp' : 'xung'} ${CAN[p.can]} (trụ ${PILLAR_LABEL[p.key]!.toLowerCase()})',
          tone));
    }
  }
  score = 50 + (score - 50) * weight;
  return PeriodReading(
    can: can,
    chi: chi,
    name: canChiName(can, chi),
    napAm: napAm(can, chi).name,
    stemGod: tenGod(dm, can),
    branchGod: tenGod(dm, TANG_CAN[chi][0]),
    stemRole: stemRole,
    branchRole: branchRole,
    relations: relations,
    score: math.max(5, math.min(95, jsRound(score))),
  );
}

List<int> yearPillarOf(int y) => [mod(y + 6, 10), mod12(y + 8)];

LuckPillar? currentDaiVan(BaziChart chart, int year) {
  for (final p in chart.daiVan.pillars) {
    if (year >= p.fromYear && year <= p.toYear) return p;
  }
  return null;
}

class LuuNien extends PeriodReading {
  final int year, age;
  final LuckPillar? daiVan;
  final PeriodReading? daiVanReading;
  LuuNien(PeriodReading r, {required this.year, required this.age, required this.daiVan, required this.daiVanReading})
      : super(
          can: r.can,
          chi: r.chi,
          name: r.name,
          napAm: r.napAm,
          stemGod: r.stemGod,
          branchGod: r.branchGod,
          stemRole: r.stemRole,
          branchRole: r.branchRole,
          relations: r.relations,
          score: r.score,
        );
  @override
  Map<String, dynamic> toJson() => {
        ...super.toJson(),
        'year': year,
        'age': age,
        'daiVan': daiVan?.toJson(),
        'daiVanReading': daiVanReading?.toJson(),
      };
}

/// Lưu niên (năm can chi bắt đầu từ Lập Xuân của năm dương lịch `year`).
LuuNien luuNien(BaziChart chart, int year) {
  final cz = yearPillarOf(year);
  final dv = currentDaiVan(chart, year);
  return LuuNien(
    evaluatePeriod(chart, cz[0], cz[1]),
    year: year,
    age: year - chart.solar.year,
    daiVan: dv,
    daiVanReading: dv != null ? evaluatePeriod(chart, dv.can, dv.chi) : null,
  );
}

/// Trụ năm/tháng/ngày của một thời điểm (dùng cho Vận khí). `d` là giờ VN (như Clock.nowVN()).
RawPillars pillarsOfDate(DateTime d) => pillarsAt(d.day, d.month, d.year, d.hour, d.minute);
