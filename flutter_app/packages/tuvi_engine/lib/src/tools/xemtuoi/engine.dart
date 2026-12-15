// Port của backend/src/tools/xemtuoi/engine.ts.
// Xem tuổi dân gian: xây nhà, sinh con, làm ăn, xông đất.
// Mọi năm đều là năm ÂM LỊCH; tuổi là tuổi mụ. Gender: 'nam' | 'nu'. Level: 'tot' | 'trung' | 'xau'.
import '../../engine/birth.dart';
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../gen/tools_xemtuoi_engine.g.dart' as g;
import '../../js.dart';
import '../vanhan/engine.dart';

int lunarYearOf(BirthInput i) => resolveBirth(i).lunar.year;
NapAm napAmOfYear(int y) => napAm(canOfYear(y), chiOfYear(y));
int _clamp(num n) {
  final r = jsRound(n);
  return r < 5 ? 5 : (r > 98 ? 98 : r);
}

String tone(String l) => l == 'tot' ? 'good' : (l == 'xau' ? 'bad' : 'mid');
String levelOf(num score) => score >= 68 ? 'tot' : (score >= 50 ? 'trung' : 'xau');

// ---------------- Quan hệ ngũ hành, thiên can, địa chi ----------------
// HanhKind: 'binh' | 'sinh' | 'duoc-sinh' | 'khac' | 'bi-khac'.

/// Quan hệ của hành a đối với hành b.
String hanhRelation(String a, String b) {
  if (a == b) return 'binh';
  if (SINH[a] == b) return 'sinh';
  if (SINH[b] == a) return 'duoc-sinh';
  if (KHAC[a] == b) return 'khac';
  return 'bi-khac';
}

String hanhText(String a, String b, String an, String bn) {
  switch (hanhRelation(a, b)) {
    case 'binh':
      return '$an ($a) và $bn ($b) cùng hành — bình hòa, dễ đồng điệu.';
    case 'sinh':
      return '$an ($a) sinh $bn ($b) — tương sinh, $an nâng đỡ $bn.';
    case 'duoc-sinh':
      return '$bn ($b) sinh $an ($a) — tương sinh, $an được $bn nâng đỡ.';
    case 'khac':
      return '$an ($a) khắc $bn ($b) — tương khắc, $an dễ lấn át $bn.';
    default:
      return '$bn ($b) khắc $an ($a) — tương khắc, $an dễ bị $bn lấn át.';
  }
}

// CanKind: 'hop' | 'xung' | 'binh'.
/// Ngũ hợp: Giáp–Kỷ, Ất–Canh, Bính–Tân, Đinh–Nhâm, Mậu–Quý. Tương xung: Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý.
String canRelation(int a, int b) {
  final d = (a - b).abs();
  if (d == 5) return 'hop';
  if (d == 6 && (a < b ? a : b) <= 3) return 'xung';
  return 'binh';
}

class ChiScore {
  final int score;
  final List<String> labels;
  final String tone;
  const ChiScore(this.score, this.labels, this.tone);
  Map<String, dynamic> toJson() => {'score': score, 'labels': labels, 'tone': tone};
}

/// Điểm quan hệ địa chi (−4 … +3) kèm nhãn.
ChiScore chiScore(int a, int b) {
  final r = chiRelation(a, b);
  final labels = <String>[];
  var score = 0;
  if (r.tamHop) {
    score += 3;
    labels.add('Tam hợp');
  }
  if (r.lucHop) {
    score += 3;
    labels.add('Lục hợp');
  }
  if (r.trung) labels.add('Cùng tuổi');
  if (r.xung) {
    score -= 4;
    labels.add('Lục xung');
  }
  if (r.hinh) {
    score -= 2;
    labels.add('Tương hình');
  }
  if (r.hai) {
    score -= 2;
    labels.add('Lục hại');
  }
  if (r.pha) {
    score -= 1;
    labels.add('Tương phá');
  }
  if (labels.isEmpty) labels.add('Bình thường');
  return ChiScore(score, labels, score > 0 ? 'tot' : (score < 0 ? 'xau' : 'trung'));
}

