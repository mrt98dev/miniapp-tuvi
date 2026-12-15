// Port của backend/src/tools/phongthuy/numbers.ts.
// Bói số (điện thoại, biển số): quẻ 80 số, nút, ngũ hành, âm dương, cặp số dân gian.
// Level: 'dai-cat' | 'cat' | 'ban' | 'hung'. Rel: 'sinh-menh' | 'binh-hoa' | 'menh-khac' | 'menh-sinh' | 'khac-menh'.
import '../../engine/birth.dart';
import '../../engine/constants.dart';
import '../../gen/tools_phongthuy_numbers.g.dart' as g;
import '../../js.dart';

final Map<String, String> LEVEL_LABEL = Map.unmodifiable(g.LEVEL_LABEL.cast<String, String>());

class QueInfo {
  final String level, meaning;
  const QueInfo(this.level, this.meaning);
  Map<String, dynamic> toJson() => {'level': level, 'meaning': meaning};
}

/// Bảng 80 số (1…80).
final List<QueInfo> QUE80 = List.unmodifiable([
  for (final x in g.QUE80) QueInfo((x as Map)['level'] as String, x['meaning'] as String),
]);

final _nonDigit = RegExp(r'\D');

/// 4 số cuối chia 80, lấy phần dư (dư 0 → 80).
int que80(String digits) {
  final d = digits.replaceAll(_nonDigit, '');
  final tail = d.length > 4 ? d.substring(d.length - 4) : d;
  final r = int.parse(tail.isEmpty ? '0' : tail) % 80;
  return r == 0 ? 80 : r;
}

int nut(String digits) {
  final s = digits.replaceAll(_nonDigit, '').split('').fold(0, (a, d) => a + int.parse(d));
  return s % 10 == 0 ? 10 : s % 10;
}

final List<String> DIGIT_HANH = List.unmodifiable(g.DIGIT_HANH.cast<String>());

String relation(String h, String menh) {
  if (h == menh) return 'binh-hoa';
  if (SINH[h] == menh) return 'sinh-menh';
  if (SINH[menh] == h) return 'menh-sinh';
  if (KHAC[h] == menh) return 'khac-menh';
  return 'menh-khac';
}

final Map<String, String> REL_LABEL = Map.unmodifiable(g.REL_LABEL.cast<String, String>());
const Map<String, num> _REL_SCORE = {'sinh-menh': 1, 'binh-hoa': 0.85, 'menh-khac': 0.5, 'menh-sinh': 0.4, 'khac-menh': 0};

NapAm menhOfYear(int lunarYear) => napAm(canOfYear(lunarYear), chiOfYear(lunarYear));

class Pair {
  final String text, meaning;
  final bool good;
  const Pair(this.text, this.meaning, this.good);
  Map<String, dynamic> toJson() => {'text': text, 'meaning': meaning, 'good': good};
}

const Map<String, (String, bool)> _PAIRS = {
  '68': ('Lộc phát', true), '86': ('Phát lộc', true), '66': ('Lộc lộc', true), '88': ('Phát phát', true),
  '99': ('Trường cửu', true), '39': ('Thần tài nhỏ', true), '79': ('Thần tài lớn', true), '38': ('Ông địa nhỏ', true),
  '78': ('Ông địa lớn', true), '83': ('Phát tài', true), '18': ('Mãi phát', true), '28': ('Mãi phát (nhị phát)', true),
  '69': ('Lộc vững bền', true), '89': ('Phát mãi', true),
  '49': ('Dân gian kiêng (“bốn chín chưa qua”)', false), '53': ('Dân gian kiêng (“năm ba chưa qua”)', false),
  '13': ('Số kém may theo quan niệm phương Tây', false), '44': ('Âm gần “tử tử”, nhiều người kiêng', false),
};

List<Pair> notablePairs(String digits) {
  final d = digits.replaceAll(_nonDigit, '');
  final seen = <String>{};
  final out = <Pair>[];
  for (var i = 0; i < d.length - 1; i++) {
    final p = d.substring(i, i + 2);
    final v = _PAIRS[p];
    if (v != null && !seen.contains(p)) {
      seen.add(p);
      out.add(Pair(p, v.$1, v.$2));
    }
  }
  return out;
}

final _sameRe = RegExp(r'^(\d)\1+$');

