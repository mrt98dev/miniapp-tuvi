// Port của backend/src/tools/gieoque/api.ts: xin xăm, bói bài tây, bói Kiều. Rút thẻ/xào bài theo seed trong URL.
import '../../js.dart';
import '../types.dart';
import 'baitay_data.dart';
import 'engine.dart';
import 'kieu_data.dart';
import 'xinxam_data.dart';

/// Seed mới cho URL (?s=). TS: crypto.getRandomValues(Uint32Array(1))[0] >>> 1; bản Dart lấy từ Rng.
int _newSeed() => (Rng.random() * 4294967296).floor() >> 1;

final _seedHandler = ToolHandler((_) => {'seed': _newSeed()}, context: (_, __) => '');

int _needSeed(ToolReq req) {
  final s = qInt(req.q, 's', 0, 9007199254740991);
  if (s == null) throw ToolInputError('Thiếu hoặc sai mã quẻ (s).');
  return s;
}

// Không cắt bớt câu hỏi: seed + câu hỏi quyết định quẻ, phải khớp với link đã chia sẻ.
String _question(ToolReq req) => (req.q.get('q') ?? '').trim();

/* ---------- Xin xăm ---------- */

Map<String, dynamic> _xinXam(ToolReq req) {
  final seed = _needSeed(req);
  final q = _question(req);
  final v = req.q.get('v');
  final viec = VIEC.any((e) => (e as List)[0] == v) ? v : null;
  final lot = drawLot(seed, q);
  final answers = lot['answers'] as Map;
  return {
    'seed': seed,
    'question': q,
    'lot': {
      'n': lot['n'],
      'level': lot['level'],
      'levelLabel': LEVEL_LABEL[lot['level']],
      'tone': LEVEL_TONE[lot['level']],
      'title': lot['title'],
      'poem': lot['poem'],
      'meaning': lot['meaning'],
    },
    'focus': viec != null ? {'key': viec, 'label': viecLabel(viec) ?? '', 'answer': answers[viec]} : null,
    'answers': [
      for (final e in VIEC)
        {'key': (e as List)[0], 'label': e[1], 'answer': answers[e[0]], 'on': e[0] == viec},
    ],
    'summary': lotSummary(lot, viec),
  };
}

/* ---------- Bói bài tây ---------- */

Map<String, dynamic> _boiBaiTay(ToolReq req) {
  final seed = _needSeed(req);
  final picks = parsePicks(req.q.get('p'));
  final base = {'seed': seed, 'question': _question(req), 'picks': picks, 'positions': [...SPREAD_POS]};
  if (picks.length < 3) return {...base, 'spread': null};
  final deck = shuffledDeck(seed);
  final r = readSpread([for (final i in picks) deck[i]]);
  return {
    ...base,
    'spread': {
      'verdict': r.verdict,
      'tone': r.score > 0 ? 'good' : (r.score < 0 ? 'bad' : 'mid'),
      'cards': [
        for (final x in r.cards)
          {
            'pos': x.pos,
            'card': {
              'name': x.card['name'],
              'rank': x.card['rank'],
              'symbol': x.card['symbol'],
              'red': x.card['red'],
              'meaning': x.card['meaning'],
            },
          },
      ],
      'notes': r.notes,
      'summary': spreadSummary(r),
    },
  };
}

/* ---------- Bói Kiều ---------- */

const _toneClass = {'T': 'good', 'B': 'mid', 'X': 'bad'};
Map<String, dynamic>? _verse(KieuCouplet? c) => c != null ? {'line': c['line'], 'luc': c['luc'], 'bat': c['bat']} : null;

Map<String, dynamic> _boiKieu(ToolReq req) {
  final seed = _needSeed(req);
  final q = _question(req);
  final k = kieuContext(drawKieu(seed, q));
  final cur = k.cur;
  return {
    'seed': seed,
    'question': q,
    'cur': {'line': cur['line'], 'luc': cur['luc'], 'bat': cur['bat']},
    'prev': _verse(k.prev),
    'next': _verse(k.next),
    'toneLabel': KIEU_TONE_LABEL[cur['tone']],
    'tone': _toneClass[cur['tone']],
    'hint': cur['hint'],
    'summary': kieuSummary(cur, q),
  };
}

String _qPrefix(Map r) => (r['question'] as String).isNotEmpty ? 'Câu hỏi: ${r['question']}\n' : '';

final Map<String, ToolHandler> handlers = {
  // q: s (seed), q (câu hỏi), v (việc cần hỏi, tùy chọn).
  'xin-xam': ToolHandler(_xinXam, context: (r, _) => _qPrefix(r as Map) + (r['summary'] as String)),
  'xin-xam.seed': _seedHandler,
  // q: s (seed), p (vị trí lá đã chọn, "3,17,40"), q (câu hỏi).
  'boi-bai-tay': ToolHandler(
    _boiBaiTay,
    context: (r, _) {
      final m = r as Map;
      final spread = m['spread'] as Map?;
      return _qPrefix(m) + (spread != null ? spread['summary'] as String : 'Người dùng chưa chọn đủ 3 lá bài.');
    },
  ),
  'boi-bai-tay.seed': _seedHandler,
  // q: s (seed), q (câu hỏi).
  'boi-kieu': ToolHandler(_boiKieu, context: (r, _) => (r as Map)['summary'] as String),
  'boi-kieu.seed': _seedHandler,
};