// ---------------- Cung phi (bát trạch) ----------------
final List<String> QUAI = List.unmodifiable(g.QUAI.cast<String>());
final Map<String, String> QUAI_HANH = Map.unmodifiable(g.QUAI_HANH.cast<String, String>());
const _DONG = ['Khảm', 'Ly', 'Chấn', 'Tốn'];

class CungPhi {
  final int kua;
  final String name, hanh;

  /// 'Đông tứ mệnh' | 'Tây tứ mệnh'
  final String group;
  const CungPhi(this.kua, this.name, this.hanh, this.group);
  Map<String, dynamic> toJson() => {'kua': kua, 'name': name, 'hanh': hanh, 'group': group};
}

int _digitSum(int n) => n < 10 ? n : _digitSum('$n'.split('').fold(0, (s, d) => s + int.parse(d)));

/// Cung phi theo năm sinh âm lịch (quái số Bát trạch).
CungPhi cungPhi(int lunarYear, String gender) {
  final r = _digitSum(jsRem(lunarYear, 100).toInt());
  final after2000 = lunarYear >= 2000;
  var kua = gender == 'nam' ? (after2000 ? 9 - r : 10 - r) : (after2000 ? 6 + r : 5 + r);
  kua = _digitSum(kua);
  if (kua == 0) kua = 9;
  final name = kua == 5 ? (gender == 'nam' ? 'Khôn' : 'Cấn') : QUAI[kua];
  return CungPhi(kua, name, QUAI_HANH[name]!, _DONG.contains(name) ? 'Đông tứ mệnh' : 'Tây tứ mệnh');
}

const _DN_ORDER = ['Sinh Khí', 'Thiên Y', 'Diên Niên', 'Phục Vị', 'Họa Hại', 'Lục Sát', 'Ngũ Quỷ', 'Tuyệt Mệnh'];

/// Bảng du niên: với mỗi quái, thứ tự quái ứng với Sinh Khí, Thiên Y, Diên Niên, Phục Vị, Họa Hại, Lục Sát, Ngũ Quỷ, Tuyệt Mệnh.
const Map<String, List<String>> _DU_NIEN = {
  'Khảm': ['Tốn', 'Chấn', 'Ly', 'Khảm', 'Đoài', 'Càn', 'Cấn', 'Khôn'],
  'Ly': ['Chấn', 'Tốn', 'Khảm', 'Ly', 'Cấn', 'Khôn', 'Đoài', 'Càn'],
  'Chấn': ['Ly', 'Khảm', 'Tốn', 'Chấn', 'Khôn', 'Cấn', 'Càn', 'Đoài'],
  'Tốn': ['Khảm', 'Ly', 'Chấn', 'Tốn', 'Càn', 'Đoài', 'Khôn', 'Cấn'],
  'Càn': ['Đoài', 'Cấn', 'Khôn', 'Càn', 'Tốn', 'Khảm', 'Chấn', 'Ly'],
  'Khôn': ['Cấn', 'Đoài', 'Càn', 'Khôn', 'Chấn', 'Ly', 'Tốn', 'Khảm'],
  'Cấn': ['Khôn', 'Càn', 'Đoài', 'Cấn', 'Ly', 'Chấn', 'Khảm', 'Tốn'],
  'Đoài': ['Càn', 'Khôn', 'Cấn', 'Đoài', 'Khảm', 'Tốn', 'Ly', 'Chấn'],
};
const Map<String, String> _DN_TEXT = {
  'Sinh Khí': 'rất tốt — thêm sinh lực, tài lộc, dễ phát triển.',
  'Thiên Y': 'tốt — hỗ trợ nhau, gặp quý nhân, bền bỉ.',
  'Diên Niên': 'tốt — hòa thuận, gắn bó lâu dài.',
  'Phục Vị': 'khá — cùng quan điểm, ổn định nhưng ít đột phá.',
  'Họa Hại': 'xấu nhẹ — dễ bất đồng, thị phi nhỏ.',
  'Lục Sát': 'xấu — dễ hiểu lầm, xung đột lợi ích.',
  'Ngũ Quỷ': 'xấu — dễ va chạm, hao tổn.',
  'Tuyệt Mệnh': 'rất xấu — khó đồng lòng, nên cẩn trọng.',
};
const Map<String, int> _DN_SCORE = {
  'Sinh Khí': 3, 'Thiên Y': 2, 'Diên Niên': 2, 'Phục Vị': 1, 'Họa Hại': -1, 'Lục Sát': -2, 'Ngũ Quỷ': -2, 'Tuyệt Mệnh': -3,
};

