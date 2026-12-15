// Port của backend/src/tools/kinhdich/engine.ts.
// Lập quẻ Kinh Dịch: gieo 3 đồng xu × 6 lần, Mai Hoa Dịch Số, quẻ đầu năm.
// Line (6 | 7 | 8 | 9) là int: 6 lão âm (động), 7 thiếu dương, 8 thiếu âm, 9 lão dương (động).
// ignore_for_file: constant_identifier_names, non_constant_identifier_names
import '../../engine/birth.dart' show chiOfYear, hourToChi;
import '../../engine/constants.dart' show CHI, KHAC, SINH;
import '../../engine/lunar.dart';
import '../../js.dart';
import 'data.dart';

bool isYang(int v) => v == 7 || v == 9;
bool isMoving(int v) => v == 6 || v == 9;

final Map<int, HexData> _BY_PAIR = {
  for (final h in HEXAGRAMS.cast<HexData>()) (h['upper'] as int) * 10 + (h['lower'] as int): h,
};

List<int> _lines(Trigram t) => (t['lines'] as List).cast<int>();

Trigram trigramOf(List<int> bits) {
  for (final x in TRIGRAMS.cast<Trigram>()) {
    final l = _lines(x);
    if (l[0] == bits[0] && l[1] == bits[1] && l[2] == bits[2]) return x;
  }
  throw JsError('Hào không hợp lệ');
}

HexData hexByTrigrams(int upper, int lower) => _BY_PAIR[upper * 10 + lower]!;

/// 6 hào (dưới → trên, 1 = dương) → quẻ kép.
HexData hexOf(List<int> bits) =>
    hexByTrigrams(trigramOf(bits.sublist(3, 6))['id'] as int, trigramOf(bits.sublist(0, 3))['id'] as int);

List<int> hexBits(HexData h) => [..._lines(trigram(h['lower'] as int)), ..._lines(trigram(h['upper'] as int))];

/// Hỗ quẻ: hào 2-3-4 làm quẻ dưới, hào 3-4-5 làm quẻ trên.
HexData nuclearOf(List<int> bits) => hexOf([bits[1], bits[2], bits[3], bits[2], bits[3], bits[4]]);

class Cast {
  final List<int> lines, bits;
  final HexData main, nuclear;

  /// Biến quẻ, null nếu không có hào động.
  final HexData? changed;

  /// Vị trí hào động, 1 = hào sơ.
  final List<int> moving;
  const Cast(this.lines, this.bits, this.main, this.nuclear, this.changed, this.moving);
}

Cast castFromLines(List<int> lines) {
  final bits = [for (final v in lines) isYang(v) ? 1 : 0];
  final moving = [for (final (i, v) in lines.indexed) if (isMoving(v)) i + 1];
  final changedBits = [for (final (i, b) in bits.indexed) isMoving(lines[i]) ? 1 - b : b];
  return Cast(lines, bits, hexOf(bits), nuclearOf(bits), moving.isNotEmpty ? hexOf(changedBits) : null, moving);
}

List<int>? parseLines(String? s) {
  if (s == null || s.isEmpty || !RegExp(r'^[6-9]{6}$').hasMatch(s)) return null;
  return [for (final ch in s.split('')) int.parse(ch)];
}

/// Ba đồng xu: mặt ngửa = 3, mặt sấp = 2.
({List<bool> coins, int value}) tossCoins(double Function() rand) {
  final coins = [rand() < 0.5, rand() < 0.5, rand() < 0.5];
  final value = coins.fold<int>(0, (s, up) => s + (up ? 3 : 2));
  return (coins: coins, value: value);
}

int hashString(String s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.codeUnitAt(i);
    h = imul(h, 16777619);
  }
  return u32(h);
}

double Function() mulberry32(int seed) {
  var a = u32(seed);
  return () {
    a = u32(a + 0x6d2b79f5);
    var t = a;
    t = imul(t ^ (u32(t) >> 15), t | 1);
    t ^= t + imul(t ^ (u32(t) >> 7), t | 61);
    return u32(t ^ (u32(t) >> 14)) / 4294967296;
  };
}

List<int> seededLines(String seed) {
  final rand = mulberry32(hashString(seed));
  return List.generate(6, (_) => tossCoins(rand).value);
}

/// Quẻ đầu năm: cố định theo năm âm lịch + tên (không phân biệt hoa thường, khoảng trắng).
String yearSeed(int year, String name) => 'que-dau-nam|$year|${name.trim().toLowerCase().replaceAll(RegExp(r'\s+'), ' ')}';

