// Port của backend/src/tools/thansohoc/api.ts: chỉ số, biểu đồ, chu kỳ, đỉnh cao, thử thách và biểu đồ tên.
import '../../engine/birth.dart';
import '../../engine/birth_input.dart';
import '../../js.dart';
import '../types.dart';
import '../vanmenh/data.dart' show numberInfo;
import 'data.dart';
import 'engine.dart';

const _digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

SolarDate _solarOf(BirthInput input) {
  try {
    return resolveBirth(input).solar;
  } on JsError catch (e) {
    throw ToolInputError(e.message);
  }
}

Map<String, dynamic> _cycleOut(int value) {
  final i = cycleInfo(value);
  return {
    'value': value,
    'title': i?['title'] ?? '',
    'theme': i?['theme'] ?? '',
    'do': i?['do'] ?? '',
    'avoid': i?['avoid'] ?? '',
  };
}

Map<String, dynamic> _arrowOut(Arrow a, String kind) => {
      'id': a.id,
      'name': kind == 'full' ? a.full : a.empty,
      'digits': a.digits.join('-'),
      'text': arrowInfo(a.id)?[kind] ?? '',
    };

List<Map<String, dynamic>> _periodsOut(List<Period> ps, int age, String? Function(int) info, String sep) {
  final cur = periodAt(ps, age);
  return [
    for (final pe in ps)
      () {
        final text = info(pe.value);
        final afterColon = text?.split(': ');
        return {
          'index': pe.index,
          'value': pe.value,
          'range': '${pe.from}–${pe.to ?? '…'} tuổi',
          'current': identical(pe, cur),
          'head': text != null && text.isNotEmpty ? text.split(':')[0] : '',
          'brief': afterColon != null && afterColon.length > 1 ? afterColon[1].split(sep)[0] : '',
          'text': text,
        };
      }(),
  ];
}

/// Toàn bộ kết quả thần số học, đã định dạng sẵn cho giao diện.
Map<String, dynamic> numerology(BirthInput input, [DateTime? now]) {
  final s = _solarOf(input);
  final p = profile(s.day, s.month, s.year, input.name);
  final lp = numberInfo(p.lifePath) ?? numberInfo(p.lifePath > 9 ? 9 : p.lifePath);
  final n0 = now ?? Clock.nowVN();
  final y = n0.year, m = n0.month, d = n0.day;
  final py = personalYear(s.day, s.month, y);
  final pm = personalMonth(py, m);
  final pd = personalDay(pm, d);
  final age = y - s.year;
  final pins = _periodsOut(p.pinnacles, age, pinnacleInfo, ', ');
  final chals = _periodsOut(p.challenges, age, challengeInfo, '; ');
  final n = p.name;

  return {
    'solarText': '${s.day}/${s.month}/${s.year}',
    'birthDay': s.day,
    'lifePath': {
      'value': p.lifePath,
      'title': lp?['title'] ?? '',
      'summary': lp?['summary'] ?? '',
      'career': lp?['career'] ?? '',
      'love': lp?['love'] ?? '',
      'challenge': lp?['challenge'] ?? '',
    },
    'birthday': p.birthday,
    'attitude': {'value': p.attitude, 'text': attitudeInfo(p.attitude)},
    'grid': [
      for (final row in GRID_LAYOUT)
        for (final dg in row)
          {
            'digit': dg,
            'text': p.counts[dg]! > 0 ? '$dg' * p.counts[dg]! : '$dg',
            'empty': p.counts[dg] == 0,
            'label': (digitInfo(dg)['theme'] as String).split(',')[0],
          },
    ],
    'arrows': {
      'full': [for (final a in p.arrows.full) _arrowOut(a, 'full')],
      'empty': [for (final a in p.arrows.empty) _arrowOut(a, 'empty')],
    },
    'digits': [
      for (final dg in _digits)
        () {
          final info = digitInfo(dg);
          final count = p.counts[dg]!;
          return {
            'digit': dg,
            'count': count,
            'title': 'Số $dg ${count == 0 ? '(vắng)' : '× $count'}',
            'theme': info['theme'],
            'text': count == 0 ? info['missing'] : (count == 1 ? info['one'] : (count == 2 ? info['two'] : info['many'])),
          };
        }(),
    ],
    'cycles': {
      'year': y,
      'month': m,
      'day': d,
      'labels': {'nam': 'Năm cá nhân $y', 'thang': 'Tháng $m/$y', 'ngay': 'Ngày $d/$m/$y'},
      'py': _cycleOut(py),
      'pm': _cycleOut(pm),
      'pd': _cycleOut(pd),
    },
    'pinnacles': pins,
    'challenges': chals,
    'name': n != null
        ? {
            'normalized': n.normalized,
            'letters': [for (final l in n.letters) l.toJson()],
            'expression': n.expression,
            'soul': n.soul,
            'personality': n.personality,
            'maturity': n.maturity,
            'soulText': soulInfo(n.soul),
            'personaText': personaInfo(n.personality),
            'expressionText': numberInfo(n.expression)?['summary'],
            'missing': [for (final dg in n.missing) {'digit': dg, 'text': digitInfo(dg)['missing'] ?? ''}],
          }
        : null,
  };
}

