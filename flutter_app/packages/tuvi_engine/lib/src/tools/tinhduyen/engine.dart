// Port của backend/src/tools/tinhduyen/engine.ts.
// Engine tình duyên: hợp tuổi, cung phi bát trạch, bát tự hợp hôn, tên, cung hoàng đạo.
// Tone: 'good' | 'mid' | 'bad'.
import 'dart:math' as math;

import '../../engine/birth.dart' show canChiOfYear, canOfYear, chiOfYear, resolveBirth;
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../gen/tools_tinhduyen_engine.g.dart' as g;
import '../../js.dart';
import '../bazi/engine.dart' show BaziChart, branchRelations, computeBazi, stemRelations;
import '../thansohoc/engine.dart' show expressionNumber, normalizeName, soulNumber;
import '../vanhan/engine.dart' show YearReport, tuoiMu, yearReport;
import '../vanmenh/engine.dart' show CAN_HANH, lifePath;

export '../../engine/constants.dart' show CHI, CON_GIAP;

String toneOf(num s) => s >= 70 ? 'good' : (s >= 50 ? 'mid' : 'bad');
int _clamp(num n, [num a = 5, num b = 98]) => math.max(a, math.min(b, jsRound(n))).toInt();

class Criterion {
  final String key;
  final String title;
  final int score;
  final String label;
  final String detail;
  final int weight;
  const Criterion({
    required this.key,
    required this.title,
    required this.score,
    required this.label,
    required this.detail,
    required this.weight,
  });
  Criterion withTitle(String t) => Criterion(key: key, title: t, score: score, label: label, detail: detail, weight: weight);
  Map<String, dynamic> toJson() =>
      {'key': key, 'title': title, 'score': score, 'label': label, 'weight': weight, 'detail': detail};
}

int weighted(List<Criterion> cs) {
  final w = cs.fold<int>(0, (s, c) => s + c.weight);
  return _clamp(cs.fold<num>(0, (s, c) => s + c.score * c.weight) / w);
}

String verdictText(int score) {
  if (score >= 80) return 'Rất hợp — hai người bổ trợ nhau tốt, dễ đồng lòng xây dựng hạnh phúc.';
  if (score >= 68) return 'Khá hợp — nhiều điểm thuận, chỉ cần vun đắp và nhường nhịn ở vài mặt.';
  if (score >= 52) return 'Trung bình — có hợp có khắc; sự thấu hiểu và cách ứng xử quyết định nhiều hơn tuổi tác.';
  return 'Có nhiều điểm xung khắc theo quan niệm dân gian — cần kiên nhẫn, lắng nghe và dung hòa nhiều hơn.';
}

// ---------------- Con giáp ----------------
/// 'tam-hop' | 'luc-hop' | 'trung' | 'binh' | 'luc-hai' | 'tu-hanh-xung' | 'luc-xung'
String chiPair(int a, int b) {
  a = mod12(a);
  b = mod12(b);
  if (a == b) return 'trung';
  if (mod12(a - b) == 6) return 'luc-xung';
  if ((a + b) % 12 == 1) return 'luc-hop';
  if (a % 4 == b % 4) return 'tam-hop';
  if ((a + b) % 12 == 7) return 'luc-hai';
  if (a % 3 == b % 3) return 'tu-hanh-xung';
  return 'binh';
}

const Map<String, (int, String, String)> _chiPairInfo = {
  'tam-hop': (95, 'Tam hợp', 'Hai tuổi cùng nhóm tam hợp — chí hướng gần nhau, dễ đồng lòng, hỗ trợ nhau làm ăn.'),
  'luc-hop': (90, 'Lục hợp', 'Cặp nhị hợp — gắn bó, bù trừ cho nhau, tình cảm êm ấm.'),
  'trung': (65, 'Cùng tuổi', 'Cùng con giáp — hiểu nhau nhanh nhưng dễ “cứng đầu” giống nhau, cần biết nhường.'),
  'binh': (62, 'Bình hòa', 'Không hợp cũng không xung — mối quan hệ tùy vào sự vun đắp của hai người.'),
  'luc-hai': (38, 'Lục hại', 'Cặp lục hại — dễ hiểu lầm, nghi kỵ nhỏ; nên nói thẳng, tránh để bụng.'),
  'tu-hanh-xung': (35, 'Tứ hành xung', 'Cùng nhóm tứ hành xung — cá tính mạnh, dễ va chạm quan điểm.'),
  'luc-xung': (20, 'Lục xung', 'Cặp đối xung — khác biệt lớn về tính cách và nhịp sống, cần nhiều nhẫn nại.'),
};