/// Kiểu số đẹp ở đuôi: tứ quý, tam hoa, sảnh tiến, lặp, gánh.
List<String> patterns(String digits) {
  final d = digits.replaceAll(_nonDigit, '');
  final out = <String>[];
  String tail(int n) => d.length > n ? d.substring(d.length - n) : d;
  bool same(String s) => s.length > 1 && _sameRe.hasMatch(s);
  if (d.length >= 5 && same(tail(5))) {
    out.add('Ngũ quý ${tail(5)}');
  } else if (d.length >= 4 && same(tail(4))) {
    out.add('Tứ quý ${tail(4)}');
  } else if (d.length >= 3 && same(tail(3))) {
    out.add('Tam hoa ${tail(3)}');
  }
  for (final n in [5, 4, 3]) {
    final t = tail(n);
    var ok = t.length == n;
    for (var i = 1; ok && i < t.length; i++) {
      if (int.parse(t[i]) != int.parse(t[i - 1]) + 1) ok = false;
    }
    if (ok) {
      out.add('Sảnh tiến $t');
      break;
    }
  }
  final t4 = tail(4);
  if (t4.length == 4 && t4[0] == t4[2] && t4[1] == t4[3] && t4[0] != t4[1]) out.add('Số lặp $t4');
  if (t4.length == 4 && t4[0] == t4[3] && t4[1] == t4[2] && t4[0] != t4[1]) out.add('Số gánh $t4');
  return out;
}

class ScorePart {
  final String label;
  final num value;
  final num max;
  final String note;
  const ScorePart(this.label, this.value, this.max, this.note);
  Map<String, dynamic> toJson() => {'label': label, 'value': value, 'max': max, 'note': note};
}

class NumberMenh {
  final int year;
  final String name, hanh;
  final int good, bad;
  final String rel;
  const NumberMenh(this.year, this.name, this.hanh, this.good, this.bad, this.rel);
  Map<String, dynamic> toJson() => {'year': year, 'name': name, 'hanh': hanh, 'good': good, 'bad': bad, 'rel': rel};
}

class NumberReport {
  final String digits;
  final int que;
  final QueInfo queInfo;
  final int nut;

  /// Thứ tự khóa: Kim, Mộc, Thủy, Hỏa, Thổ.
  final Map<String, int> hanhCount;
  final int duong, am;
  final List<Pair> pairs;
  final List<String> patterns;
  final NumberMenh? menh;
  final List<ScorePart> parts;
  final num score;
  const NumberReport({
    required this.digits,
    required this.que,
    required this.queInfo,
    required this.nut,
    required this.hanhCount,
    required this.duong,
    required this.am,
    required this.pairs,
    required this.patterns,
    required this.menh,
    required this.parts,
    required this.score,
  });
}

const Map<String, num> _QUE_SCORE = {'dai-cat': 3, 'cat': 2.5, 'ban': 1.5, 'hung': 0.5};