class DuNien {
  final String name;
  final bool good;
  final int score;
  final String text;
  const DuNien(this.name, this.good, this.score, this.text);
  Map<String, dynamic> toJson() => {'name': name, 'good': good, 'score': score, 'text': text};
}

DuNien duNien(String a, String b) {
  final name = _DN_ORDER[_DU_NIEN[a]!.indexOf(b)];
  return DuNien(name, _DN_SCORE[name]! > 0, _DN_SCORE[name]!, '$a – $b: $name, ${_DN_TEXT[name]}');
}

// ---------------- Xem tuổi xây nhà ----------------
class BuildYear {
  final int year;
  final String canChi;
  final int age;
  final KimLau kimLau;
  final HoangOc? hoangOc;
  final TamTai tamTai;
  final ThaiTue thaiTue;
  final String level;
  final List<String> problems;
  const BuildYear({
    required this.year,
    required this.canChi,
    required this.age,
    required this.kimLau,
    required this.hoangOc,
    required this.tamTai,
    required this.thaiTue,
    required this.level,
    required this.problems,
  });
}

BuildYear buildYear(int birthYear, int year) {
  final age = tuoiMu(birthYear, year);
  final chi = chiOfYear(birthYear);
  final kl = kimLau(age);
  final ho = hoangOc(age);
  final tt = tamTai(chi, year);
  final th = thaiTue(chi, chiOfYear(year));
  final problems = <String>[];
  if (kl.pham) problems.add(kl.kind!);
  if (ho != null && !ho.good) problems.add(ho.name);
  if (ho == null) problems.add('Chưa đủ tuổi xét Hoang Ốc');
  if (tt.pos != null) problems.add('Tam Tai (${tt.posLabel})');
  final major = problems.isNotEmpty || th.kinds.contains('xung');
  if (th.kinds.contains('xung')) problems.add('Xung Thái Tuế');
  final minor = th.kinds.where((k) => k != 'xung').toList();
  if (minor.isNotEmpty) problems.add('${minor.map((k) => k[0].toUpperCase() + k.substring(1)).join(', ')} Thái Tuế');
  final level = major ? 'xau' : (minor.isNotEmpty ? 'trung' : 'tot');
  return BuildYear(
    year: year,
    canChi: canChiOfYear(year),
    age: age,
    kimLau: kl,
    hoangOc: ho,
    tamTai: tt,
    thaiTue: th,
    level: level,
    problems: problems,
  );
}

List<BuildYear> buildYears(int birthYear, int from, [int count = 11]) => [
      for (var i = 0; i < count; i++)
        if (tuoiMu(birthYear, from + i) >= 1) buildYear(birthYear, from + i),
    ];

/// Các năm sinh (nam, đủ 20 tuổi mụ trở lên) có thể mượn tuổi làm nhà trong năm y, ưu tiên gần tuổi gia chủ và lớn tuổi hơn.
List<int> borrowYears(int hostBirthYear, int year, [int count = 8]) {
  final cands = <int>[];
  for (var b = year - 75; b <= year - 19; b++) {
    if (buildYear(b, year).level == 'tot') cands.add(b);
  }
  int key(int a) => (a <= hostBirthYear ? 0 : 100) + (a - hostBirthYear).abs();
  return stableSort(cands, (a, b) => key(a) - key(b)).take(count).toList();
}

class MonthAdvice {
  final int month;
  final String chi, level, reason;
  const MonthAdvice(this.month, this.chi, this.level, this.reason);
  Map<String, dynamic> toJson() => {'month': month, 'chi': chi, 'level': level, 'reason': reason};
}

