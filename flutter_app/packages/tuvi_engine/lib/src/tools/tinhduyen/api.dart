// Port của backend/src/tools/tinhduyen/api.ts.
// API nhóm Tình duyên: se duyên, xem tuổi kết hôn, bát tự hợp hôn, bói tên, cung hoàng đạo.
// Hai người mã hóa trong query với tiền tố a…/b… (xem ./pair.dart).
import '../../engine/birth.dart' show resolveBirth;
import '../../engine/chart.dart' show currentLunarYear;
import '../../engine/constants.dart';
import '../../js.dart';
import '../bazi/engine.dart' show BaziChart;
import '../thansohoc/engine.dart' show normalizeName;
import '../types.dart';
import 'engine.dart' hide CHI, CON_GIAP;
import 'pair.dart';

const Map<String, String> _toneLabel = {'good': 'Nên cưới', 'mid': 'Cân nhắc', 'bad': 'Nên tránh'};

List<Map<String, dynamic>> _crit(List<Criterion> cs) => [
      for (final c in cs) {...c.toJson(), 'tone': toneOf(c.score)},
    ];

String _criteriaText(List cs) => cs
    .map((c) => '- ${c['title']}: ${c['label']} (${c['score']}/100, trọng số ${c['weight']}) — ${c['detail']}')
    .join('\n');

Map<String, dynamic> _personCard(PersonBasics p) => {
      'label': p.label,
      'canChi': p.canChi,
      'conGiap': CON_GIAP[p.chi],
      'napAm': p.napAm.toJson(),
      'quai': {'name': p.quai.name, 'nhom': p.quai.nhom},
      'lifePath': p.lifePath,
    };

Map<String, dynamic> _pillarsView(BaziChart c) => {
      'name': c.name,
      'pillars': [
        for (final p in c.pillars)
          {
            'key': p.key,
            'label': p.label,
            'canName': p.canName,
            'chiName': p.chiName,
            'canHanh': p.canHanh,
            'chiHanh': p.chiHanh,
          },
      ],
      'missingHour': c.pillars.length < 4,
      'hasHour': c.hasHour,
      'dayMaster': {'name': c.dayMaster.name, 'hanh': c.dayMaster.hanh},
      'strength': c.strength.level,
      'gods': {'dung': c.gods.dung, 'hy': c.gods.hy, 'ky': c.gods.ky},
      'tallyPct': c.tallyPct,
    };

String _pillarText(Map c) {
  final dm = c['dayMaster'] as Map, gods = c['gods'] as Map;
  return '${(c['pillars'] as List).map((p) => '${p['label']} ${p['canName']} ${p['chiName']}').join(', ')}; '
      'nhật chủ ${dm['name']} ${dm['hanh']} (${c['strength']}); dụng thần ${gods['dung']}, hỷ ${gods['hy']}, kỵ ${gods['ky']}; '
      'ngũ hành ${(c['tallyPct'] as Map).entries.map((e) => '${e.key} ${e.value}%').join(', ')}';
}

Map<String, dynamic> _signView(Map<String, dynamic> s) {
  final f = s['from'] as List, t = s['to'] as List;
  return {
    'idx': s['idx'],
    'name': s['name'],
    'latin': s['latin'],
    'symbol': s['symbol'],
    'element': s['element'],
    'modality': s['modality'],
    'trait': s['trait'],
    'fromText': '${f[0]}/${f[1]}',
    'toText': '${t[0]}/${t[1]}',
  };
}

final _digits = RegExp(r'^\d+$');
int? _parseSign(String? v) => v != null && _digits.hasMatch(v) && jsNumber(v) < 12 ? jsNumber(v).toInt() : null;

String _nameVerdict(int score) => score >= 80
    ? 'Hai cái tên rất “ăn ý” — trời sinh một cặp!'
    : score >= 65
        ? 'Khá hợp — có nhiều điểm đồng điệu.'
        : score >= 50
            ? 'Hợp vừa phải — cần thêm thời gian tìm hiểu.'
            : 'Tên gọi hơi “lệch pha” — nhưng tình yêu đâu chỉ ở cái tên!';

String _zodiacVerdict(int overall) => overall >= 75
    ? 'Cặp đôi rất hòa hợp.'
    : overall >= 58
        ? 'Hợp ở nhiều mặt, cần vun đắp thêm.'
        : overall >= 45
            ? 'Có hút có đẩy — học cách hiểu nhau.'
            : 'Khác biệt lớn — thử thách nhưng không phải không thể.';

String _cut(String s, int n) => s.length > n ? s.substring(0, n) : s;