Criterion conGiapCriterion(int chiA, int chiB, [int weight = 25]) {
  final k = chiPair(chiA, chiB);
  final (score, label, text) = _chiPairInfo[k]!;
  return Criterion(
    key: 'con-giap',
    title: 'Con giáp',
    score: score,
    label: label,
    weight: weight,
    detail: '${CHI[chiA]} (${CON_GIAP[chiA]}) – ${CHI[chiB]} (${CON_GIAP[chiB]}): $text',
  );
}

// ---------------- Ngũ hành ----------------
/// 'same' | 'a-sinh-b' | 'b-sinh-a' | 'a-khac-b' | 'b-khac-a'
String hanhRel(String a, String b) {
  if (a == b) return 'same';
  if (SINH[a] == b) return 'a-sinh-b';
  if (SINH[b] == a) return 'b-sinh-a';
  if (KHAC[a] == b) return 'a-khac-b';
  return 'b-khac-a';
}

Criterion napAmCriterion(NapAm a, NapAm b, [int weight = 25]) {
  final r = hanhRel(a.hanh, b.hanh);
  final (score, label, text) = r == 'same'
      ? (72, 'Bình hòa', 'Cùng hành — dễ đồng cảm; tránh để cùng “cứng” hoặc cùng “mềm” quá.')
      : r == 'a-sinh-b' || r == 'b-sinh-a'
          ? (
              92,
              'Tương sinh',
              '${r == 'a-sinh-b' ? a.hanh : b.hanh} sinh ${r == 'a-sinh-b' ? b.hanh : a.hanh} — một người nâng đỡ, người kia được bồi đắp.'
            )
          : (
              30,
              'Tương khắc',
              '${r == 'a-khac-b' ? a.hanh : b.hanh} khắc ${r == 'a-khac-b' ? b.hanh : a.hanh} — dễ lấn át nhau; nên tìm hành trung gian để hóa giải.'
            );
  return Criterion(
    key: 'nap-am',
    title: 'Ngũ hành bản mệnh',
    score: score,
    label: label,
    weight: weight,
    detail: '${a.name} (${a.hanh}) – ${b.name} (${b.hanh}): $text',
  );
}

Criterion canCriterion(int canA, int canB, [int weight = 15]) {
  final ha = CAN_HANH[canA];
  final hb = CAN_HANH[canB];
  int score;
  String label, text;
  if ((canA - canB).abs() == 5) {
    (score, label, text) = (92, 'Ngũ hợp', 'Thiên can ngũ hợp — tâm ý dễ hòa, có duyên gắn bó.');
  } else if ((canA - canB).abs() == 6) {
    (score, label, text) = (28, 'Tương xung', 'Thiên can tương xung — cách nghĩ, cách làm dễ ngược nhau.');
  } else if (canA == canB) {
    (score, label, text) = (65, 'Trùng can', 'Cùng thiên can — giống nhau nhiều, dễ cạnh tranh ngầm.');
  } else {
    final r = hanhRel(ha, hb);
    (score, label, text) = r == 'same'
        ? (68, 'Bình hòa', 'Can cùng hành — bình hòa.')
        : r == 'a-sinh-b' || r == 'b-sinh-a'
            ? (80, 'Tương sinh', 'Can tương sinh — hỗ trợ nhau.')
            : (40, 'Tương khắc', 'Can tương khắc — cần dung hòa.');
  }
  return Criterion(
    key: 'thien-can',
    title: 'Thiên can',
    score: score,
    label: label,
    weight: weight,
    detail: '${CAN[canA]} ($ha) – ${CAN[canB]} ($hb): $text',
  );
}

// ---------------- Cung phi bát trạch ----------------
class Quai {
  final int so;
  final String name, hanh;

  /// 'Đông tứ mệnh' | 'Tây tứ mệnh'
  final String nhom;
  const Quai(this.so, this.name, this.hanh, this.nhom);
  Map<String, dynamic> toJson() => {'so': so, 'name': name, 'hanh': hanh, 'nhom': nhom};
}