/// Tháng âm lịch động thổ: tháng Giêng là Dần. Tránh tháng xung/hình/hại tuổi gia chủ và tháng 7 (dân gian kiêng).
List<MonthAdvice> buildMonths(int birthYear) {
  final bc = chiOfYear(birthYear);
  return List.generate(12, (i) {
    final month = i + 1;
    final mc = mod12(month + 1);
    final s = chiScore(bc, mc);
    var level = s.score > 0 ? 'tot' : (s.score < 0 ? 'xau' : 'trung');
    var reason = s.score > 0
        ? '${s.labels.join(', ')} với tuổi ${CHI[bc]}'
        : (s.score < 0 ? '${s.labels.join(', ')} với tuổi ${CHI[bc]}' : 'Không xung khắc với tuổi');
    if (month == 7) {
      level = 'xau';
      reason = 'Tháng 7 âm (tháng cô hồn) dân gian kiêng khởi công';
    }
    return MonthAdvice(month, CHI[mc], level, reason);
  });
}

// ---------------- Xem tuổi sinh con ----------------
class ParentFit {
  final int score;
  final ChiScore chi;
  final String hanh, can;
  final List<String> text;
  const ParentFit(this.score, this.chi, this.hanh, this.can, this.text);
}

class ChildYear {
  final int year;
  final String canChi;
  final NapAm napAm;
  final ParentFit father, mother;
  final int score;
  final String level;
  bool? best;
  ChildYear(this.year, this.canChi, this.napAm, this.father, this.mother, this.score, this.level);
}

const Map<String, int> _PARENT_HS = {'sinh': 3, 'duoc-sinh': 2, 'binh': 1, 'khac': -2, 'bi-khac': -3};

ParentFit _parentFit(int childYear, int parentYear, String label) {
  final ch = chiScore(chiOfYear(childYear), chiOfYear(parentYear));
  final cn = napAmOfYear(childYear).hanh;
  final pn = napAmOfYear(parentYear).hanh;
  final hk = hanhRelation(pn, cn);
  final can = canRelation(canOfYear(childYear), canOfYear(parentYear));
  // Cha mẹ sinh con hoặc con sinh cha mẹ đều tốt; con khắc cha mẹ là xấu nhất.
  final hs = _PARENT_HS[hk]!;
  final score = ch.score + hs + (can == 'hop' ? 1 : (can == 'xung' ? -1 : 0));
  final text = [
    'Địa chi: ${CHI[chiOfYear(childYear)]} với ${label.toLowerCase()} tuổi ${CHI[chiOfYear(parentYear)]} — ${ch.labels.join(', ')}.',
    hanhText(pn, cn, label, 'con'),
  ];
  if (can != 'binh') {
    text.add('Thiên can ${CAN[canOfYear(childYear)]} – ${CAN[canOfYear(parentYear)]}: ${can == 'hop' ? 'tương hợp' : 'tương xung'}.');
  }
  return ParentFit(score, ch, hk, can, text);
}

List<ChildYear> childYears(int fatherYear, int motherYear, int from, [int count = 16]) {
  final list = List.generate(count, (i) {
    final year = from + i;
    final father = _parentFit(year, fatherYear, 'Bố');
    final mother = _parentFit(year, motherYear, 'Mẹ');
    final score = _clamp(55 + (father.score + mother.score) * 4.5);
    return ChildYear(year, canChiOfYear(year), napAmOfYear(year), father, mother, score, levelOf(score));
  });
  final top = stableSort(list, (a, b) => b.score - a.score).take(3).where((c) => c.level == 'tot');
  for (final t in top) {
    t.best = true;
  }
  return list;
}

// ---------------- Xem tuổi làm ăn ----------------
class PartnerSide {
  final int year;
  final String canChi;
  final NapAm napAm;
  final CungPhi cungPhi;
  const PartnerSide(this.year, this.canChi, this.napAm, this.cungPhi);
}

class PartnerResult {
  final PartnerSide a, b;
  final ChiScore chi;
  final String hanh, can;
  final DuNien duNien;
  final int score;
  final String level, verdict;
  final List<String> roles, lines;
  const PartnerResult({
    required this.a,
    required this.b,
    required this.chi,
    required this.hanh,
    required this.can,
    required this.duNien,
    required this.score,
    required this.level,
    required this.verdict,
    required this.roles,
    required this.lines,
  });
}

const Map<String, int> _PARTNER_HS = {'sinh': 2, 'duoc-sinh': 2, 'binh': 1, 'khac': -2, 'bi-khac': -2};

