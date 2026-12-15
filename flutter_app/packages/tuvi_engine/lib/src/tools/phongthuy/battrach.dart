// Port của backend/src/tools/phongthuy/battrach.ts.
// Bát trạch: cung phi theo năm sinh âm lịch + giới tính, 8 hướng cát hung.
// Dir: 'Bắc' | 'Đông Bắc' | 'Đông' | 'Đông Nam' | 'Nam' | 'Tây Nam' | 'Tây' | 'Tây Bắc'.
// StarId: 'sinh-khi' | 'thien-y' | 'dien-nien' | 'phuc-vi' | 'hoa-hai' | 'luc-sat' | 'ngu-quy' | 'tuyet-menh'.
import '../../gen/tools_phongthuy_battrach.g.dart' as g;
import '../../js.dart';

final List<String> DIRS = List.unmodifiable(g.DIRS.cast<String>());
final Map<String, int> DIR_ANGLE = Map.unmodifiable(g.DIR_ANGLE.cast<String, int>());

/// STARS[id] = {name, good, rank, meaning}.
final Map<String, Map<String, dynamic>> STARS = Map.unmodifiable(g.STARS.cast<String, Map<String, dynamic>>());
final List<String> STAR_ORDER = List.unmodifiable(g.STAR_ORDER.cast<String>());

class Cung {
  final int so;
  final String name, quai, dir, hanh;

  /// 'Đông tứ mệnh' | 'Tây tứ mệnh'
  final String group;

  /// Hướng theo thứ tự STAR_ORDER.
  final List<String> stars;
  const Cung({
    required this.so,
    required this.name,
    required this.quai,
    required this.dir,
    required this.hanh,
    required this.group,
    required this.stars,
  });

  Map<String, dynamic> toJson() =>
      {'so': so, 'name': name, 'quai': quai, 'dir': dir, 'hanh': hanh, 'stars': stars, 'group': group};
}

/// Cung phi kèm số quái (kua) — `Cung & { kua }` của TS.
class CungPhi extends Cung {
  final int kua;
  const CungPhi({
    required super.so,
    required super.name,
    required super.quai,
    required super.dir,
    required super.hanh,
    required super.group,
    required super.stars,
    required this.kua,
  });

  @override
  Map<String, dynamic> toJson() => {...super.toJson(), 'kua': kua};
}

Cung _cungOf(Map<String, dynamic> m) => Cung(
      so: m['so'] as int,
      name: m['name'] as String,
      quai: m['quai'] as String,
      dir: m['dir'] as String,
      hanh: m['hanh'] as String,
      group: m['group'] as String,
      stars: List.unmodifiable((m['stars'] as List).cast<String>()),
    );

/// CUNG[so] với so ∈ {1,2,3,4,6,7,8,9}.
final Map<int, Cung> CUNG = Map.unmodifiable({
  for (final e in g.CUNG.entries) int.parse(e.key): _cungOf(e.value as Map<String, dynamic>),
});

int _wrap9(int n) => mod(n - 1, 9) + 1;

/// Số cung phi. Cách phổ biến: cộng các chữ số năm sinh, lấy dư khi chia 9 (dư 0 → 9);
/// nam = 11 − dư, nữ = 4 + dư (quá 9 thì trừ 9). Số 5 không có quẻ: nam → Khôn (2), nữ → Cấn (8).
int kuaNumber(int lunarYear, String gender) {
  final rem = jsRem(lunarYear, 9).toInt();
  final r = _wrap9(rem != 0 ? rem : 9);
  return gender == 'nam' ? _wrap9(11 - r) : _wrap9(4 + r);
}

/// Cung phi theo năm sinh âm lịch và giới tính ('nam' | 'nu').
CungPhi cungPhi(int lunarYear, String gender) {
  final kua = kuaNumber(lunarYear, gender);
  final so = kua == 5 ? (gender == 'nam' ? 2 : 8) : kua;
  final c = CUNG[so]!;
  return CungPhi(
      so: c.so, name: c.name, quai: c.quai, dir: c.dir, hanh: c.hanh, group: c.group, stars: c.stars, kua: kua);
}

/// [(dir, star)] theo thứ tự STAR_ORDER.
List<({String dir, String star})> directions(Cung c) => [
      for (final (i, star) in STAR_ORDER.indexed) (dir: c.stars[i], star: star),
    ];

String starAt(Cung c, String dir) => STAR_ORDER[c.stars.indexOf(dir)];

String dirOf(Cung c, String star) => c.stars[STAR_ORDER.indexOf(star)];

class Advice {
  final String item, text;
  const Advice(this.item, this.text);
  Map<String, dynamic> toJson() => {'item': item, 'text': text};
}

List<Advice> advice(Cung c) {
  String d(String s) => '${dirOf(c, s)} (${STARS[s]!['name']})';
  return [
    Advice('Hướng nhà / cửa chính',
        'Ưu tiên ${d('sinh-khi')}, sau đó ${d('dien-nien')} hoặc ${d('thien-y')}. Tránh ${d('tuyet-menh')} và ${d('ngu-quy')}.'),
    Advice('Bếp',
        '“Tọa hung hướng cát”: đặt bếp ở phía xấu như ${dirOf(c, 'tuyet-menh')} hoặc ${dirOf(c, 'ngu-quy')}, miệng bếp/núm vặn quay về ${d('thien-y')} hoặc ${d('sinh-khi')}.'),
    Advice('Bàn thờ',
        'Bàn thờ quay mặt về ${d('dien-nien')}, ${d('thien-y')} hoặc ${d('phuc-vi')}; lưng tựa tường vững, tránh quay về ${dirOf(c, 'tuyet-menh')}.'),
    Advice('Giường ngủ', 'Đầu giường hướng ${d('thien-y')} để tốt cho sức khỏe, hoặc ${d('dien-nien')} cho vợ chồng hòa hợp.'),
    Advice('Bàn làm việc', 'Ngồi quay mặt về ${d('sinh-khi')} để thăng tiến, hoặc ${d('phuc-vi')} khi cần tập trung học tập.'),
    Advice('Nhà vệ sinh, kho',
        'Đặt ở các phía xấu ${dirOf(c, 'tuyet-menh')}, ${dirOf(c, 'ngu-quy')}, ${dirOf(c, 'luc-sat')} để “trấn” hung khí.'),
  ];
}

/// Hướng (0–359°) → tên hướng gần nhất.
String dirFromHeading(num deg) => DIRS[jsRound((((jsRem(deg, 360)) + 360) % 360) / 45) % 8];
