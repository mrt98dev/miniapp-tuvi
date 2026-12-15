// Port của backend/src/tools/kinhdich/api.ts.
// API Kinh Dịch: gieo 3 đồng xu, Mai Hoa Dịch Số, quẻ đầu năm.
// ignore_for_file: avoid_dynamic_calls, constant_identifier_names
import '../../engine/birth.dart' show canChiOfYear, hourToChi;
import '../../engine/chart.dart' show currentLunarYear;
import '../../engine/constants.dart' show CHI;
import '../../js.dart';
import '../types.dart';
import 'data.dart';
import 'engine.dart';

const int _MAX_SAFE_INTEGER = 9007199254740991;

/// Một quẻ kép đã định dạng sẵn cho giao diện.
Map<String, dynamic> hexView(HexData h) {
  final bits = hexBits(h);
  final up = trigram(h['upper'] as int);
  final lo = trigram(h['lower'] as int);
  return {
    'n': h['n'],
    'name': hexName(h),
    'han': h['han'],
    'level': h['level'],
    'levelLabel': LEVEL_LABEL[h['level']],
    'meaning': h['meaning'],
    'cv': h['cv'],
    'tc': h['tc'],
    'tl': h['tl'],
    'bits': bits,
    'trigrams':
        'Thượng ${up['name']} ${up['symbol']} (${up['nature']}, ${up['hanh']}) · Hạ ${lo['name']} ${lo['symbol']} (${lo['nature']}, ${lo['hanh']})',
    'hao': [
      for (final (i, text) in (h['hao'] as List).indexed) {'label': haoLabel(i, bits[i] != 0), 'text': text},
    ],
  };
}

Map<String, dynamic> _castView(Cast c) => {
      'lines': c.lines,
      'moving': c.moving,
      'rule': readingRule(c),
      'main': hexView(c.main),
      'nuclear': hexView(c.nuclear),
      'changed': c.changed != null ? hexView(c.changed!) : null,
    };

Map<String, dynamic> _relView(Relation r) =>
    {'label': r.label, 'text': r.text, 'level': r.level, 'levelLabel': LEVEL_LABEL[r.level]};

String _slice(String s, int n) => s.length > n ? s.substring(0, n) : s;
String _question(ToolReq req) => _slice((req.q.get('q') ?? '').trim(), 300);

/* ---------- Kinh Dịch ---------- */

Map<String, dynamic> _kinhDich(ToolReq req) {
  final lines = parseLines(req.q.get('l'));
  if (lines == null) throw ToolInputError('Quẻ không hợp lệ: cần đủ 6 hào.');
  final c = castFromLines(lines);
  return {'question': _question(req), 'summary': castSummary(c), ..._castView(c)};
}

/* ---------- Mai Hoa Dịch Số ---------- */

/// Đọc "YYYY-MM-DDTHH:mm" theo giờ ghi trên đồng hồ (không đổi múi giờ). Trả DateTime UTC coi như giờ VN.
DateTime? _parseLocal(String? s) {
  final m = RegExp(r'^(\d{4})-(\d{1,2})-(\d{1,2})[T ](\d{1,2}):(\d{2})').firstMatch(s ?? '');
  if (m == null) return null;
  final y = int.parse(m[1]!), mo = int.parse(m[2]!), d = int.parse(m[3]!), h = int.parse(m[4]!), mi = int.parse(m[5]!);
  // new Date(y, …) với 0 ≤ y ≤ 99 hiểu là 1900 + y → không khớp năm → null.
  if (y <= 99) return null;
  final dt = DateTime.utc(y, mo, d, h, mi);
  if (dt.year != y || dt.month != mo || dt.day != d || h > 23 || mi > 59) return null;
  return dt;
}