PartnerResult partnerFit(int aYear, String aGender, int bYear, String bGender, [String aName = 'Bạn', String bName = 'Đối tác']) {
  PartnerSide side(int y, String g) => PartnerSide(y, canChiOfYear(y), napAmOfYear(y), cungPhi(y, g));
  final a = side(aYear, aGender);
  final b = side(bYear, bGender);
  final chi = chiScore(chiOfYear(aYear), chiOfYear(bYear));
  final hanh = hanhRelation(a.napAm.hanh, b.napAm.hanh);
  final can = canRelation(canOfYear(aYear), canOfYear(bYear));
  final dn = duNien(a.cungPhi.name, b.cungPhi.name);
  final hs = _PARTNER_HS[hanh]!;
  final score = _clamp(55 + chi.score * 3.5 + hs * 4 + (can == 'hop' ? 4 : (can == 'xung' ? -4 : 0)) + dn.score * 3);
  final level = levelOf(score);
  final verdict = level == 'tot'
      ? 'Hai tuổi hợp nhau để làm ăn — dễ đồng lòng, bổ trợ cho nhau.'
      : (level == 'trung'
          ? 'Mức hợp trung bình — làm ăn được nếu phân vai rõ, minh bạch tiền bạc.'
          : 'Hai tuổi có nhiều điểm xung khắc — nên thỏa thuận kỹ, có hợp đồng rõ ràng và người trung gian.');
  final roles = <String>[];
  if (hanh == 'sinh') {
    roles.add('$aName (mệnh ${a.napAm.hanh}) sinh cho $bName (mệnh ${b.napAm.hanh}): $aName hợp vai hỗ trợ, góp vốn, lo hậu cần; $bName hợp đứng mũi chịu sào, đối ngoại.');
  } else if (hanh == 'duoc-sinh') {
    roles.add('$bName (mệnh ${b.napAm.hanh}) sinh cho $aName (mệnh ${a.napAm.hanh}): $bName hợp vai hỗ trợ, góp vốn; $aName hợp vai điều hành, đối ngoại.');
  } else if (hanh == 'khac') {
    roles.add('$aName khắc $bName: $aName dễ nắm quyền quyết định — nên để $bName tự chủ mảng riêng, tránh chồng chéo.');
  } else if (hanh == 'bi-khac') {
    roles.add('$bName khắc $aName: $bName dễ áp đảo — $aName nên giữ mảng chuyên môn riêng và quyền phủ quyết ở việc lớn.');
  } else {
    roles.add('Cùng hành: hai người dễ hiểu nhau nhưng cũng dễ cùng thiếu một mặt — nên tìm thêm người bổ trợ.');
  }
  if (chi.score < 0) roles.add('Địa chi xung khắc: nên giao tiếp qua kế hoạch, số liệu thay vì cảm tính; định kỳ đối soát sổ sách.');
  if (!dn.good) {
    roles.add('Cung phi ${dn.name}: hạn chế ngồi chung phòng làm việc nhiều; chọn hướng bàn làm việc hợp cung phi từng người.');
  } else {
    roles.add('Cung phi ${dn.name}: hợp cùng xây dựng lâu dài.');
  }
  final lines = [
    'Địa chi: ${CHI[chiOfYear(aYear)]} – ${CHI[chiOfYear(bYear)]}: ${chi.labels.join(', ')}.',
    'Ngũ hành nạp âm: ${hanhText(a.napAm.hanh, b.napAm.hanh, aName, bName)}',
    'Thiên can: ${CAN[canOfYear(aYear)]} – ${CAN[canOfYear(bYear)]}: ${can == 'hop' ? 'tương hợp (ngũ hợp)' : (can == 'xung' ? 'tương xung' : 'bình thường')}.',
    'Cung phi: ${dn.text}',
  ];
  return PartnerResult(
    a: a,
    b: b,
    chi: chi,
    hanh: hanh,
    can: can,
    duNien: dn,
    score: score,
    level: level,
    verdict: verdict,
    roles: roles,
    lines: lines,
  );
}