const Map<int, (String, String, String)> _quai = {
  1: ('Khảm', 'Thủy', 'Đông tứ mệnh'),
  2: ('Khôn', 'Thổ', 'Tây tứ mệnh'),
  3: ('Chấn', 'Mộc', 'Đông tứ mệnh'),
  4: ('Tốn', 'Mộc', 'Đông tứ mệnh'),
  6: ('Càn', 'Kim', 'Tây tứ mệnh'),
  7: ('Đoài', 'Kim', 'Tây tứ mệnh'),
  8: ('Cấn', 'Thổ', 'Tây tứ mệnh'),
  9: ('Ly', 'Hỏa', 'Đông tứ mệnh'),
};

/// Cung phi theo năm âm lịch: nam (2 − năm) mod 9, nữ (năm − 5) mod 9; 0→9; số 5 → Khôn (nam) / Cấn (nữ).
Quai cungPhi(int lunarYear, String gender) {
  var n = gender == 'nam' ? mod(2 - lunarYear, 9) : mod(lunarYear - 5, 9);
  if (n == 0) n = 9;
  if (n == 5) n = gender == 'nam' ? 2 : 8;
  final q = _quai[n]!;
  return Quai(n, q.$1, q.$2, q.$3);
}

const Map<String, List<List<int>>> _duNienPairs = {
  'Sinh Khí': [[1, 4], [2, 8], [3, 9], [6, 7]],
  'Thiên Y': [[1, 3], [2, 7], [4, 9], [6, 8]],
  'Diên Niên': [[1, 9], [2, 6], [3, 4], [7, 8]],
  'Tuyệt Mệnh': [[1, 2], [3, 7], [4, 8], [6, 9]],
  'Ngũ Quỷ': [[1, 8], [2, 4], [3, 6], [7, 9]],
  'Lục Sát': [[1, 6], [2, 9], [3, 8], [4, 7]],
  'Họa Hại': [[1, 7], [2, 3], [4, 6], [8, 9]],
};

String duNien(int a, int b) {
  if (a == b) return 'Phục Vị';
  for (final e in _duNienPairs.entries) {
    if (e.value.any((p) => (p[0] == a && p[1] == b) || (p[0] == b && p[1] == a))) return e.key;
  }
  throw JsError('Không xác định được du niên $a-$b');
}

final Map<String, (int, String)> DU_NIEN_INFO = {
  for (final e in g.DU_NIEN_INFO.entries) e.key: ((e.value as List)[0] as int, (e.value as List)[1] as String),
};

Criterion cungPhiCriterion(Quai qa, Quai qb, [int weight = 20]) {
  final d = duNien(qa.so, qb.so);
  final (score, text) = DU_NIEN_INFO[d]!;
  return Criterion(
    key: 'cung-phi',
    title: 'Cung phi bát trạch',
    score: score,
    label: d,
    weight: weight,
    detail: '${qa.name} (${qa.nhom}) – ${qb.name} (${qb.nhom}): $text',
  );
}

// ---------------- Thần số học ----------------
int _numGroup(int n) => const [0, 0, 1, 2, 1, 0, 2, 0, 1, 2][n];
const _groupName = ['Trí tuệ (1-5-7)', 'Thực tế (2-4-8)', 'Cảm xúc – sáng tạo (3-6-9)'];
const _tense = [[4, 5], [1, 8], [3, 4], [2, 5], [7, 8]];
int singleDigit(int n) => n == 11 ? 2 : (n == 22 ? 4 : (n == 33 ? 6 : n));

class NumberCompat {
  final int score;
  final String label, text;
  const NumberCompat(this.score, this.label, this.text);
  Map<String, dynamic> toJson() => {'score': score, 'label': label, 'text': text};
}

NumberCompat numberCompat(int x, int y) {
  final a = singleDigit(x);
  final b = singleDigit(y);
  if (_tense.any((p) => (p[0] == a && p[1] == b) || (p[0] == b && p[1] == a))) {
    return NumberCompat(
        45, 'Cần dung hòa', 'Số $a và $b có nhịp sống khác nhau — một bên cần ổn định, bên kia cần tự do hoặc khẳng định.');
  }
  if (a == b) return NumberCompat(75, 'Đồng điệu', 'Cùng số $a — hiểu nhau sâu nhưng dễ chung khuyết điểm.');
  if (_numGroup(a) == _numGroup(b)) {
    return NumberCompat(88, 'Cùng nhóm', 'Cùng nhóm ${_groupName[_numGroup(a)]} — cách nghĩ và giá trị sống gần nhau.');
  }
  return NumberCompat(62, 'Bổ sung',
      'Nhóm ${_groupName[_numGroup(a)]} và ${_groupName[_numGroup(b)]} — khác biệt có thể bù trừ nếu biết tôn trọng.');
}