/// Cách đọc theo số hào động (quy tắc phổ biến của Chu Hy).
String readingRule(Cast c) {
  final n = c.moving.length;
  if (n == 0) return 'Không có hào động: đọc lời quẻ (thoán từ) của quẻ chính.';
  if (n == 1) return 'Một hào động: lấy lời hào ${c.moving[0]} của quẻ chính làm chính.';
  if (n == 2) return 'Hai hào động: lấy lời hào trên (hào ${c.moving[1]}) làm chính, hào ${c.moving[0]} để tham khảo.';
  if (n == 3) return 'Ba hào động: đọc lời quẻ chính và quẻ biến, quẻ chính là chủ.';
  if (n == 6) return 'Sáu hào đều động: đọc lời quẻ biến.';
  return 'Nhiều hào động: lấy lời quẻ biến làm chính, quẻ chính để tham khảo.';
}

String castSummary(Cast c, [String label = 'Quẻ chính']) {
  final main = c.main, changed = c.changed, nuclear = c.nuclear;
  final hao = (main['hao'] as List).cast<String>();
  final lines = [
    '$label: số ${main['n']} ${hexName(main)} (${main['han']}) — ${main['meaning']}',
    'Công việc: ${main['cv']} Tình cảm: ${main['tc']} Tài lộc: ${main['tl']}',
    'Hào động: ${c.moving.isNotEmpty ? c.moving.map((m) => 'hào $m: ${hao[m - 1]}').join(' | ') : 'không có'}',
    'Hỗ quẻ: ${hexName(nuclear)} — ${nuclear['meaning']}',
  ];
  if (changed != null) lines.add('Biến quẻ: số ${changed['n']} ${hexName(changed)} — ${changed['meaning']}');
  lines.add('Cách đọc: ${readingRule(c)}');
  return lines.join('\n');
}

/* ---------------- Mai Hoa Dịch Số ---------------- */

/// JS `((n % k) + k) % k || k` (n có thể là số thực lớn).
int _modK(num n, int k) {
  final m = (n.toDouble().remainder(k) + k).remainder(k).toInt();
  return m == 0 ? k : m;
}

class Relation {
  final String label;

  /// Level: 'cat' | 'binh' | 'hung'
  final String level;
  final String text;
  const Relation(this.label, this.level, this.text);
}

/// Quan hệ ngũ hành của Thể với một quẻ khác.
Relation relate(String the, String other) {
  if (the == other) return const Relation('Tỷ hòa', 'cat', 'Thể và Dụng cùng hành: hòa hợp, việc thuận lợi.');
  if (SINH[other] == the) return const Relation('Dụng sinh Thể', 'cat', 'Được trợ giúp, có lợi đến, việc dễ thành — đại cát.');
  if (KHAC[the] == other) return const Relation('Thể khắc Dụng', 'binh', 'Mình chế ngự được việc; thành nhưng phải bỏ công sức.');
  if (SINH[the] == other) return const Relation('Thể sinh Dụng', 'binh', 'Mình phải hao tổn, cho đi nhiều; việc khó có lợi.');
  return const Relation('Dụng khắc Thể', 'hung', 'Bị áp chế, trở ngại từ bên ngoài; nên thận trọng hoặc hoãn lại.');
}

class MaiHoa {
  final int upper, lower;

  /// Hào động 1–6.
  final int moving;
  final Cast cast;
  final Trigram the, dung;

  /// Quẻ đơn của biến quẻ ở vị trí Dụng (kết cục).
  final Trigram bienDung;
  final Relation relation;
  final List<({Trigram trigram, Relation relation})> hoRelations;
  final Relation bienRelation;
  final List<String> steps;

  /// Chỉ có khi lập theo thời gian (maiHoaFromTime).
  final LunarDate? lunar;
  final int? hourChi;
  const MaiHoa({
    required this.upper,
    required this.lower,
    required this.moving,
    required this.cast,
    required this.the,
    required this.dung,
    required this.bienDung,
    required this.relation,
    required this.hoRelations,
    required this.bienRelation,
    required this.steps,
    this.lunar,
    this.hourChi,
  });
}