/// Chấm điểm dãy số trên thang 10: quẻ 80 số (3), nút (2), âm dương (2), hợp mệnh (3).
/// Không có năm sinh thì phần hợp mệnh tính theo cặp số đẹp/xấu.
NumberReport analyzeNumber(String raw, [int? lunarYear]) {
  final digits = raw.replaceAll(_nonDigit, '');
  final q = que80(digits);
  final queInfo = QUE80[q - 1];
  final n = nut(digits);
  final hanhCount = <String, int>{'Kim': 0, 'Mộc': 0, 'Thủy': 0, 'Hỏa': 0, 'Thổ': 0};
  var duong = 0;
  for (final c in digits.split('')) {
    final v = int.parse(c);
    hanhCount[DIGIT_HANH[v]] = hanhCount[DIGIT_HANH[v]]! + 1;
    if (v % 2 != 0) duong++;
  }
  final am = digits.length - duong;
  final pairs = notablePairs(digits);
  final pats = patterns(digits);

  final parts = <ScorePart>[];
  parts.add(ScorePart('Quẻ 80 số', _QUE_SCORE[queInfo.level]!, 3, 'Số $q: ${LEVEL_LABEL[queInfo.level]}'));
  final num nutScore = n >= 9 ? 2 : (n >= 7 ? 1.5 : (n >= 5 ? 1 : 0.5));
  parts.add(ScorePart('Nút', nutScore, 2, '$n nút${n >= 9 ? ' (nút cao, rất đẹp)' : (n <= 3 ? ' (nút thấp)' : '')}'));
  final diff = (duong - am).abs();
  final num adScore = diff <= 2 ? 2 : (diff <= 4 ? 1 : 0.5);
  parts.add(ScorePart(
    'Âm dương',
    adScore,
    2,
    '$duong số dương (lẻ), $am số âm (chẵn) — ${diff <= 2 ? 'cân bằng' : (duong > am ? 'thiên dương' : 'thiên âm')}',
  ));

  NumberMenh? menh;
  if (lunarYear != null && lunarYear != 0) {
    final m = menhOfYear(lunarYear);
    num sum = 0;
    var good = 0;
    var bad = 0;
    for (final c in digits.split('')) {
      final r = relation(DIGIT_HANH[int.parse(c)], m.hanh);
      sum += _REL_SCORE[r]!;
      if (r == 'sinh-menh' || r == 'binh-hoa') good++;
      if (r == 'khac-menh') bad++;
    }
    final last = relation(DIGIT_HANH[digits.isEmpty ? 0 : int.parse(digits[digits.length - 1])], m.hanh);
    menh = NumberMenh(lunarYear, m.name, m.hanh, good, bad, last);
    final v = digits.isNotEmpty ? (sum / digits.length) * 3 : 0;
    parts.add(ScorePart('Hợp mệnh', jsRound(v * 10) / 10, 3, 'Mệnh ${m.name}: $good số hợp, $bad số khắc; số cuối ${REL_LABEL[last]}'));
  } else {
    final gd = pairs.where((p) => p.good).length + pats.length;
    final b = pairs.where((p) => !p.good).length;
    final raw = 1.5 + gd * 0.5 - b * 0.75;
    final v = raw < 0.5 ? 0.5 : (raw > 3 ? 3 : raw);
    parts.add(ScorePart('Cặp số dân gian', v, 3, 'Chưa có năm sinh — chấm theo cặp số đẹp/xấu'));
  }
  final score = jsRound(parts.fold<num>(0, (a, p) => a + p.value) * 10) / 10;
  return NumberReport(
    digits: digits,
    que: q,
    queInfo: queInfo,
    nut: n,
    hanhCount: hanhCount,
    duong: duong,
    am: am,
    pairs: pairs,
    patterns: pats,
    menh: menh,
    parts: parts,
    score: score,
  );
}

String verdict(num score) => score >= 8
    ? 'Rất đẹp'
    : (score >= 6.5 ? 'Đẹp' : (score >= 5 ? 'Khá' : (score >= 3.5 ? 'Trung bình' : 'Chưa đẹp')));

final Map<String, String> PROVINCES = Map.unmodifiable(g.PROVINCES.cast<String, String>());

class Plate {
  final String raw;
  final String? code, province, series;
  final String number;
  const Plate(this.raw, this.code, this.province, this.series, this.number);
  Map<String, dynamic> toJson() => {'raw': raw, 'code': code, 'province': province, 'series': series, 'number': number};
}

final _sepRe = RegExp(r'^(\d{2})[\s-]*([A-Z]{1,2}\d?)[\s\-.]+([\d.\s]+)$');
final _plateRe = RegExp(r'^(\d{2})([A-Z]{1,2})(\d{4,6})$');
final _nonAlnum = RegExp(r'[^0-9A-Z]');

/// Tách biển số: mã tỉnh (2 số) + sê-ri (chữ, có thể kèm 1 số) + 4–5 số.
Plate? parsePlate(String raw) {
  final up = raw.toUpperCase().trim();
  Plate mk(String code, String series, String number) => Plate(raw, code, PROVINCES[code], series, number);
  // Có dấu ngăn sau sê-ri: "29B1-234.56", "30A 123.45".
  final sep = _sepRe.firstMatch(up);
  if (sep != null) {
    final nm = sep[3]!.replaceAll(_nonDigit, '');
    if (nm.length == 4 || nm.length == 5) return mk(sep[1]!, sep[2]!, nm);
  }
  // Viết liền: 6 số sau chữ → sê-ri có 1 số (xe máy); 4–5 số → biển ô tô.
  final s = up.replaceAll(_nonAlnum, '');
  final m = _plateRe.firstMatch(s);
  if (m != null) {
    final d = m[3]!;
    return d.length == 6 ? mk(m[1]!, m[2]! + d[0], d.substring(1)) : mk(m[1]!, m[2]!, d);
  }
  final digits = s.replaceAll(_nonDigit, '');
  if (digits.length < 4) return null;
  return Plate(raw, null, null, null, digits.length > 5 ? digits.substring(digits.length - 5) : digits);
}

final _phoneRe = RegExp(r'^\d{9,11}$');

String? normalizePhone(String raw) {
  var d = raw.replaceAll(_nonDigit, '');
  if (d.startsWith('84') && d.length == 11) d = '0${d.substring(2)}';
  return _phoneRe.hasMatch(d) ? d : null;
}