typedef _R = Map<String, dynamic>;

// ---------- Ngữ cảnh AI ----------
List<String> _ctxLifePath(_R r) {
  final lp = r['lifePath'] as Map, at = r['attitude'] as Map;
  final atText = at['text'] as String?;
  return [
    'Số chủ đạo: ${lp['value']} — ${lp['title']}. ${lp['summary']}',
    'Sự nghiệp: ${lp['career']}',
    'Tình cảm: ${lp['love']}',
    'Thử thách: ${lp['challenge']}',
    'Số ngày sinh: ${r['birthday']}. Số thái độ: ${at['value']}${atText != null && atText.isNotEmpty ? ' — $atText' : ''}',
  ];
}

String _digitCounts(_R r) => (r['digits'] as List).map((d) => '${d['digit']}×${d['count']}').join(', ');

List<String> _ctxGrid(_R r) {
  final ar = r['arrows'] as Map;
  return [
    'Biểu đồ ngày sinh (${r['solarText']}): ${_digitCounts(r)}.',
    ...(ar['full'] as List).map((a) => '- ${a['name']} (${a['digits']}): ${a['text']}'),
    ...(ar['empty'] as List).map((a) => '- ${a['name']} (${a['digits']}): ${a['text']}'),
    ...(r['digits'] as List).map((d) => '- ${d['title']} (${d['theme']}): ${d['text']}'),
  ];
}

String _ctxCycle(String label, Map c) => '$label: ${c['value']} — ${c['title']}. ${c['theme']} Nên: ${c['do']} Tránh: ${c['avoid']}';

List<String> _ctxCycles(_R r) {
  final c = r['cycles'] as Map;
  return [
    _ctxCycle((c['labels'] as Map)['nam'] as String, c['py'] as Map),
    _ctxCycle('Tháng cá nhân ${c['month']}', c['pm'] as Map),
    _ctxCycle('Ngày cá nhân ${c['day']}/${c['month']}', c['pd'] as Map),
  ];
}

List<String> _ctxPeriods(String title, List ps) => [
      '$title:',
      ...ps.map((p) => '- ${p['index']}. Số ${p['value']} (${p['range']})${p['current'] == true ? ' [hiện tại]' : ''}: ${p['text'] ?? ''}'),
    ];

List<String> _ctxName(_R r) {
  final n = r['name'] as Map?;
  if (n == null) return ['Chưa nhập họ tên nên chưa có biểu đồ tên.'];
  bool has(Object? v) => v != null && v != '';
  final missing = n['missing'] as List;
  return [
    'Biểu đồ tên "${n['normalized']}": biểu đạt ${n['expression']}, linh hồn ${n['soul']}, nhân cách ${n['personality']}, trưởng thành ${n['maturity']}.',
    has(n['soulText']) ? 'Linh hồn ${n['soul']}: ${n['soulText']}' : '',
    has(n['personaText']) ? 'Nhân cách ${n['personality']}: ${n['personaText']}' : '',
    has(n['expressionText']) ? 'Biểu đạt ${n['expression']}: ${n['expressionText']}' : '',
    missing.isNotEmpty ? 'Số thiếu trong tên: ${missing.map((m) => m['digit']).join(', ')}.' : '',
  ];
}

String _join(List<String> lines) => lines.where((l) => l.isNotEmpty).join('\n');

Object? _run(ToolReq req) => numerology(needInput(req));

ToolHandler _topic(List<String> Function(_R r) ctx) => ToolHandler(_run, context: (r, _) => _join(ctx(r as _R)));

final Map<String, ToolHandler> handlers = {
  'than-so-hoc': ToolHandler(
    _run,
    context: (res, _) {
      final r = res as _R;
      final ar = r['arrows'] as Map;
      final names = [...(ar['full'] as List), ...(ar['empty'] as List)].map((a) => a['name']).join(', ');
      return _join([
        ..._ctxLifePath(r),
        'Biểu đồ ngày sinh: ${_digitCounts(r)}. Mũi tên: ${names.isNotEmpty ? names : 'không có'}.',
        ..._ctxCycles(r),
        ..._ctxPeriods('4 đỉnh cao', r['pinnacles'] as List),
        ..._ctxPeriods('4 thử thách', r['challenges'] as List),
        if (r['name'] != null) ..._ctxName(r),
      ]);
    },
  ),
  'con-so-chu-dao': _topic(_ctxLifePath),
  'bieu-do-ngay-sinh': _topic(_ctxGrid),
  'nam-ca-nhan': _topic(_ctxCycles),
  'thang-ca-nhan': _topic(_ctxCycles),
  'ngay-ca-nhan': _topic(_ctxCycles),
  'dinh-cao-cuoc-doi':
      _topic((r) => ['Số chủ đạo ${(r['lifePath'] as Map)['value']}.', ..._ctxPeriods('4 đỉnh cao cuộc đời', r['pinnacles'] as List)]),
  'thu-thach-cuoc-doi':
      _topic((r) => ['Số chủ đạo ${(r['lifePath'] as Map)['value']}.', ..._ctxPeriods('4 thử thách cuộc đời', r['challenges'] as List)]),
  'bieu-do-ten': _topic(_ctxName),
};
