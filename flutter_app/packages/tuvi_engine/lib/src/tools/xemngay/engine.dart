// Port của backend/src/tools/xemngay/engine.ts.
// Xem ngày tốt xấu: hoàng đạo/hắc đạo, 12 trực, 28 sao, tiết khí, giờ hoàng đạo, ngày kỵ dân gian.
// Quy ước: hoàng đạo theo tháng âm lịch; trực theo tháng tiết khí (đổi tháng ở các tiết Lập xuân, Kinh trập…).
// Purpose: 'moi-viec' | 'cuoi-hoi' | 'khai-truong' | 'xuat-hanh' | 'nhap-trach' | 'dong-tho' | 'mua-xe'.
// Level: 'good' | 'mid' | 'bad'. Flag: 'Tam nương' | 'Nguyệt kỵ' | 'Dương Công kỵ' | 'Sát chủ'.
import 'dart:math' as math;

import '../../engine/birth.dart' show canOfYear, chiOfYear, dayCanChi;
import '../../engine/constants.dart';
import '../../engine/lunar.dart';
import '../../gen/tools_xemngay_engine.g.dart' as g;
import '../../js.dart';
import '../congiap/engine.dart' show HY_THAN, gioHoangDao;
import '../thansohoc/engine.dart' show personalDay, personalMonth, personalYear;
import '../vanhan/engine.dart' show chiRelation;

/// PURPOSES[i]: {id, label}.
final List<Map<String, String>> PURPOSES =
    List.unmodifiable([for (final p in g.PURPOSES) Map<String, String>.unmodifiable((p as Map).cast<String, String>())]);
String purposeLabel(String p) => PURPOSES.firstWhere((x) => x['id'] == p)['label']!;

final List<String> WEEKDAY = List.unmodifiable(g.WEEKDAY.cast<String>());

/// 12 thần trực nhật; vị trí 0,1,4,5,7,10 là hoàng đạo.
final List<String> THAN = List.unmodifiable(g.THAN.cast<String>());
const _thanGood = {0, 1, 4, 5, 7, 10};

final List<String> TRUC = List.unmodifiable(g.TRUC.cast<String>());