Criterion lifePathCriterion(int lpA, int lpB, [int weight = 15]) {
  final c = numberCompat(lpA, lpB);
  return Criterion(
      key: 'so-chu-dao', title: 'Số chủ đạo', score: c.score, label: c.label, weight: weight, detail: '$lpA – $lpB: ${c.text}');
}

// ---------------- Se duyên ----------------
class PersonBasics {
  final BirthInput input;
  final String label;
  final int lunarYear, can, chi;
  final String canChi;
  final NapAm napAm;
  final Quai quai;
  final int lifePath;
  final ({int day, int month, int year}) solar;
  const PersonBasics({
    required this.input,
    required this.label,
    required this.lunarYear,
    required this.can,
    required this.chi,
    required this.canChi,
    required this.napAm,
    required this.quai,
    required this.lifePath,
    required this.solar,
  });
  Map<String, dynamic> toJson() => {
        'input': input.toJson(),
        'label': label,
        'lunarYear': lunarYear,
        'can': can,
        'chi': chi,
        'canChi': canChi,
        'napAm': napAm.toJson(),
        'quai': quai.toJson(),
        'lifePath': lifePath,
        'solar': {'day': solar.day, 'month': solar.month, 'year': solar.year},
      };
}

PersonBasics basics(BirthInput input, String label) {
  final b = resolveBirth(input);
  final y = b.lunar.year;
  final can = canOfYear(y);
  final chi = chiOfYear(y);
  return PersonBasics(
    input: input,
    label: (input.name != null && input.name!.isNotEmpty) ? input.name! : label,
    lunarYear: y,
    can: can,
    chi: chi,
    canChi: canChiOfYear(y),
    napAm: napAm(can, chi),
    quai: cungPhi(y, input.gender),
    lifePath: lifePath(b.solar.year, b.solar.month, b.solar.day),
    solar: (day: b.solar.day, month: b.solar.month, year: b.solar.year),
  );
}

class SeDuyenResult {
  final PersonBasics a, b;
  final List<Criterion> criteria;
  final int score;
  final String verdict;
  const SeDuyenResult(this.a, this.b, this.criteria, this.score, this.verdict);
}

SeDuyenResult seDuyen(BirthInput ia, BirthInput ib) {
  final a = basics(ia, 'Bạn');
  final b = basics(ib, 'Người ấy');
  final criteria = [
    conGiapCriterion(a.chi, b.chi),
    napAmCriterion(a.napAm, b.napAm),
    canCriterion(a.can, b.can),
    cungPhiCriterion(a.quai, b.quai),
    lifePathCriterion(a.lifePath, b.lifePath),
  ];
  final score = weighted(criteria);
  return SeDuyenResult(a, b, criteria, score, verdictText(score));
}

// ---------------- Xem tuổi kết hôn ----------------
class MarriagePartner {
  final int age;
  final List<String> issues;
  final String level;
  const MarriagePartner(this.age, this.issues, this.level);
}

class MarriageYear {
  final int year;
  final String canChi;
  final int age;
  final YearReport report;
  final List<String> issues;
  String level;
  MarriagePartner? partner;
  MarriageYear(this.year, this.canChi, this.age, this.report, this.issues, this.level);
}

({List<String> issues, String level}) _marriageIssues(YearReport r, String gender) {
  final issues = <String>[];
  var bad = false;
  var warn = false;
  if (r.kimLau.pham) {
    issues.add(gender == 'nu' ? 'Phạm ${r.kimLau.kind}' : '${r.kimLau.kind} (thường chỉ xét cho nữ)');
    if (gender == 'nu') bad = true;
  }
  if (r.tamTai.pos != null) {
    issues.add('Tam Tai (${r.tamTai.posLabel})');
    warn = true;
  }
  if (r.thaiTue.kinds.contains('xung')) {
    issues.add('Xung Thái Tuế');
    bad = true;
  } else if (r.thaiTue.kinds.contains('trực')) {
    issues.add('Năm tuổi (Trực Thái Tuế)');
    warn = true;
  } else if (r.thaiTue.kinds.isNotEmpty) {
    issues.add('${r.thaiTue.kinds.map((k) => k[0].toUpperCase() + k.substring(1)).join(', ')} Thái Tuế');
  }
  if (r.hoangOc != null && !r.hoangOc!.good) issues.add('${r.hoangOc!.name} (xét khi làm nhà)');
  return (issues: issues, level: bad ? 'bad' : (warn ? 'mid' : 'good'));
}