// ---------------- se-duyen ----------------
Map<String, dynamic> _seDuyen(ToolReq req) {
  final p = needPair(req.q);
  final a = p.a, b = p.b!;
  final r = seDuyen(a, b);
  final byScore = stableSort(r.criteria, (x, y) => y.score - x.score);
  return {
    'people': [personLine(a), personLine(b)],
    'score': r.score,
    'tone': toneOf(r.score),
    'verdict': r.verdict,
    'title': '${r.a.label} ❤ ${r.b.label}',
    'a': _personCard(r.a),
    'b': _personCard(r.b),
    'criteria': _crit(r.criteria),
    'best': byScore.first.title.toLowerCase(),
    'worst': byScore.last.title.toLowerCase(),
    'cungPhiWarn': r.criteria.any((c) => c.key == 'cung-phi' && c.score < 50),
  };
}

String _seDuyenContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final people = r['people'] as List;
  final ps = [r['a'] as Map, r['b'] as Map];
  return [
    for (var i = 0; i < 2; i++)
      'Người ${i + 1}: ${people[i]} — tuổi ${ps[i]['canChi']}, mệnh ${ps[i]['napAm']['name']} (${ps[i]['napAm']['hanh']}), '
          'cung phi ${ps[i]['quai']['name']} (${ps[i]['quai']['nhom']}), số chủ đạo ${ps[i]['lifePath']}.',
    'Điểm hợp tổng: ${r['score']}/100 — ${r['verdict']}',
    _criteriaText(r['criteria'] as List),
  ].join('\n');
}

// ---------------- xem-tuoi-ket-hon ----------------
Map<String, dynamic> _ketHon(ToolReq req) {
  final p = needPair(req.q, true);
  final a = p.a, b = p.b;
  final from = currentLunarYear();
  final years = [
    for (final y in marriageYears(a, from, 10, b))
      {
        'year': y.year,
        'canChi': y.canChi,
        'age': y.age,
        'issues': y.issues,
        'level': y.level,
        'levelLabel': _toneLabel[y.level],
        'partner': y.partner != null ? {'age': y.partner!.age, 'issues': y.partner!.issues} : null,
      },
  ];
  final bride = a.gender == 'nu' ? a : (b?.gender == 'nu' ? b : null);
  final pa = basics(a, 'Bạn');
  return {
    'people': b != null ? [personLine(a), personLine(b)] : [personLine(a)],
    'from': from,
    'canChi': pa.canChi,
    'hasPartner': b != null,
    'good': [
      for (final y in years)
        if (y['level'] == 'good') {'year': y['year'], 'canChi': y['canChi']},
    ],
    'kimLauOf': bride != null
        ? 'của cô dâu${bride.name != null && bride.name!.isNotEmpty ? ' (${bride.name})' : ''}'
        : '(thường chỉ tính cho nữ)',
    'scope': b != null ? 'cả hai' : 'bạn',
    'pairScore': b != null ? seDuyen(a, b).score : null,
    'years': years,
  };
}

String _ketHonContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final people = r['people'] as List;
  String issues(List l) => l.isNotEmpty ? l.join(', ') : 'không phạm';
  return [
    'Người xem: ${people[0]} (tuổi ${r['canChi']}).',
    people.length > 1 ? 'Người ấy: ${people[1]}. Điểm hợp tuổi tổng: ${r['pairScore']}/100.' : 'Chưa nhập người ấy.',
    'Bảng 10 năm từ ${r['from']}:',
    for (final y in r['years'] as List)
      '- ${y['year']} (${y['canChi']}), tuổi mụ ${y['age']}: ${y['levelLabel']}; ${issues(y['issues'] as List)}'
          '${y['partner'] != null ? '; người ấy ${y['partner']['age']} tuổi: ${issues(y['partner']['issues'] as List)}' : ''}',
  ].join('\n');
}

// ---------------- bat-tu-hop-hon ----------------
Map<String, dynamic> _hopHon(ToolReq req) {
  final p = needPair(req.q);
  final a = p.a, b = p.b!;
  final r = hopHon(a, b);
  return {
    'people': [personLine(a), personLine(b)],
    'score': r.score,
    'tone': toneOf(r.score),
    'verdict': r.verdict,
    'a': _pillarsView(r.a),
    'b': _pillarsView(r.b),
    'partial': !r.a.hasHour || !r.b.hasHour,
    'criteria': _crit(r.criteria),
  };
}

String _hopHonContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final people = r['people'] as List;
  return [
    'Người 1: ${people[0]} — tứ trụ: ${_pillarText(r['a'] as Map)}.',
    'Người 2: ${people[1]} — tứ trụ: ${_pillarText(r['b'] as Map)}.',
    'Điểm hợp hôn: ${r['score']}/100 — ${r['verdict']}',
    _criteriaText(r['criteria'] as List),
  ].join('\n');
}

