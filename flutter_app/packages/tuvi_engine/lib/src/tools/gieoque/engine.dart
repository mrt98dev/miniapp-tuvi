// Port của backend/src/tools/gieoque/engine.ts.
import '../../js.dart';
import 'baitay_data.dart';
import 'kieu_data.dart';
import 'rng.dart';
import 'xinxam_data.dart';

typedef XamLot = Map<String, dynamic>;
typedef PlayingCard = Map<String, dynamic>;
typedef KieuCouplet = Map<String, dynamic>;

/* ---------- Xin xăm ---------- */

XamLot drawLot(int seed, [String question = '']) =>
    XAM[pick(XAM.length, mulberry32(hashSeed([seed, question.trim()])))] as XamLot;

String? viecLabel(String k) {
  for (final v in VIEC) {
    if ((v as List)[0] == k) return v[1] as String;
  }
  return null;
}

String lotSummary(XamLot lot, [String? viec]) {
  final answers = lot['answers'] as Map;
  return [
    'Xăm Quan Âm số ${lot['n']} — ${LEVEL_LABEL[lot['level']]} — điển tích: ${lot['title']}',
    'Thơ: ${(lot['poem'] as List).join(' / ')}',
    'Ý nghĩa: ${lot['meaning']}',
    viec != null ? 'Việc cần hỏi: ${viecLabel(viec)} → ${answers[viec]}' : '',
    'Lời giải từng việc: ${VIEC.map((v) => '${(v as List)[1]}: ${answers[v[0]]}').join('; ')}',
  ].where((s) => s.isNotEmpty).join('\n');
}

/* ---------- Bói bài tây ---------- */

/// Thứ tự 52 lá sau khi xào theo seed.
List<PlayingCard> shuffledDeck(int seed) => shuffle(DECK.cast<PlayingCard>(), mulberry32(seed));

class SpreadReading {
  final List<({String pos, PlayingCard card})> cards;
  final int score;
  final String verdict;
  final List<String> notes;
  SpreadReading(this.cards, this.score, this.verdict, this.notes);
}

SpreadReading readSpread(List<PlayingCard> cards) {
  final score = cards.fold<int>(0, (s, c) => s + (c['tone'] as int));
  final verdict = score >= 2
      ? 'Rất thuận lợi'
      : score >= 1
          ? 'Thuận lợi'
          : score == 0
              ? 'Bình hòa'
              : score == -1
                  ? 'Có trở ngại'
                  : 'Nhiều trở ngại';
  final notes = <String>[];
  final bySuit = stableSort(
    [for (final s in SUITS) (s: s as Map, n: cards.where((c) => c['suit'] == s['key']).length)],
    (a, b) => b.n - a.n,
  );
  if (bySuit[0].n == 3) {
    notes.add('Cả ba lá đều là ${bySuit[0].s['name']}: mọi chuyện xoay quanh ${bySuit[0].s['theme']}.');
  } else if (bySuit[0].n == 2) {
    notes.add('Hai lá ${bySuit[0].s['name']}: chủ đề nổi bật là ${bySuit[0].s['theme']}.');
  }
  final red = cards.where((c) => c['red'] == true).length;
  notes.add(red >= 2
      ? 'Lá đỏ chiếm ưu thế: năng lượng tích cực, việc dễ hanh thông.'
      : 'Lá đen chiếm ưu thế: cần thận trọng, kiên nhẫn hơn.');
  final faces = cards.where((c) => const ['J', 'Q', 'K'].contains(c['rank'])).toList();
  if (faces.isNotEmpty) {
    notes.add('Có ${faces.length} lá hình người (${faces.map((c) => c['name']).join(', ')}): người xung quanh ảnh hưởng nhiều đến việc này.');
  }
  final ranks = <String, int>{};
  for (final c in cards) {
    final r = c['rank'] as String;
    ranks[r] = (ranks[r] ?? 0) + 1;
  }
  for (final e in ranks.entries) {
    if (e.value >= 2) notes.add('${e.value} lá cùng số ${e.key}: sự việc được nhấn mạnh, lặp lại.');
  }
  if (cards.any((c) => c['rank'] == '9' && c['suit'] == 'co')) notes.add('Có 9 Cơ – lá điều ước: điều mong muốn có cơ hội thành.');
  if (cards.any((c) => c['rank'] == '9' && c['suit'] == 'bich')) notes.add('Có 9 Bích: nên giữ sức khỏe, tránh lo âu quá mức.');
  return SpreadReading(
    [for (final (i, card) in cards.indexed) (pos: SPREAD_POS[i] as String, card: card)],
    score,
    verdict,
    notes,
  );
}

String spreadSummary(SpreadReading r) => [
      ...r.cards.map((x) => '${x.pos}: ${x.card['name']} (${x.card['symbol']}) — ${x.card['meaning']}'),
      'Tổng quan: ${r.verdict}.',
      ...r.notes,
    ].join('\n');

/// Đọc danh sách vị trí đã chọn từ URL (chỉ giữ tối đa 3, không trùng, trong 0..51).
List<int> parsePicks(String? p) {
  if (p == null || p.isEmpty) return [];
  final out = <int>[];
  for (final x in p.split(',')) {
    final n = jsInt(x);
    if (n != null && n >= 0 && n < 52 && !out.contains(n)) out.add(n);
    if (out.length == 3) break;
  }
  return out;
}

/* ---------- Bói Kiều ---------- */

int drawKieu(int seed, [String question = '']) => pick(KIEU.length, mulberry32(hashSeed(['kieu', seed, question.trim()])));

/// Cặp câu liền trước/sau trong dữ liệu (nếu liên tiếp trong truyện).
({KieuCouplet? prev, KieuCouplet cur, KieuCouplet? next}) kieuContext(int i) {
  final cur = KIEU[i] as KieuCouplet;
  final line = cur['line'] as int;
  final prev = i > 0 && (KIEU[i - 1] as Map)['line'] == line - 2 ? KIEU[i - 1] as KieuCouplet : null;
  final next = i + 1 < KIEU.length && (KIEU[i + 1] as Map)['line'] == line + 2 ? KIEU[i + 1] as KieuCouplet : null;
  return (prev: prev, cur: cur, next: next);
}

String kieuSummary(KieuCouplet c, String question) => [
      'Câu hỏi: ${question.isNotEmpty ? question : '(không ghi)'}',
      'Bói Kiều được câu ${c['line']}–${(c['line'] as int) + 1}:',
      '"${c['luc']} / ${c['bat']}"',
      'Xu hướng: ${KIEU_TONE_LABEL[c['tone']]}. Gợi ý: ${c['hint']}',
    ].join('\n');