String _worse(String x, String y) => x == 'bad' || y == 'bad' ? 'bad' : (x == 'mid' || y == 'mid' ? 'mid' : 'good');

List<MarriageYear> marriageYears(BirthInput main, int fromYear, [int count = 10, BirthInput? partner]) {
  final pm = basics(main, 'Bạn');
  final pp = partner != null ? basics(partner, 'Người ấy') : null;
  final out = <MarriageYear>[];
  for (var y = fromYear; y < fromYear + count; y++) {
    if (tuoiMu(pm.lunarYear, y) < 1) continue;
    final r = yearReport(pm.lunarYear, main.gender, y);
    final m = _marriageIssues(r, main.gender);
    final row = MarriageYear(y, canChiOfYear(y), r.age, r, m.issues, m.level);
    if (pp != null && partner != null && tuoiMu(pp.lunarYear, y) >= 1) {
      final rp = yearReport(pp.lunarYear, partner.gender, y);
      final p = _marriageIssues(rp, partner.gender);
      row.partner = MarriagePartner(rp.age, p.issues, p.level);
      row.level = _worse(row.level, p.level);
    }
    out.add(row);
  }
  return out;
}

// ---------------- Bát tự hợp hôn ----------------
class HopHonResult {
  final BaziChart a, b;
  final List<Criterion> criteria;
  final int score;
  final String verdict;
  const HopHonResult(this.a, this.b, this.criteria, this.score, this.verdict);
}

Criterion _dm(int score, String label, String detail) =>
    Criterion(key: 'nhat-chu', title: 'Nhật chủ (can ngày)', weight: 30, score: score, label: label, detail: detail);

Criterion _dayMasterCriterion(BaziChart a, BaziChart b) {
  final ca = a.dayMaster.can;
  final cb = b.dayMaster.can;
  final head = '${a.dayMaster.name} ${a.dayMaster.hanh} – ${b.dayMaster.name} ${b.dayMaster.hanh}';
  final sr = stemRelations(ca, cb);
  if (sr.any((r) => r.kind == 'Thiên can ngũ hợp')) {
    return _dm(95, 'Ngũ hợp',
        '$head: thiên can ngũ hợp (${sr[0].detail}) — cặp nhật chủ hút nhau tự nhiên, rất có duyên vợ chồng.');
  }
  if (sr.any((r) => r.kind == 'Thiên can tương xung')) {
    return _dm(30, 'Tương xung', '$head: nhật chủ tương xung — cá tính đối lập, dễ tranh cãi.');
  }
  final r = hanhRel(a.dayMaster.hanh, b.dayMaster.hanh);
  final male = a.gender == 'nam' ? 'a' : (b.gender == 'nam' ? 'b' : null);
  if ((r == 'a-khac-b' && male == 'a' && b.gender == 'nu') || (r == 'b-khac-a' && male == 'b' && a.gender == 'nu')) {
    return _dm(85, 'Đúng ngôi',
        '$head: nhật chủ nam khắc nhật chủ nữ — với nam, vợ là Tài tinh; với nữ, chồng là Quan tinh: đúng ngôi phu thê.');
  }
  if (r == 'a-khac-b' || r == 'b-khac-a') {
    return _dm(42, 'Tương khắc', '$head: nhật chủ tương khắc ngược ngôi — một bên dễ lấn át, cần mềm mỏng.');
  }
  if (r == 'same') return _dm(66, 'Tỷ hòa', '$head: cùng hành — như bạn đồng hành, bình đẳng nhưng dễ cạnh tranh.');
  return _dm(80, 'Tương sinh', '$head: nhật chủ tương sinh — một người nâng đỡ, chăm lo cho người kia.');
}

