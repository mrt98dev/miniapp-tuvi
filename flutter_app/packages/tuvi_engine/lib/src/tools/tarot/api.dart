// Port của backend/src/tools/tarot/api.ts: lá bài trong ngày, trải bài theo chủ đề và rút bài.
import '../../js.dart';
import '../types.dart';
import 'data.dart';
import 'engine.dart';

/// Lá bài kèm nhãn hiển thị (số La Mã, biểu tượng, dòng chất).
Map<String, dynamic> cardOut(TarotCard c) => {
      'index': c['index'], 'id': c['id'], 'vi': c['vi'], 'en': c['en'], 'suit': c['suit'],
      'label': cardLabel(c), 'symbol': cardSymbol(c), 'suitLine': suitLine(c),
      'kwUp': c['kwUp'], 'kwRev': c['kwRev'], 'up': c['up'], 'rev': c['rev'],
      'love': c['love'], 'work': c['work'], 'money': c['money'], 'advice': c['advice'],
    };

Map<String, dynamic> drawnOut(Drawn d) => {'card': cardOut(d.card), 'reversed': d.reversed};

String _fmtDate(DateTime d) => '${d.day}/${d.month}/${d.year}';

List<Map<String, dynamic>> _topicList() => [
      for (final k in TOPICS.keys)
        {'key': k, 'toolId': (TOPICS[k] as Map)['toolId'], 'title': (TOPICS[k] as Map)['title']},
    ];

Map<String, dynamic> _daily(ToolReq req) {
  final now = Clock.nowVN();
  final d = dailyCard(now, req.profile?.id ?? '');
  final c = d.card;
  return {
    'date': _fmtDate(now),
    'profileName': req.profile?.name,
    'drawn': drawnOut(d),
    'name': cardName(d),
    'keywords': d.reversed ? c['kwRev'] : c['kwUp'],
    'meaning': d.reversed ? c['rev'] : c['up'],
    'caution': d.reversed ? 'Năng lượng đang bị cản trở: ${c['kwRev']}.' : 'Coi chừng mặt trái của lá này: ${c['kwRev']}.',
    'topics': _topicList(),
  };
}

String _slice(String s, int n) => s.length > n ? s.substring(0, n) : s;

/// Trải bài: q gồm n (1/3/5), c (lá đã rút, "12,5r,77"), q (câu hỏi). Chưa đủ lá → chỉ trả thông tin chủ đề.
Map<String, dynamic> _spread(String topic, ToolReq req) {
  final t = topicInfo(topic);
  final size = parseSize(req.q.get('n')) ?? 3;
  final question = _slice(req.q.get('q') ?? '', 300);
  final drawn = decodeDraw(req.q.get('c'));
  final done = drawn != null && drawn.length == size;
  final positions = positionsOf(topic, size);
  return {
    'topic': topic,
    'title': t['title'],
    'focusLabel': t['focusLabel'],
    'suggestions': t['suggestions'],
    'size': size,
    'question': question,
    'positionsBySize': {'1': positionsOf(topic, 1), '3': positionsOf(topic, 3), '5': positionsOf(topic, 5)},
    'positions': positions,
    'cards': done
        ? [
            for (final (i, d) in drawn.indexed)
              () {
                final c = d.card;
                final f = focusText(c, t['focus'] as String);
                return {
                  'position': positions[i],
                  'drawn': drawnOut(d),
                  'keywords': ((d.reversed ? c['kwRev'] : c['kwUp']) as String).split(', '),
                  'meaning': d.reversed ? c['rev'] : c['up'],
                  'focus': f.isNotEmpty
                      ? f + (d.reversed ? ' (Lá ngược: năng lượng này đang bị cản trở hoặc chưa phát huy.)' : '')
                      : '',
                };
              }(),
          ]
        : null,
    'summary': done ? spreadSummary(topic, question, drawn) : '',
  };
}

ToolHandler _spreadHandler(String topic) => ToolHandler(
      (req) => _spread(topic, req),
      context: (r, _) {
        final m = r as Map<String, dynamic>;
        final s = m['summary'] as String;
        return s.isNotEmpty ? s : 'Chủ đề: ${m['title']}. Người dùng chưa rút đủ ${m['size']} lá.';
      },
    );

final Map<String, ToolHandler> handlers = {
  'tarot': ToolHandler(
    _daily,
    context: (r, _) {
      final m = r as Map<String, dynamic>;
      final c = (m['drawn'] as Map)['card'] as Map;
      return [
        'Lá bài trong ngày ${m['date']}: ${m['name']} / ${c['en']}.',
        'Từ khóa: ${m['keywords']}. Ý nghĩa: ${m['meaning']}',
        'Cần lưu ý: ${m['caution']}',
        'Tình cảm: ${c['love']} Công việc: ${c['work']} Tài chính: ${c['money']}',
        'Lời khuyên: ${c['advice']}',
      ].join('\n');
    },
  ),
  // Rút ngẫu nhiên n lá (1/3/5) không trùng; trả cả chuỗi mã hóa để đưa vào URL.
  'tarot.draw': ToolHandler(
    (req) {
      final n = qInt(req.q, 'n', 1, 5);
      final size = parseSize(n == null ? null : '$n');
      if (size == null) throw ToolInputError('Số lá phải là 1, 3 hoặc 5.');
      final ds = drawMany(size);
      return {'cards': ds.map(drawnOut).toList(), 'c': encodeDraw(ds)};
    },
    context: (r, _) {
      final cards = (r as Map)['cards'] as List;
      return 'Các lá vừa rút: ${cards.map((d) => '${((d as Map)['card'] as Map)['vi']}${d['reversed'] == true ? ' (ngược)' : ''}').join(', ')}.';
    },
  ),
  'tarot-tinh-yeu': _spreadHandler('tinh-yeu'),
  'tarot-cong-viec': _spreadHandler('cong-viec'),
  'tarot-tai-chinh': _spreadHandler('tai-chinh'),
  'tarot-ban-than': _spreadHandler('ban-than'),
  'tarot-moi-quan-he': _spreadHandler('moi-quan-he'),
  'tarot-tuan-thang': _spreadHandler('tuan-thang'),
};
