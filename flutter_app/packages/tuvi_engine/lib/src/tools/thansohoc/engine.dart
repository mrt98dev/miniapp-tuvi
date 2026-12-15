// Port của backend/src/tools/thansohoc/engine.ts.
// Thần số học Pythagoras: chỉ số ngày sinh, biểu đồ, chu kỳ cá nhân, đỉnh cao, thử thách, tên.
import '../../gen/tools_thansohoc_engine.g.dart' as g;
import '../vanmenh/engine.dart' show lifePath, reduceNumber;
import 'name_fold.dart';

export '../vanmenh/engine.dart' show lifePath, reduceNumber;

int digitSum(int n) => '${n.abs()}'.split('').fold(0, (s, d) => s + int.parse(d));

/// Rút gọn hẳn về 1–9 (không giữ số chủ đạo); 0 giữ nguyên.
int single(int n) {
  while (n > 9) {
    n = digitSum(n);
  }
  return n;
}

// ---------- Biểu đồ ngày sinh ----------
/// Bố cục lưới: hàng trên 3-6-9, giữa 2-5-8, dưới 1-4-7.
const List<List<int>> GRID_LAYOUT = [
  [3, 6, 9],
  [2, 5, 8],
  [1, 4, 7],
];

class Arrow {
  final String id;
  final List<int> digits;
  final String full;
  final String empty;
  const Arrow(this.id, this.digits, this.full, this.empty);
  Map<String, dynamic> toJson() => {'id': id, 'digits': digits, 'full': full, 'empty': empty};
}

final List<Arrow> ARROWS = List.unmodifiable([
  for (final a in g.ARROWS)
    Arrow((a as Map)['id'] as String, (a['digits'] as List).cast<int>(), a['full'] as String, a['empty'] as String),
]);

/// Counts của TS (Record<number, number>, khóa 1–9). JSON: khóa '1'…'9' (xem [countsJson]).
typedef Counts = Map<int, int>;

Map<String, int> countsJson(Counts c) => {for (final e in c.entries) '${e.key}': e.value};

Counts countDigits(Iterable<int> digits) {
  final c = <int, int>{for (var d = 1; d <= 9; d++) d: 0};
  for (final d in digits) {
    if (d >= 1 && d <= 9) c[d] = c[d]! + 1;
  }
  return c;
}

List<int> birthDigits(int day, int month, int year) => '$day$month$year'.split('').map(int.parse).toList();

class Arrows {
  final List<Arrow> full;
  final List<Arrow> empty;
  const Arrows(this.full, this.empty);
  Map<String, dynamic> toJson() => {'full': [for (final a in full) a.toJson()], 'empty': [for (final a in empty) a.toJson()]};
}

Arrows arrowsOf(Counts c) => Arrows(
      ARROWS.where((a) => a.digits.every((d) => c[d]! > 0)).toList(),
      ARROWS.where((a) => a.digits.every((d) => c[d] == 0)).toList(),
    );

// ---------- Chu kỳ cá nhân ----------
int personalYear(int day, int month, int year) => single(single(day) + single(month) + single(year));
int personalMonth(int py, int month) => single(py + single(month));
int personalDay(int pm, int day) => single(pm + single(day));

// ---------- Đỉnh cao & thử thách ----------
class Period {
  final int index;
  final int value;
  final int from;

  /// null = đến cuối đời
  final int? to;
  const Period({required this.index, required this.value, required this.from, required this.to});
  Map<String, dynamic> toJson() => {'index': index, 'value': value, 'from': from, 'to': to};
}

/// Tuổi kết thúc đỉnh cao 1 = 36 − số chủ đạo (11→2, 22→4, 33→6).
int firstPeakEnd(int lp) => 36 - single(lp);

List<Period> _periods(List<int> values, int lp) {
  final e = firstPeakEnd(lp);
  final bounds = <(int, int?)>[(0, e), (e + 1, e + 9), (e + 10, e + 18), (e + 19, null)];
  return [
    for (final (i, value) in values.indexed) Period(index: i + 1, value: value, from: bounds[i].$1, to: bounds[i].$2),
  ];
}

List<Period> pinnacles(int day, int month, int year) {
  final d = single(day), m = single(month), y = single(year);
  final p1 = reduceNumber(m + d);
  final p2 = reduceNumber(d + y);
  final p3 = reduceNumber(single(p1) + single(p2));
  final p4 = reduceNumber(m + y);
  return _periods([p1, p2, p3, p4], lifePath(year, month, day));
}

List<Period> challenges(int day, int month, int year) {
  final d = single(day), m = single(month), y = single(year);
  final c1 = (m - d).abs();
  final c2 = (d - y).abs();
  final c3 = (c1 - c2).abs();
  final c4 = (m - y).abs();
  return _periods([c1, c2, c3, c4], lifePath(year, month, day));
}