Criterion _phuTheCriterion(BaziChart a, BaziChart b) {
  final da = a.pillars[2].chi;
  final db = b.pillars[2].chi;
  final rels = [...branchRelations(da, db)];
  if (da != db && da % 4 == db % 4 && !rels.any((r) => r.kind == 'Bán hợp')) {
    rels.add((kind: 'Tam hợp', detail: 'cùng nhóm tam hợp'));
  }
  final kinds = rels.map((r) => r.kind).toList();
  var score = 60;
  var label = 'Bình hòa';
  if (kinds.contains('Lục xung')) {
    (score, label) = (25, 'Lục xung');
  } else if (kinds.contains('Tương hình')) {
    (score, label) = (35, 'Tương hình');
  } else if (kinds.contains('Tương hại')) {
    (score, label) = (45, 'Tương hại');
  } else if (kinds.contains('Lục hợp')) {
    (score, label) = (92, 'Lục hợp');
  } else if (kinds.contains('Tam hợp')) {
    (score, label) = (88, 'Tam hợp');
  } else if (kinds.contains('Bán hợp')) {
    (score, label) = (80, 'Bán hợp');
  } else if (kinds.contains('Tự hình')) {
    (score, label) = (50, 'Tự hình');
  }
  final text = score >= 80
      ? 'cung phu thê hòa hợp — đời sống vợ chồng gắn bó, ấm áp.'
      : score >= 55
          ? 'cung phu thê bình hòa — không xung không hợp, hạnh phúc do vun đắp.'
          : 'cung phu thê có xung/hình/hại — dễ bất đồng trong sinh hoạt chung, nên dành thời gian thấu hiểu.';
  final relText = rels.map((r) => r.kind + (r.detail.isNotEmpty ? ' (${r.detail})' : '')).join(', ');
  return Criterion(
    key: 'phu-the',
    title: 'Cung phu thê (chi ngày)',
    score: score,
    label: label,
    weight: 30,
    detail: '${CHI[da]} – ${CHI[db]}: ${relText.isNotEmpty ? relText : 'không có quan hệ đặc biệt'}; $text',
  );
}

Criterion _nguHanhCriterion(BaziChart a, BaziChart b) {
  double give(BaziChart x, BaziChart y) =>
      y.tallyPct[x.gods.dung]! + y.tallyPct[x.gods.hy]! * 0.6 - y.tallyPct[x.gods.ky]! * 0.6;
  final fit = give(a, b) + give(b, a);
  final score = _clamp(45 + fit * 0.9, 15, 96);
  final an = a.name.isNotEmpty ? a.name : 'Bạn';
  final bn = b.name.isNotEmpty ? b.name : 'Người ấy';
  return Criterion(
    key: 'ngu-hanh',
    title: 'Ngũ hành bổ sung',
    score: score,
    weight: 25,
    label: score >= 70 ? 'Bổ trợ tốt' : (score >= 50 ? 'Bổ trợ vừa' : 'Ít bổ trợ'),
    detail:
        '$an cần ${a.gods.dung} (dụng), ${a.gods.hy} (hỷ) — tứ trụ người ấy có ${a.gods.dung} ${b.tallyPct[a.gods.dung]}%, ${a.gods.hy} ${b.tallyPct[a.gods.hy]}%. '
        '$bn cần ${b.gods.dung}, ${b.gods.hy} — tứ trụ của bạn có ${b.gods.dung} ${a.tallyPct[b.gods.dung]}%, ${b.gods.hy} ${a.tallyPct[b.gods.hy]}%. '
        '${score >= 70 ? 'Hai lá số bù cho nhau chỗ thiếu — ở cạnh nhau dễ thuận việc.' : score >= 50 ? 'Có bổ trợ một phần.' : 'Hành mỗi người cần lại ít ở người kia, thậm chí trùng kỵ thần — nên chủ động hỗ trợ nhau bằng hành động.'}',
  );
}

HopHonResult hopHon(BirthInput ia, BirthInput ib) {
  final a = computeBazi(ia);
  final b = computeBazi(ib);
  final criteria = [
    _dayMasterCriterion(a, b),
    _phuTheCriterion(a, b),
    _nguHanhCriterion(a, b),
    conGiapCriterion(a.pillars[0].chi, b.pillars[0].chi, 15).withTitle('Trụ năm (con giáp)'),
  ];
  final score = weighted(criteria);
  return HopHonResult(a, b, criteria, score, verdictText(score));
}

// ---------------- Bói tình yêu theo tên ----------------
final List<String> FLAMES = List.unmodifiable(g.FLAMES.cast<String>());
final Map<String, String> FLAMES_TEXT = Map.unmodifiable(g.FLAMES_TEXT.cast<String, String>());

class CancelResult {
  final String restA, restB;
  final int count;
  const CancelResult(this.restA, this.restB, this.count);
  Map<String, dynamic> toJson() => {'restA': restA, 'restB': restB, 'count': count};
}