// ---------------- boi-tinh-yeu-theo-ten ----------------
Map<String, dynamic> _nameLove(ToolReq req) {
  final na = _cut(req.q.get('na') ?? '', 80);
  final nb = _cut(req.q.get('nb') ?? '', 80);
  if (normalizeName(na).isEmpty || normalizeName(nb).isEmpty) {
    throw ToolInputError('Vui lòng nhập tên của cả hai người.');
  }
  final r = nameLove(na, nb);
  return {
    ...r.toJson(),
    'tone': toneOf(r.score),
    'verdict': _nameVerdict(r.score),
    'flamesText': FLAMES_TEXT[r.flames],
    'flamesList': [...FLAMES],
  };
}

String _nameLoveContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final a = r['a'] as Map, b = r['b'] as Map, soul = r['soul'] as Map, expr = r['expr'] as Map;
  return [
    'Tên 1: ${a['name']} — chỉ số biểu đạt ${a['expression']}, linh hồn ${a['soul']}.',
    'Tên 2: ${b['name']} — chỉ số biểu đạt ${b['expression']}, linh hồn ${b['soul']}.',
    'Hợp linh hồn: ${soul['label']} (${soul['score']}) — ${soul['text']}',
    'Hợp biểu đạt: ${expr['label']} (${expr['score']}) — ${expr['text']}',
    'Trò gạch tên (FLAMES): còn ${(r['cancel'] as Map)['count']} chữ → ${r['flames']}.',
    'Trò LOVES: ${(r['loves'] as Map)['percent']}%.',
    'Điểm tổng: ${r['score']}/100.',
  ].join('\n');
}

// ---------------- cung-hoang-dao-hop-nhau ----------------
Map<String, dynamic> _zodiac(ToolReq req) {
  final ia = _parseSign(req.q.get('za'));
  final ib = _parseSign(req.q.get('zb'));
  if (ia == null || ib == null) throw ToolInputError('Hãy chọn cung hoàng đạo của cả hai người.');
  final r = zodiacMatch(ia, ib);
  return {
    'a': _signView(r.a),
    'b': _signView(r.b),
    'aspect': r.aspect,
    'aspectText': r.aspectText,
    'elementText': r.elementText,
    'love': r.love,
    'friend': r.friend,
    'work': r.work,
    'overall': r.overall,
    'modalityText': r.modalityText,
    'tone': toneOf(r.overall),
    'verdict': _zodiacVerdict(r.overall),
  };
}

String _zodiacContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final a = r['a'] as Map, b = r['b'] as Map;
  return [
    '${a['name']} (${a['element']}, ${a['modality']}; ${a['trait']}) và ${b['name']} (${b['element']}, ${b['modality']}; ${b['trait']}).',
    'Góc chiếu: ${r['aspect']} — ${r['aspectText']}.',
    'Nguyên tố: ${r['elementText']}',
    'Tính chất: ${r['modalityText']}',
    'Tình yêu ${r['love']}%, tình bạn ${r['friend']}%, công việc ${r['work']}%, tổng ${r['overall']}%.',
  ].join('\n');
}

final Map<String, ToolHandler> handlers = {
  /// q: a… (người 1), b… (người 2).
  'se-duyen': const ToolHandler(_seDuyen, context: _seDuyenContext),

  /// q: a… (người xem), b… (người ấy, không bắt buộc). Bảng 10 năm từ năm âm lịch hiện tại.
  'xem-tuoi-ket-hon': const ToolHandler(_ketHon, context: _ketHonContext),

  /// q: a… , b… (có thể kèm giờ sinh: agio / bgio, at / bt).
  'bat-tu-hop-hon': const ToolHandler(_hopHon, context: _hopHonContext),

  /// q: na (tên 1), nb (tên 2).
  'boi-tinh-yeu-theo-ten': const ToolHandler(_nameLove, context: _nameLoveContext),

  /// q: za, zb (chỉ số cung 0–11).
  'cung-hoang-dao-hop-nhau': const ToolHandler(_zodiac, context: _zodiacContext),

  /// Danh sách 12 cung (cho lưới chọn).
  'cung-hoang-dao-hop-nhau.data': ToolHandler((_) => {'signs': SIGNS.map(_signView).toList()}),

  /// Cung Mặt Trời theo ngày sinh trong q (d, g, c…).
  'cung-hoang-dao-hop-nhau.sign': ToolHandler((req) {
    final i = checkBirth(needInput(req), 'Ngày sinh');
    final b = resolveBirth(i);
    return {'idx': mod12(signOf(b.solar.day, b.solar.month)['idx'] as int)};
  }),
};