MaiHoa _buildMaiHoa(int upper, int lower, int moving, List<String> steps, {LunarDate? lunar, int? hourChi}) {
  final bits = [..._lines(trigram(lower)), ..._lines(trigram(upper))];
  final lines = [
    for (final (i, b) in bits.indexed)
      i + 1 == moving
          ? (b != 0 ? 9 : 6)
          : b != 0
              ? 7
              : 8,
  ];
  final cast = castFromLines(lines);
  final dungIsLower = moving <= 3;
  final the = trigram(dungIsLower ? upper : lower);
  final dung = trigram(dungIsLower ? lower : upper);
  final changed = cast.changed!;
  final bienDung = trigram((dungIsLower ? changed['lower'] : changed['upper']) as int);
  final nu = cast.nuclear;
  return MaiHoa(
    upper: upper,
    lower: lower,
    moving: moving,
    cast: cast,
    the: the,
    dung: dung,
    bienDung: bienDung,
    relation: relate(the['hanh'] as String, dung['hanh'] as String),
    hoRelations: [
      for (final t in [trigram(nu['upper'] as int), trigram(nu['lower'] as int)])
        (trigram: t, relation: relate(the['hanh'] as String, t['hanh'] as String)),
    ],
    bienRelation: relate(the['hanh'] as String, bienDung['hanh'] as String),
    steps: steps,
    lunar: lunar,
    hourChi: hourChi,
  );
}

/// String(x) của JS cho số thực nguyên < 1e21 (kể cả > 2^53: in chữ số ngắn nhất, vd. 18014398509481990).
String _numStr(double x) {
  final s = x.toString();
  return s.endsWith('.0') ? s.substring(0, s.length - 2) : s;
}

/// Lập quẻ theo hai số: thượng quái = a mod 8, hạ quái = b mod 8, hào động = (a + b + số giờ) mod 6.
MaiHoa maiHoaFromNumbers(int a, int b, int hourChi) {
  final h = hourChi + 1;
  final upper = _modK(a, 8);
  final lower = _modK(b, 8);
  // TS: a + b + h là số thực (a, b có thể tới 2^53) → tính bằng double để giữ đúng làm tròn.
  final sum = a.toDouble() + b + h;
  final moving = _modK(sum, 6);
  return _buildMaiHoa(upper, lower, moving, [
    'Thượng quái: $a chia 8 dư ${upper % 8} → ${trigram(upper)['name']} ($upper).',
    'Hạ quái: $b chia 8 dư ${lower % 8} → ${trigram(lower)['name']} ($lower).',
    'Hào động: ($a + $b + giờ ${CHI[hourChi]} = $h) = ${_numStr(sum)}, chia 6 dư ${_numStr(sum.remainder(6))} → hào $moving.',
  ]);
}

/// Lập quẻ theo thời gian: (năm chi + tháng âm + ngày âm) → thượng; cộng thêm số giờ → hạ và hào động.
/// `d` là giờ địa phương VN (DateTime UTC coi như giờ VN).
MaiHoa maiHoaFromTime(DateTime d) {
  final lunar = solarToLunar(d.day, d.month, d.year);
  final yc = chiOfYear(lunar.year);
  final hc = hourToChi(d.hour);
  final base = yc + 1 + lunar.month + lunar.day;
  final total = base + hc + 1;
  final upper = _modK(base, 8);
  final lower = _modK(total, 8);
  final moving = _modK(total, 6);
  return _buildMaiHoa(
    upper,
    lower,
    moving,
    [
      'Năm ${CHI[yc]} (${yc + 1}) + tháng ${lunar.month} + ngày ${lunar.day} âm lịch = $base, chia 8 dư ${base % 8} → thượng quái ${trigram(upper)['name']}.',
      '$base + giờ ${CHI[hc]} (${hc + 1}) = $total, chia 8 dư ${total % 8} → hạ quái ${trigram(lower)['name']}.',
      '$total chia 6 dư ${total % 6} → hào động $moving.',
    ],
    lunar: lunar,
    hourChi: hc,
  );
}

String maiHoaSummary(MaiHoa m) => [
      castSummary(m.cast),
      'Thể: ${m.the['name']} (${m.the['hanh']}); Dụng: ${m.dung['name']} (${m.dung['hanh']}) → ${m.relation.label}: ${m.relation.text}',
      'Hỗ quẻ với Thể: ${m.hoRelations.map((r) => '${r.trigram['name']} (${r.trigram['hanh']}) ${r.relation.label}').join('; ')}',
      'Kết cục (biến Dụng ${m.bienDung['name']}, ${m.bienDung['hanh']}): ${m.bienRelation.label} — ${m.bienRelation.text}',
    ].join('\n');