/// Gạch chữ cái chung của hai tên (mỗi chữ khớp một lần), trả về số chữ còn lại.
CancelResult cancelLetters(String a, String b) {
  final xa = normalizeName(a).replaceAll(' ', '').split('');
  final xb = normalizeName(b).replaceAll(' ', '').split('');
  final restA = <String>[];
  for (final ch in xa) {
    final i = xb.indexOf(ch);
    if (i >= 0) {
      xb.removeAt(i);
    } else {
      restA.add(ch);
    }
  }
  return CancelResult(restA.join(), xb.join(), restA.length + xb.length);
}

String flames(int count) {
  final list = [...FLAMES];
  if (count <= 0) return 'Vợ chồng';
  var i = 0;
  while (list.length > 1) {
    i = (i + count - 1) % list.length;
    list.removeAt(i);
  }
  return list[0];
}

class LovesResult {
  final List<int> counts;
  final List<List<int>> steps;
  final int percent;
  const LovesResult(this.counts, this.steps, this.percent);
  Map<String, dynamic> toJson() => {'counts': counts, 'steps': steps, 'percent': percent};
}

/// Trò “LOVES”: đếm L, O, V, E, S trong hai tên rồi cộng cặp kề nhau tới khi còn 2 chữ số.
LovesResult lovesPercent(String a, String b) {
  final s = normalizeName('$a $b').split('');
  final counts = ['L', 'O', 'V', 'E', 'S'].map((c) => s.where((x) => x == c).length).toList();
  final steps = <List<int>>[counts];
  var cur = counts;
  var guard = 0;
  while (cur.length > 2 && guard++ < 20) {
    final next = <int>[];
    for (var i = 0; i < cur.length - 1; i++) {
      next.add((cur[i] + cur[i + 1]) % 10);
    }
    steps.add(next);
    cur = next;
  }
  final raw = cur.length == 2 ? cur[0] * 10 + cur[1] : (cur.isNotEmpty ? cur[0] : 0);
  return LovesResult(counts, steps, math.max(12, math.min(99, raw == 0 ? 50 : raw)));
}

class NameSide {
  final String name;
  final int expression, soul;
  const NameSide(this.name, this.expression, this.soul);
  Map<String, dynamic> toJson() => {'name': name, 'expression': expression, 'soul': soul};
}

class NameLoveResult {
  final NameSide a, b;
  final NumberCompat expr, soul;
  final CancelResult cancel;
  final String flames;
  final LovesResult loves;
  final int score;
  const NameLoveResult(this.a, this.b, this.expr, this.soul, this.cancel, this.flames, this.loves, this.score);
  Map<String, dynamic> toJson() => {
        'a': a.toJson(),
        'b': b.toJson(),
        'expr': expr.toJson(),
        'soul': soul.toJson(),
        'cancel': cancel.toJson(),
        'flames': flames,
        'loves': loves.toJson(),
        'score': score,
      };
}

NameLoveResult nameLove(String nameA, String nameB) {
  if (normalizeName(nameA).isEmpty || normalizeName(nameB).isEmpty) {
    throw JsError('Vui lòng nhập tên của cả hai người.');
  }
  final a = NameSide(nameA.trim(), expressionNumber(nameA), soulNumber(nameA));
  final b = NameSide(nameB.trim(), expressionNumber(nameB), soulNumber(nameB));
  final expr = numberCompat(a.expression, b.expression);
  final soul = numberCompat(a.soul, b.soul);
  final cancel = cancelLetters(nameA, nameB);
  final loves = lovesPercent(nameA, nameB);
  final score = _clamp(soul.score * 0.35 + expr.score * 0.3 + loves.percent * 0.35);
  return NameLoveResult(a, b, expr, soul, cancel, flames(cancel.count), loves, score);
}

// ---------------- Cung hoàng đạo ----------------
/// SIGNS[i]: {idx, name, latin, symbol, from: [d, m], to: [d, m], element, modality, trait}.
final List<Map<String, dynamic>> SIGNS = List.unmodifiable(g.SIGNS.cast<Map<String, dynamic>>());

Map<String, dynamic> signOf(int day, int month) {
  for (final s in SIGNS) {
    final f = s['from'] as List, t = s['to'] as List;
    if ((month == f[1] && day >= (f[0] as int)) || (month == t[1] && day <= (t[0] as int))) return s;
  }
  throw JsError('Ngày không hợp lệ');
}