/// Mức tốt chung của từng trực (−2…+2).
const _trucWeight = [0, 1, 1, 0, 2, 1, -2, -1, 2, 0, 2, -2];
const List<({List<String> nen, List<String> kieng})> _trucText = [
  (nen: ['Xuất hành', 'Khai trương', 'Nhậm chức', 'Gặp gỡ đối tác'], kieng: ['Động thổ', 'Đào giếng', 'An táng']),
  (nen: ['Giải trừ, cúng giải hạn', 'Chữa bệnh', 'Dọn dẹp nhà cửa'], kieng: ['Cưới hỏi', 'Ký kết lớn', 'Đi xa']),
  (nen: ['Cầu tài', 'Khai trương', 'Mở kho, nhập hàng', 'Tế tự'], kieng: ['Kiện tụng', 'Nhậm chức', 'Uống thuốc']),
  (nen: ['Sửa nhà, sơn sửa', 'Làm đường', 'Việc thường ngày'], kieng: ['Đào mương', 'Khởi sự việc lớn']),
  (nen: ['Cưới hỏi', 'Ký kết', 'Nhập học', 'Nhập trạch', 'Mua bán'], kieng: ['Kiện tụng', 'Đi xa', 'Chữa bệnh']),
  (nen: ['Xây dựng', 'Trồng trọt', 'Tuyển người', 'Sửa chữa'], kieng: ['Xuất hành', 'Khai trương', 'Dời nhà', 'Xuất tiền']),
  (nen: ['Phá dỡ nhà cũ', 'Chữa bệnh'], kieng: ['Cưới hỏi', 'Khai trương', 'Ký kết', 'Xuất hành', 'Mọi việc lớn']),
  (nen: ['Cúng bái', 'Việc nhỏ trong nhà'], kieng: ['Leo cao', 'Đi sông nước', 'Việc mạo hiểm', 'Cưới hỏi']),
  (nen: ['Cưới hỏi', 'Khai trương', 'Nhập trạch', 'Nhập học', 'Ký kết', 'Xuất hành'], kieng: ['Kiện tụng', 'Tranh chấp']),
  (nen: ['Thu nợ', 'Thu hoạch', 'Nhập kho', 'Mua sắm'], kieng: ['An táng', 'Xuất hành', 'Khai trương']),
  (nen: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Động thổ', 'Nhậm chức'], kieng: ['An táng', 'Chôn cất']),
  (nen: ['Đắp đê, lấp hố', 'Xây tường rào'], kieng: ['Khai trương', 'Xuất hành', 'Chữa mắt', 'Mọi việc lớn']),
];

/// Trực tốt / xấu riêng cho từng việc.
const Map<String, ({List<int> good, List<int> bad})> _purposeTruc = {
  'cuoi-hoi': (good: [2, 4, 8, 10], bad: [0, 6, 7, 11]),
  'khai-truong': (good: [2, 4, 8, 10], bad: [6, 7, 9, 11]),
  'xuat-hanh': (good: [0, 1, 8, 10], bad: [6, 7, 11]),
  'nhap-trach': (good: [2, 4, 8, 10], bad: [0, 6, 11]),
  'dong-tho': (good: [3, 4, 8, 10], bad: [0, 6, 9, 11]),
  'mua-xe': (good: [2, 8, 9, 10], bad: [6, 7, 11]),
};

/// Nhị thập bát tú: [tên, tên đầy đủ, cát?]. Chỉ số ngày = (jd + 11) mod 28.
final List<List<dynamic>> SAO_28 = List.unmodifiable(g.SAO_28.cast<List<dynamic>>());

/// 24 tiết khí, bắt đầu từ Xuân phân (kinh độ mặt trời 0°), mỗi tiết 15°.
final List<String> TIET_KHI = List.unmodifiable(g.TIET_KHI.cast<String>());

/// Hướng Tài thần theo can ngày.
final List<String> TAI_THAN = List.unmodifiable(g.TAI_THAN.cast<String>());

const _tamNuong = [3, 7, 13, 18, 22, 27];
const _nguyetKy = [5, 14, 23];

/// Dương Công kỵ nhật: [tháng âm, ngày âm].
const _duongCong = [[1, 13], [2, 11], [3, 9], [4, 7], [5, 5], [6, 3], [7, 8], [7, 29], [8, 27], [9, 25], [10, 23], [11, 21], [12, 19]];

/// Sát chủ: chi ngày phạm theo tháng âm 1…12.
const _satChu = [5, 0, 7, 3, 8, 10, 11, 1, 6, 9, 2, 4];

const Map<String, String> _flagText = {
  'Tam nương': 'Ngày Tam nương (mùng 3, 7, 13, 18, 22, 27) — dân gian kiêng khởi sự, cưới hỏi, đi xa.',
  'Nguyệt kỵ': 'Ngày Nguyệt kỵ (mùng 5, 14, 23) — "mùng năm, mười bốn, hai ba, đi chơi cũng lỗ nữa là đi buôn".',
  'Dương Công kỵ': 'Dương Công kỵ nhật — một trong 13 ngày xấu trong năm, kiêng mọi việc lớn.',
  'Sát chủ': 'Ngày Sát chủ — kiêng nhập trạch, động thổ, cưới hỏi, mua sắm lớn.',
};
String flagText(String f) => _flagText[f]!;

class DayInfo {
  final int d, m, y, jd;

  /// 0 = Chủ nhật … 6 = Thứ bảy.
  final int weekday;
  final LunarDate lunar;
  final int dayCan, dayChi;
  final ({String day, String month, String year}) canChi;
  final String napAm;
  final ({String name, bool starts}) tietKhi;
  final ({String name, bool good}) than;
  final ({int idx, String name}) truc;
  final ({String name, String full, bool good}) sao;
  final List<int> gioHoangDao;

  /// Chi tuổi xung với ngày (lục xung).
  final int xungChi;
  final String hyThan, taiThan;
  final List<String> flags;
  final List<String> nen, kieng;

  const DayInfo({
    required this.d,
    required this.m,
    required this.y,
    required this.jd,
    required this.weekday,
    required this.lunar,
    required this.dayCan,
    required this.dayChi,
    required this.canChi,
    required this.napAm,
    required this.tietKhi,
    required this.than,
    required this.truc,
    required this.sao,
    required this.gioHoangDao,
    required this.xungChi,
    required this.hyThan,
    required this.taiThan,
    required this.flags,
    required this.nen,
    required this.kieng,
  });

  Map<String, dynamic> toJson() => {
        'd': d,
        'm': m,
        'y': y,
        'jd': jd,
        'weekday': weekday,
        'lunar': lunar.toJson(),
        'dayCan': dayCan,
        'dayChi': dayChi,
        'canChi': {'day': canChi.day, 'month': canChi.month, 'year': canChi.year},
        'napAm': napAm,
        'tietKhi': {'name': tietKhi.name, 'starts': tietKhi.starts},
        'than': {'name': than.name, 'good': than.good},
        'truc': {'idx': truc.idx, 'name': truc.name},
        'sao': {'name': sao.name, 'full': sao.full, 'good': sao.good},
        'gioHoangDao': gioHoangDao,
        'xungChi': xungChi,
        'hyThan': hyThan,
        'taiThan': taiThan,
        'flags': flags,
        'nen': nen,
        'kieng': kieng,
      };
}

double _jsMod(double a, num n) => a.remainder(n);
int _termIndex(double lon) => (_jsMod(_jsMod(lon, 360) + 360, 360) / 15).floor();

DayInfo dayInfo(int d, int m, int y) {
  final jd = jdFromDate(d, m, y);
  final lunar = solarToLunar(d, m, y);
  final cc = dayCanChi(jd);
  final can = cc.can, chi = cc.chi;
  final lon0 = sunLongitudeDeg(jdFromDateTime(d, m, y, 0, 0));
  final lon1 = sunLongitudeDeg(jdFromDateTime(d, m, y, 0, 0) + 1);
  final term = _termIndex(lon1);
  final tietMonthChi = mod12((_jsMod(_jsMod(lon1 - 315, 360) + 360, 360) / 30).floor() + 2);
  final lunarMonthChi = mod12(lunar.month + 1);
  final thanIdx = mod12(chi - mod12(2 * lunarMonthChi - 4));
  final trucIdx = mod12(chi - tietMonthChi);
  final saoIdx = (jd + 11) % 28;
  final yCan = canOfYear(lunar.year);
  final mCan = (yCan * 2 + 2 + (lunar.month - 1)) % 10;

  final flags = <String>[];
  if (_tamNuong.contains(lunar.day)) flags.add('Tam nương');
  if (_nguyetKy.contains(lunar.day)) flags.add('Nguyệt kỵ');
  if (!lunar.leap && _duongCong.any((p) => p[0] == lunar.month && p[1] == lunar.day)) flags.add('Dương Công kỵ');
  if (_satChu[lunar.month - 1] == chi) flags.add('Sát chủ');

  final sao = SAO_28[saoIdx];
  return DayInfo(
    d: d,
    m: m,
    y: y,
    jd: jd,
    weekday: (jd + 1) % 7,
    lunar: lunar,
    dayCan: can,
    dayChi: chi,
    canChi: (
      day: '${CAN[can]} ${CHI[chi]}',
      month: '${CAN[mCan]} ${CHI[lunarMonthChi]}',
      year: '${CAN[yCan]} ${CHI[chiOfYear(lunar.year)]}',
    ),
    napAm: napAm(can, chi).name,
    tietKhi: (name: TIET_KHI[term], starts: _termIndex(lon0) != term),
    than: (name: THAN[thanIdx], good: _thanGood.contains(thanIdx)),
    truc: (idx: trucIdx, name: TRUC[trucIdx]),
    sao: (name: sao[0] as String, full: sao[1] as String, good: sao[2] as bool),
    gioHoangDao: gioHoangDao(chi),
    xungChi: mod12(chi + 6),
    hyThan: HY_THAN[can],
    taiThan: TAI_THAN[can],
    flags: flags,
    nen: _trucText[trucIdx].nen,
    kieng: _trucText[trucIdx].kieng,
  );
}

class ScoreDetail {
  final int score;
  final List<String> pros, cons;
  const ScoreDetail(this.score, this.pros, this.cons);
  Map<String, dynamic> toJson() => {'score': score, 'pros': pros, 'cons': cons};
}

ScoreDetail scoreDay(DayInfo info, String purpose) {
  var s = 50;
  final pros = <String>[];
  final cons = <String>[];
  if (info.than.good) {
    s += 15;
    pros.add('Ngày hoàng đạo (${info.than.name})');
  } else {
    s -= 12;
    cons.add('Ngày hắc đạo (${info.than.name})');
  }
  final w = _trucWeight[info.truc.idx];
  s += w * 6;
  if (w > 0) pros.add('Trực ${info.truc.name} tốt');
  if (w < 0) cons.add('Trực ${info.truc.name} xấu');
  if (purpose != 'moi-viec') {
    final pt = _purposeTruc[purpose]!;
    if (pt.good.contains(info.truc.idx)) {
      s += 10;
      pros.add('Trực ${info.truc.name} hợp việc ${purposeLabel(purpose).toLowerCase()}');
    } else if (pt.bad.contains(info.truc.idx)) {
      s -= 12;
      cons.add('Trực ${info.truc.name} kỵ việc ${purposeLabel(purpose).toLowerCase()}');
    }
  }
  if (info.sao.good) {
    s += 8;
    pros.add('Sao ${info.sao.full} (cát tú)');
  } else {
    s -= 6;
    cons.add('Sao ${info.sao.full} (hung tú)');
  }
  final heavy = purpose == 'cuoi-hoi' || purpose == 'khai-truong' || purpose == 'xuat-hanh';
  for (final f in info.flags) {
    var p = 0;
    if (f == 'Tam nương') {
      p = heavy ? 22 : 14;
    } else if (f == 'Nguyệt kỵ') {
      p = heavy ? 18 : 12;
    } else if (f == 'Dương Công kỵ') {
      p = 25;
    } else if (f == 'Sát chủ') {
      p = purpose == 'nhap-trach' || purpose == 'dong-tho' || purpose == 'cuoi-hoi' ? 25 : 10;
    }
    s -= p;
    cons.add(f);
  }
  return ScoreDetail(math.max(0, math.min(100, s)), pros, cons);
}

/// 'good' | 'mid' | 'bad'
String levelOf(num score) => score >= 68 ? 'good' : (score >= 48 ? 'mid' : 'bad');
final Map<String, String> LEVEL_LABEL = Map.unmodifiable(g.LEVEL_LABEL.cast<String, String>());

bool isXung(DayInfo info, int? tuoiChi) => tuoiChi != null && tuoiChi >= 0 && info.xungChi == tuoiChi;

/// `new Date(y, m, 0).getDate()`.
int daysInMonth(int y, int m) => DateTime.utc(y, m + 1, 0).day;

List<DayInfo> monthDays(int y, int m) => [for (var i = 0; i < daysInMonth(y, m); i++) dayInfo(i + 1, m, y)];

class BestDay {
  final DayInfo info;
  final int score;
  final List<String> pros, cons;
  const BestDay(this.info, this.score, this.pros, this.cons);
}

/// Ngày đẹp nhất cho việc trong danh sách (bỏ ngày xung tuổi và ngày trước fromDay).
List<BestDay> bestDays(List<DayInfo> days, String purpose, int? tuoiChi, [int fromDay = 1, int limit = 5]) {
  final list = [
    for (final x in days)
      if (x.d >= fromDay && !isXung(x, tuoiChi))
        () {
          final sc = scoreDay(x, purpose);
          return BestDay(x, sc.score, sc.pros, sc.cons);
        }(),
  ].where((x) => x.score >= 60);
  return stableSort(list, (a, b) => b.score - a.score != 0 ? b.score - a.score : a.info.d - b.info.d).take(limit).toList();
}

String daySummary(DayInfo info, String purpose) {
  final sc = scoreDay(info, purpose);
  return [
    '${WEEKDAY[info.weekday]} ${info.d}/${info.m}/${info.y} (âm lịch ${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''}), ngày ${info.canChi.day}, tháng ${info.canChi.month}, năm ${info.canChi.year}.',
    '${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}; trực ${info.truc.name}; sao ${info.sao.full}; tiết ${info.tietKhi.name}; nạp âm ${info.napAm}.',
    'Giờ hoàng đạo: ${info.gioHoangDao.map((c) => CHI[c]).join(', ')}. Tuổi xung: ${CHI[info.xungChi]}. Hỷ thần ${info.hyThan}, Tài thần ${info.taiThan}.',
    info.flags.isNotEmpty ? 'Ngày kỵ: ${info.flags.join(', ')}.' : '',
    'Nên: ${info.nen.join(', ')}. Kiêng: ${info.kieng.join(', ')}.',
    'Điểm cho việc ${purposeLabel(purpose).toLowerCase()}: ${sc.score}/100 (${LEVEL_LABEL[levelOf(sc.score)]}).',
  ].where((l) => l.isNotEmpty).join('\n');
}

class PersonalDay {
  final DayInfo info;
  final int score;
  final String rel;

  /// 'good' | 'bad' | 'mid'
  final String relTone;
  final int number;
  const PersonalDay(this.info, this.score, this.rel, this.relTone, this.number);
}

/// Chấm ngày theo tuổi: điểm ngày chung + quan hệ địa chi ngày với chi năm sinh.
List<PersonalDay> personalDays(List<DayInfo> days, int birthChi, int bd, int bm) => [
      for (final info in days)
        () {
          final r = chiRelation(info.dayChi, birthChi);
          var adj = 0;
          var rel = 'Bình hòa';
          var relTone = 'mid';
          if (r.xung) {
            (adj, rel, relTone) = (-28, 'Xung tuổi', 'bad');
          } else if (r.lucHop) {
            (adj, rel, relTone) = (16, 'Lục hợp', 'good');
          } else if (r.tamHop) {
            (adj, rel, relTone) = (12, 'Tam hợp', 'good');
          } else if (r.hinh || r.hai || r.pha) {
            (adj, rel, relTone) = (-10, r.hinh ? 'Hình' : (r.hai ? 'Hại' : 'Phá'), 'bad');
          } else if (r.trung) {
            rel = 'Trùng tuổi';
          }
          final py = personalYear(bd, bm, info.y);
          final number = personalDay(personalMonth(py, info.m), info.d);
          final score = math.max(0, math.min(100, scoreDay(info, 'moi-viec').score + adj));
          return PersonalDay(info, score, rel, relTone, number);
        }(),
    ];