Map<String, dynamic> _maiHoa(ToolReq req) {
  final q = req.q;
  MaiHoa m;
  String source;
  if (q.get('m') == 'so') {
    final a = qInt(q, 'a', 1, _MAX_SAFE_INTEGER);
    final b = qInt(q, 'b', 1, _MAX_SAFE_INTEGER);
    final h = qInt(q, 'h', 0, 11);
    if (a == null || b == null || h == null) throw ToolInputError('Hãy nhập hai số nguyên dương và chọn giờ.');
    m = maiHoaFromNumbers(a, b, h);
    source = 'Hai số $a và $b, giờ ${CHI[h]}';
  } else if (q.get('m') == 'tg') {
    final d = _parseLocal(q.get('t'));
    if (d == null) throw ToolInputError('Thời gian không hợp lệ.');
    final mt = maiHoaFromTime(d);
    m = mt;
    source =
        '${pad2(d.hour)}:${pad2(d.minute)} ngày ${d.day}/${d.month}/${d.year} (âm lịch ${mt.lunar!.day}/${mt.lunar!.month}, giờ ${CHI[mt.hourChi!]})';
  } else {
    throw ToolInputError('Chưa chọn cách lập quẻ.');
  }
  final cast = m.cast;
  final changed = cast.changed!;
  Map<String, dynamic> tri(Trigram t) => {'symbol': t['symbol'], 'name': t['name'], 'hanh': t['hanh'], 'trait': t['trait']};
  return {
    'question': _question(req),
    'source': source,
    'steps': m.steps,
    'trio': [
      for (final (label, h, mv) in [('Quẻ chủ', cast.main, cast.moving), ('Hỗ quẻ', cast.nuclear, <int>[]), ('Biến quẻ', changed, <int>[])])
        {'label': label, 'bits': hexBits(h), 'moving': mv, 'name': hexName(h)},
    ],
    'theSide': m.moving <= 3 ? 'trên' : 'dưới',
    'the': tri(m.the),
    'dung': tri(m.dung),
    'relation': _relView(m.relation),
    'hoRelations': [
      for (final (i, r) in m.hoRelations.indexed)
        {'side': i == 0 ? 'trên' : 'dưới', 'name': r.trigram['name'], 'hanh': r.trigram['hanh'], 'label': r.relation.label},
    ],
    'bien': {'name': m.bienDung['name'], 'hanh': m.bienDung['hanh'], 'label': m.bienRelation.label, 'text': m.bienRelation.text},
    'lines': cast.lines,
    'moving': cast.moving,
    'main': hexView(cast.main),
    'changed': hexView(changed),
    'summary': 'Khởi quẻ: $source\n${maiHoaSummary(m)}',
  };
}

/* ---------- Quẻ đầu năm ---------- */

const Map<String, String> _ADVICE = {
  'cat': 'Năm thuận lợi: mạnh dạn khởi sự những việc đã chuẩn bị, mở rộng quan hệ; khi thành công nhớ giữ khiêm tốn.',
  'binh': 'Năm bình ổn: tiến chắc từng bước, ưu tiên củng cố nền tảng hơn mở rộng; kiên nhẫn sẽ có kết quả.',
  'hung': 'Năm cần thận trọng: giữ sức khỏe, hạn chế mạo hiểm và vay mượn, kiên nhẫn chờ thời — khó khăn là dịp rèn luyện.',
};

Map<String, dynamic> _queDauNam(ToolReq req) {
  final year = qInt(req.q, 'y', 1901, 2199);
  if (year == null) throw ToolInputError('Năm không hợp lệ.');
  final name = _slice((req.q.get('n') ?? '').trim(), 80);
  final c = castFromLines(seededLines(yearSeed(year, name)));
  final canChi = canChiOfYear(year);
  final advice = _ADVICE[c.main['level']]!;
  return {
    'year': year,
    'name': name,
    'canChi': canChi,
    'title': advice.split(':')[0],
    'advice': advice,
    'summary': 'Quẻ đầu năm $canChi ($year)${name.isNotEmpty ? ' cho $name' : ''}.\n${castSummary(c, 'Quẻ của năm')}',
    ..._castView(c),
  };
}

String _withQuestion(Object? res, ToolReq _) {
  final dynamic r = res;
  final q = r['question'] as String;
  return (q.isNotEmpty ? 'Câu hỏi: $q\n' : '') + (r['summary'] as String);
}

final Map<String, ToolHandler> handlers = {
  'kinh-dich': ToolHandler(_kinhDich, context: _withQuestion),

  /// Gieo đồng xu; q: n = số lần gieo (1–6).
  'kinh-dich.toss': ToolHandler(
    (req) {
      final n = qInt(req.q, 'n', 1, 6) ?? 1;
      // TS: crypto.getRandomValues(Uint32Array(3n)) rồi chia 2^32.
      final buf = List.generate(3 * n, (_) => (Rng.random() * 4294967296).floor());
      var k = 0;
      double rand() => buf[k++] / 4294967296;
      return {
        'tosses': List.generate(n, (_) {
          final t = tossCoins(rand);
          return {'coins': t.coins, 'value': t.value, 'yang': isYang(t.value), 'moving': isMoving(t.value)};
        }),
      };
    },
    context: (_, __) => '',
  ),
  'mai-hoa-dich-so': ToolHandler(_maiHoa, context: _withQuestion),

  /// Giờ chi mặc định của form; q: t = "YYYY-MM-DDTHH:mm" giờ trên máy người dùng.
  'mai-hoa-dich-so.gio': ToolHandler(
    (req) {
      final d = _parseLocal(req.q.get('t'));
      return {'hourChi': d != null ? hourToChi(d.hour) : null};
    },
    context: (_, __) => '',
  ),
  'gieo-que-dau-nam': ToolHandler(_queDauNam, context: (Object? res, _) => (res as Map)['summary'] as String),

  /// Hai năm âm lịch để chọn trong form (năm nay và năm sau).
  'gieo-que-dau-nam.years': ToolHandler(
    (_) {
      final cur = currentLunarYear();
      return {
        'current': cur,
        'years': [for (final year in [cur, cur + 1]) {'year': year, 'canChi': canChiOfYear(year)}],
      };
    },
    context: (_, __) => '',
  ),
};