// ---------------- Xem tuổi xông đất ----------------
class XongDatCandidate {
  final int year;
  final String canChi, napAm;
  final int age, score;
  final String level;
  final List<String> reasons, warnings;
  const XongDatCandidate(this.year, this.canChi, this.napAm, this.age, this.score, this.level, this.reasons, this.warnings);
  Map<String, dynamic> toJson() => {
        'year': year,
        'canChi': canChi,
        'napAm': napAm,
        'age': age,
        'score': score,
        'level': level,
        'reasons': reasons,
        'warnings': warnings,
      };
}

/// Chấm điểm một năm sinh làm người xông đất cho gia chủ trong năm mới.
XongDatCandidate xongDatScore(int candidate, int host, int newYear) {
  final reasons = <String>[];
  final warnings = <String>[];
  num s = 0;
  final cc = chiOfYear(candidate);
  final hc = chiScore(cc, chiOfYear(host));
  if (hc.score > 0) reasons.add('${hc.labels.join(', ')} với gia chủ');
  if (hc.score < 0) warnings.add('${hc.labels.join(', ')} với gia chủ');
  s += hc.score * 2;
  final yc = chiScore(cc, chiOfYear(newYear));
  if (yc.score > 0) reasons.add('${yc.labels.join(', ')} với năm ${CHI[chiOfYear(newYear)]}');
  if (yc.score < 0) warnings.add('${yc.labels.join(', ')} với năm ${CHI[chiOfYear(newYear)]}');
  s += yc.score * 1.5;
  final cn = napAmOfYear(candidate).hanh;
  final hn = napAmOfYear(host).hanh;
  final rel = hanhRelation(cn, hn);
  if (rel == 'sinh') {
    s += 4;
    reasons.add('Mệnh $cn sinh mệnh $hn của gia chủ');
  } else if (rel == 'binh') {
    s += 2;
    reasons.add('Cùng mệnh $cn với gia chủ');
  } else if (rel == 'duoc-sinh') {
    s += 1;
  } else if (rel == 'khac') {
    s -= 4;
    warnings.add('Mệnh $cn khắc mệnh $hn của gia chủ');
  } else {
    s -= 1;
  }
  final yn = napAmOfYear(newYear).hanh;
  final ry = hanhRelation(cn, yn);
  if (ry == 'sinh' || ry == 'duoc-sinh' || ry == 'binh') {
    s += 1;
    reasons.add('Mệnh $cn hòa hợp với năm mệnh $yn');
  } else {
    s -= 1;
  }
  final can = canRelation(canOfYear(candidate), canOfYear(host));
  if (can == 'hop') {
    s += 2;
    reasons.add('Can ${CAN[canOfYear(candidate)]} hợp can gia chủ');
  }
  if (can == 'xung') {
    s -= 2;
    warnings.add('Can ${CAN[canOfYear(candidate)]} xung can gia chủ');
  }
  final tt = tamTai(cc, newYear);
  if (tt.pos != null) {
    s -= 4;
    warnings.add('Đang Tam Tai (${tt.posLabel})');
  }
  final th = thaiTue(cc, chiOfYear(newYear));
  if (th.kinds.contains('xung') || th.kinds.contains('trực')) {
    s -= 3;
    warnings.add(th.kinds.contains('xung') ? 'Xung Thái Tuế' : 'Năm tuổi (trực Thái Tuế)');
  }
  final age = tuoiMu(candidate, newYear);
  if (age < 18) {
    s -= 3;
    warnings.add('Còn nhỏ tuổi');
  }
  if (age > 75) {
    s -= 2;
    warnings.add('Tuổi đã cao');
  }
  final score = _clamp(55 + s * 3);
  return XongDatCandidate(candidate, canChiOfYear(candidate), napAmOfYear(candidate).name, age, score, levelOf(score), reasons, warnings);
}

List<XongDatCandidate> xongDatRanking(int host, int newYear, [int from = 1950, int to = 2010, int top = 10]) {
  final all = <XongDatCandidate>[for (var y = from; y <= to; y++) xongDatScore(y, host, newYear)];
  return stableSort(all, (a, b) {
    final d = b.score - a.score;
    return d != 0 ? d : (a.year - host).abs() - (b.year - host).abs();
  }).take(top).toList();
}