const Map<String, (int, String)> _elementPair = {
  'same': (85, 'Cùng nguyên tố — hiểu ý nhau tự nhiên, chung “tần số”.'),
  'Lửa-Khí': (82, 'Lửa gặp Khí — Khí thổi bùng ngọn lửa: hứng khởi, nhiều ý tưởng, vui vẻ.'),
  'Đất-Nước': (82, 'Đất gặp Nước — nuôi dưỡng nhau: an toàn, ấm áp, bền vững.'),
  'Lửa-Đất': (52, 'Lửa và Đất — một bên bốc đồng, một bên thận trọng; học được nhiều nếu kiên nhẫn.'),
  'Khí-Nước': (52, 'Khí và Nước — lý trí gặp cảm xúc; cần học cách nói chuyện bằng “ngôn ngữ” của nhau.'),
  'Lửa-Nước': (38, 'Lửa và Nước — đam mê mãnh liệt nhưng dễ dập tắt nhau; cần nhiều dịu dàng.'),
  'Đất-Khí': (40, 'Đất và Khí — thực tế gặp bay bổng; dễ thấy người kia “khó hiểu”.'),
};

(int, String) _elementPairOf(String a, String b) {
  if (a == b) return _elementPair['same']!;
  return _elementPair['$a-$b'] ?? _elementPair['$b-$a']!;
}

const Map<int, (String, int, String)> _aspect = {
  0: ('Trùng cung', 0, 'cùng cung — như soi gương, rất hiểu nhưng dễ chung điểm yếu'),
  1: ('Bán lục hợp', -4, 'cung kề nhau — khác biệt tinh tế, cần thời gian làm quen'),
  2: ('Lục hợp', 8, 'góc lục hợp — dễ thành bạn tốt, hợp tác trôi chảy'),
  3: ('Vuông góc', -10, 'góc vuông — va chạm, thử thách nhưng kích thích trưởng thành'),
  4: ('Tam hợp', 10, 'góc tam hợp — hài hòa tự nhiên, rất dễ chịu khi ở cạnh nhau'),
  5: ('Lệch pha', -6, 'góc lệch — nhịp sống khó khớp, cần điều chỉnh'),
  6: ('Đối đỉnh', 4, 'đối cung — hút nhau mạnh vì bù trừ, cũng dễ giằng co'),
};

class ZodiacMatch {
  final Map<String, dynamic> a, b;
  final String aspect, aspectText, elementText;
  final int love, friend, work, overall;
  final String modalityText;
  const ZodiacMatch(this.a, this.b, this.aspect, this.aspectText, this.elementText, this.love, this.friend, this.work,
      this.overall, this.modalityText);
}

ZodiacMatch zodiacMatch(int ia, int ib) {
  final a = SIGNS[mod12(ia)];
  final b = SIGNS[mod12(ib)];
  final ai = a['idx'] as int, bi = b['idx'] as int;
  final d = math.min(mod12(ai - bi), mod12(bi - ai));
  final (aspect, bonus, aspectText) = _aspect[d]!;
  final (base, elementText) = _elementPairOf(a['element'] as String, b['element'] as String);
  final sameMod = a['modality'] == b['modality'];
  final modalityText = sameMod
      ? a['modality'] == 'Tiên phong'
          ? 'Cùng “Tiên phong” — ai cũng muốn cầm lái, cần chia vai rõ ràng.'
          : a['modality'] == 'Kiên định'
              ? 'Cùng “Kiên định” — bền bỉ nhưng khó nhượng bộ.'
              : 'Cùng “Linh hoạt” — dễ thích nghi nhưng thiếu người chốt quyết định.'
      : '${a['modality']} gặp ${b['modality']} — vai trò bổ sung: người khởi xướng, người giữ nhịp, người xoay xở.';
  final love = _clamp(base + bonus + (d == 6 ? 6 : 0));
  final friend = _clamp(base + bonus * 1.2 + (d == 2 ? 4 : 0));
  final work =
      _clamp(base * 0.7 + 20 + (sameMod ? (a['modality'] == 'Linh hoạt' ? -4 : -10) : 6) + bonus * 0.5);
  return ZodiacMatch(
      a, b, aspect, aspectText, elementText, love, friend, work, _clamp((love * 2 + friend + work) / 4), modalityText);
}
