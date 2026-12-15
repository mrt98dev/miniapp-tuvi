// Port của backend/src/tools/phongthuy/loban.ts.
// Thước Lỗ Ban: 3 loại thước phổ biến ở Việt Nam. RulerId: '52.2' | '42.9' | '38.8'.
import '../../gen/tools_phongthuy_loban.g.dart' as g;
import '../../js.dart';

class LoBanCung {
  final String name;
  final bool good;
  final String meaning;
  final List<String> subs;
  const LoBanCung(this.name, this.good, this.meaning, this.subs);
  Map<String, dynamic> toJson() => {'name': name, 'good': good, 'meaning': meaning, 'subs': subs};
}

class Ruler {
  final String id;
  final double length;
  final String title, use;
  final List<LoBanCung> cung;
  const Ruler(this.id, this.length, this.title, this.use, this.cung);
  Map<String, dynamic> toJson() =>
      {'id': id, 'length': length, 'title': title, 'use': use, 'cung': [for (final k in cung) k.toJson()]};
}

final Map<String, Ruler> RULERS = Map.unmodifiable({
  for (final e in g.RULERS.entries)
    e.key: () {
      final m = e.value as Map<String, dynamic>;
      return Ruler(
        m['id'] as String,
        (m['length'] as num).toDouble(),
        m['title'] as String,
        m['use'] as String,
        List.unmodifiable([
          for (final k in m['cung'] as List)
            LoBanCung((k as Map)['name'] as String, k['good'] as bool, k['meaning'] as String,
                List<String>.unmodifiable((k['subs'] as List).cast<String>())),
        ]),
      );
    }(),
});

class LoBanResult {
  final Ruler ruler;
  final num cm;

  /// Vị trí trong một chu kỳ thước (0 … length).
  final num pos;
  final int cycle;
  final int cungIndex;
  final LoBanCung cung;
  final String sub;
  final int subIndex;

  /// Phần trăm vị trí trong cung (0–1), để vẽ thước.
  final double within;
  const LoBanResult({
    required this.ruler,
    required this.cm,
    required this.pos,
    required this.cycle,
    required this.cungIndex,
    required this.cung,
    required this.sub,
    required this.subIndex,
    required this.within,
  });
}

double _round2(num n) => jsRound(n * 100) / 100;

LoBanResult measure(num cm, String rulerId) {
  final ruler = RULERS[rulerId]!;
  final L = ruler.length;
  final n = ruler.cung.length;
  final seg = L / n;
  final x = cm < 0 ? 0 : cm; // Math.max(0, cm)
  final cycle = (x / L + 1e-9).floor();
  num pos = _round2(x - cycle * L);
  if (pos >= L) pos = 0;
  final cungIndex = _min(n - 1, (pos / seg + 1e-9).floor());
  final cung = ruler.cung[cungIndex];
  final inSeg = pos - cungIndex * seg;
  final subLen = seg / cung.subs.length;
  final subIndex = _min(cung.subs.length - 1, (inSeg / subLen + 1e-9).floor());
  return LoBanResult(
    ruler: ruler,
    cm: x,
    pos: pos,
    cycle: cycle,
    cungIndex: cungIndex,
    cung: cung,
    sub: cung.subs[subIndex],
    subIndex: subIndex,
    within: inSeg / seg,
  );
}

int _min(int a, int b) => a < b ? a : b;

class GoodRange {
  final double from, to;
  final String cung;
  const GoodRange(this.from, this.to, this.cung);
  Map<String, dynamic> toJson() => {'from': from, 'to': to, 'cung': cung};
}

/// Các khoảng kích thước tốt quanh giá trị cm (±span), làm tròn 0,1 cm.
List<GoodRange> goodRanges(num cm, String rulerId, [num span = 20]) {
  final ruler = RULERS[rulerId]!;
  final seg = ruler.length / ruler.cung.length;
  final out = <GoodRange>[];
  final start = cm - span < 0 ? 0 : cm - span;
  final end = cm + span;
  final firstCycle = (start / ruler.length).floor();
  for (var c = firstCycle; c * ruler.length <= end; c++) {
    for (final (i, k) in ruler.cung.indexed) {
      if (!k.good) continue;
      final from = c * ruler.length + i * seg;
      final to = from + seg;
      if (to < start || from > end) continue;
      // Chừa 0,1 cm hai đầu để tránh ranh giới giữa hai cung.
      out.add(GoodRange(((from + 0.05) * 10).ceil() / 10, ((to - 0.05) * 10).floor() / 10, k.name));
    }
  }
  return out.where((r) => r.to > r.from).toList();
}

/// PRESETS: [{label, ruler, cm}].
final List<Map<String, dynamic>> PRESETS = List.unmodifiable(g.PRESETS.cast<Map<String, dynamic>>());