Period periodAt(List<Period> ps, int age) {
  for (final p in ps) {
    if (age >= p.from && (p.to == null || age <= p.to!)) return p;
  }
  return ps.last;
}

// ---------- Tên ----------
const _vowels = {'A', 'E', 'I', 'O', 'U', 'Y'};
int letterValue(String ch) => ((ch.codeUnitAt(0) - 65) % 9) + 1;

final _spaces = RegExp(r'\s+');

/// Bỏ dấu tiếng Việt, đ→D, giữ chữ cái A–Z và khoảng trắng.
String normalizeName(String name) => foldName(name).replaceAll(_spaces, ' ').trim();

class NameLetter {
  final String ch;
  final int value;
  final bool vowel;
  const NameLetter(this.ch, this.value, this.vowel);
  Map<String, dynamic> toJson() => {'ch': ch, 'value': value, 'vowel': vowel};
}

List<NameLetter> nameLetters(String name) => [
      for (final ch in normalizeName(name).replaceAll(' ', '').split(''))
        NameLetter(ch, letterValue(ch), _vowels.contains(ch)),
    ];

/// Cộng theo từng từ rồi rút gọn (cách phổ biến, giữ số chủ đạo ở từng bước tổng).
int _wordwise(String name, bool Function(NameLetter l) pick) {
  final words = normalizeName(name).split(' ').where((w) => w.isNotEmpty);
  final total =
      words.fold(0, (s, w) => s + reduceNumber(nameLetters(w).where(pick).fold(0, (a, l) => a + l.value)));
  return reduceNumber(total);
}

int expressionNumber(String name) => _wordwise(name, (_) => true);
int soulNumber(String name) => _wordwise(name, (l) => l.vowel);
int personalityNumber(String name) => _wordwise(name, (l) => !l.vowel);
int maturityNumber(int lp, int expr) => reduceNumber(single(lp) + single(expr));

// ---------- Tổng hợp ----------
class NameProfile {
  final String raw;
  final String normalized;
  final List<NameLetter> letters;
  final int expression, soul, personality, maturity;
  final Counts counts;
  final Counts combined;
  final List<int> missing;
  NameProfile({
    required this.raw,
    required this.normalized,
    required this.letters,
    required this.expression,
    required this.soul,
    required this.personality,
    required this.maturity,
    required this.counts,
    required this.combined,
    required this.missing,
  });
  Map<String, dynamic> toJson() => {
        'raw': raw,
        'normalized': normalized,
        'letters': [for (final l in letters) l.toJson()],
        'expression': expression,
        'soul': soul,
        'personality': personality,
        'maturity': maturity,
        'counts': countsJson(counts),
        'combined': countsJson(combined),
        'missing': missing,
      };
}

class NumerologyProfile {
  final int day, month, year;
  final int lifePath;
  final int birthday;
  final int attitude;
  final Counts counts;
  final Arrows arrows;
  final List<Period> pinnacles;
  final List<Period> challenges;
  NameProfile? name;
  NumerologyProfile({
    required this.day,
    required this.month,
    required this.year,
    required this.lifePath,
    required this.birthday,
    required this.attitude,
    required this.counts,
    required this.arrows,
    required this.pinnacles,
    required this.challenges,
    this.name,
  });
  Map<String, dynamic> toJson() => {
        'day': day,
        'month': month,
        'year': year,
        'lifePath': lifePath,
        'birthday': birthday,
        'attitude': attitude,
        'counts': countsJson(counts),
        'arrows': arrows.toJson(),
        'pinnacles': [for (final p in pinnacles) p.toJson()],
        'challenges': [for (final p in challenges) p.toJson()],
        if (name != null) 'name': name!.toJson(),
      };
}

NumerologyProfile profile(int day, int month, int year, [String? name]) {
  final lp = lifePath(year, month, day);
  final counts = countDigits(birthDigits(day, month, year));
  final p = NumerologyProfile(
    day: day,
    month: month,
    year: year,
    lifePath: lp,
    birthday: reduceNumber(day),
    attitude: single(single(day) + single(month)),
    counts: counts,
    arrows: arrowsOf(counts),
    pinnacles: pinnacles(day, month, year),
    challenges: challenges(day, month, year),
  );
  final letters = name != null && name.isNotEmpty ? nameLetters(name) : <NameLetter>[];
  if (name != null && name.isNotEmpty && letters.isNotEmpty) {
    final nc = countDigits(letters.map((l) => l.value));
    final combined = countDigits([...birthDigits(day, month, year), ...letters.map((l) => l.value)]);
    final expression = expressionNumber(name);
    p.name = NameProfile(
      raw: name,
      normalized: normalizeName(name),
      letters: letters,
      expression: expression,
      soul: soulNumber(name),
      personality: personalityNumber(name),
      maturity: maturityNumber(lp, expression),
      counts: nc,
      combined: combined,
      missing: [for (var d = 1; d <= 9; d++) if (nc[d] == 0) d],
    );
  }
  return p;
}
