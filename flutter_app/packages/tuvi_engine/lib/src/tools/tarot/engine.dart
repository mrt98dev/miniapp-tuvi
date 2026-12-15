// Port của backend/src/tools/tarot/engine.ts.
import '../../gen/tools_tarot_engine.g.dart';
import '../../js.dart';
import 'data.dart';

export '../../gen/tools_tarot_engine.g.dart';

class Drawn {
  final TarotCard card;
  final bool reversed;
  Drawn(this.card, this.reversed);
}

typedef Rand = double Function();

Map<String, dynamic> topicInfo(String topic) => TOPICS[topic] as Map<String, dynamic>;

List<String> positionsOf(String topic, int n) {
  final p = (topicInfo(topic)['positions'] as Map?)?['$n'] ?? DEFAULT_POSITIONS['$n'];
  return (p as List).cast<String>();
}

/// Số ngẫu nhiên [0,1). TS dùng crypto.getRandomValues; bản Dart dùng Rng (mặc định ngẫu nhiên thật).
double cryptoRand() => Rng.random();

/// Rút một lá chưa có trong `taken`. Tỷ lệ lá ngược ~35%.
Drawn drawOne(List<Drawn> taken, [Rand rand = cryptoRand]) {
  final used = {for (final d in taken) d.card['index']};
  final left = [for (final c in CARDS) if (!used.contains((c as Map)['index'])) c as TarotCard];
  final card = left[(rand() * left.length).floor()];
  return Drawn(card, rand() < 0.35);
}

List<Drawn> drawMany(int n, [Rand rand = cryptoRand]) {
  final out = <Drawn>[];
  for (var i = 0; i < n; i++) {
    out.add(drawOne(out, rand));
  }
  return out;
}

/// "12,5r,77" ↔ danh sách lá (r = ngược).
String encodeDraw(List<Drawn> ds) => ds.map((d) => '${d.card['index']}${d.reversed ? 'r' : ''}').join(',');

final _drawRe = RegExp(r'^(\d{1,2})(r?)$');

List<Drawn>? decodeDraw(String? s) {
  if (s == null || s.isEmpty) return null;
  final out = <Drawn>[];
  for (final part in s.split(',')) {
    final m = _drawRe.firstMatch(part);
    if (m == null) return null;
    final i = int.parse(m.group(1)!);
    if (i >= CARDS.length) return null;
    final card = cardAt(i);
    if (out.any((d) => identical(d.card, card))) return null;
    out.add(Drawn(card, m.group(2) == 'r'));
  }
  return out.isNotEmpty ? out : null;
}

int? parseSize(String? s) => s == '1' ? 1 : (s == '3' ? 3 : (s == '5' ? 5 : null));

int _fnv(String s) {
  var h = 0x811c9dc5;
  for (final c in s.codeUnits) {
    h ^= c;
    h = imul(h, 0x01000193);
  }
  return u32(h);
}

/// Lá bài trong ngày: cố định theo ngày (và hồ sơ đang dùng nếu có). `date` là giờ VN (xem Clock.nowVN).
Drawn dailyCard(DateTime date, [String seed = '']) {
  final h = _fnv('${date.year}-${date.month}-${date.day}|$seed');
  return Drawn(cardAt(h % CARDS.length), (h >> 8) % 4 == 0);
}

String focusText(TarotCard c, String f) =>
    f == 'love' ? c['love'] as String : (f == 'work' ? c['work'] as String : (f == 'money' ? c['money'] as String : ''));

String cardName(Drawn d) => '${d.card['vi']}${d.reversed ? ' (ngược)' : ''}';

/// Văn bản tóm tắt trải bài cho AI.
String spreadSummary(String topic, String question, List<Drawn> ds) {
  final pos = positionsOf(topic, ds.length);
  final t = topicInfo(topic);
  final lines = [
    'Chủ đề: ${t['title']}. Bộ bài Rider-Waite 78 lá, trải ${ds.length} lá.',
    'Câu hỏi: ${question.isNotEmpty ? question : '(không đặt câu hỏi cụ thể)'}',
  ];
  for (final (i, d) in ds.indexed) {
    final c = d.card;
    lines.add(
      '${i + 1}. Vị trí "${i < pos.length ? pos[i] : 'undefined'}": ${c['vi']} / ${c['en']}, ${d.reversed ? 'NGƯỢC' : 'xuôi'}. Từ khóa: ${d.reversed ? c['kwRev'] : c['kwUp']}. '
      'Ý nghĩa: ${d.reversed ? c['rev'] : c['up']}${t['focus'] != 'general' ? ' ${t['focusLabel']}: ${focusText(c, t['focus'] as String)}' : ''} Lời khuyên: ${c['advice']}',
    );
  }
  return lines.join('\n');
}
