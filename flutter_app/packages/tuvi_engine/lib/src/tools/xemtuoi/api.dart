// Port của backend/src/tools/xemtuoi/api.ts.
// API nhóm Xem tuổi: xây nhà, sinh con, làm ăn, xông đất. Mọi năm là năm âm lịch, tuổi là tuổi mụ.
import '../../engine/birth.dart';
import '../../engine/birth_input.dart';
import '../../engine/chart.dart' show currentLunarYear;
import '../../engine/constants.dart';
import '../../js.dart';
import '../../lib/params.dart';
import '../../lib/profile.dart';
import '../types.dart';
import '../vanhan/engine.dart' show tamTai, thaiTue;
import 'engine.dart';

const Map<String, String> _BUILD_LV = {'tot': 'Làm nhà được', 'trung': 'Tạm được', 'xau': 'Không nên'};
const Map<String, String> _CHILD_LV = {'tot': 'Hợp', 'trung': 'Bình thường', 'xau': 'Kém hợp'};
const Map<String, String> _PARTNER_LV = {'tot': 'Hợp làm ăn', 'trung': 'Trung bình', 'xau': 'Kém hợp'};
const Map<String, String> _XONG_LV = {'tot': 'Hợp', 'trung': 'Tạm được', 'xau': 'Không nên'};

String _errMsg(Object e) => e is JsError ? e.message : '$e';

/// Năm âm lịch của ngày sinh; ngày sai → lỗi nhập liệu.
int _lunarYear(BirthInput i, [String who = 'Ngày sinh']) {
  try {
    return resolveBirth(i).lunar.year;
  } catch (e) {
    throw ToolInputError('$who: ${_errMsg(e)}');
  }
}

/// Năm âm lịch của hồ sơ; hồ sơ hỏng thì bỏ qua.
int? _profileYear(BirthInput i) {
  try {
    return resolveBirth(i).lunar.year;
  } catch (_) {
    return null;
  }
}

String _pairSummary(BirthInput i) =>
    '${i.name != null && i.name!.isNotEmpty ? '${i.name} · ' : ''}${i.gender == 'nam' ? 'Nam' : 'Nữ'} · ${i.day}/${i.month}/${i.year}${i.calendar == 'lunar' ? ' (ÂL)' : ''}';

/// Hai người mã hóa lồng trong q: a=<encodeInput>, b=<encodeInput>.
({BirthInput a, BirthInput b, int ay, int by}) _needPair(ToolReq req, List<String> labels) {
  final qa = req.q.get('a'), qb = req.q.get('b');
  final a = qa != null && qa.isNotEmpty ? decodeInput(qa) : null;
  final b = qb != null && qb.isNotEmpty ? decodeInput(qb) : null;
  if (a == null || b == null) throw ToolInputError('Thiếu ngày sinh của hai người.');
  final ay = _lunarYear(a, labels[0]);
  final by = _lunarYear(b, labels[1]);
  return (a: a, b: b, ay: ay, by: by);
}

String _yearNote(int birthYear, int view) {
  final tt = tamTai(chiOfYear(birthYear), view);
  final th = thaiTue(chiOfYear(birthYear), chiOfYear(view));
  final parts = <String>[];
  if (tt.pos != null) parts.add('Tam Tai (${tt.posLabel})');
  if (th.kinds.isNotEmpty) parts.add('${th.kinds.join(', ')} Thái Tuế');
  return parts.isNotEmpty ? parts.join('; ') : 'không vướng Tam Tai, Thái Tuế';
}

/// Năm xem từ input. TS: `Number(xem)` có thể là NaN (vd. xem=abc) → lỗi "Năm xem không hợp lệ.";
/// decodeQ của Dart bỏ viewYear khi không phải số nguyên nên phải xét lại chuỗi gốc.
int _viewYear(ToolReq req, BirthInput input, int fallback) {
  final xem = req.q.get('xem');
  final y = input.viewYear ?? (xem != null && xem.isNotEmpty ? null : fallback);
  if (y == null || y < 1900 || y > 2200) throw ToolInputError('Năm xem không hợp lệ.');
  return y;
}

/* ---------------- Xây nhà ---------------- */

Map<String, dynamic> _xayNha(ToolReq req) {
  final input = needInput(req);
  final birthYear = _lunarYear(input);
  final year = _viewYear(req, input, currentLunarYear());
  final r = buildYear(birthYear, year);
  final family = <Map<String, dynamic>>[];
  for (final p in req.profiles) {
    final y = _profileYear(profileToBirthInput(p));
    if (y == null) continue;
    if (!(y != birthYear || p.gender != input.gender)) continue;
    if (!(year - y + 1 >= 20 && buildYear(y, year).level == 'tot')) continue;
    family.add({'id': p.id, 'name': p.name, 'canChi': canChiOfYear(y)});
  }
  return {
    'year': year,
    'birthCanChi': canChiOfYear(birthYear),
    'detail': {
      'canChi': r.canChi,
      'age': r.age,
      'level': r.level,
      'levelLabel': _BUILD_LV[r.level],
      'tone': tone(r.level),
      'kimLau': {'bad': r.kimLau.pham, 'text': r.kimLau.text},
      'hoangOc': {'bad': !(r.hoangOc?.good ?? false), 'text': r.hoangOc != null ? r.hoangOc!.text : 'Dưới 10 tuổi, chưa xét.'},
      'tamTai': {
        'bad': r.tamTai.pos != null,
        'text': r.tamTai.pos != null
            ? 'Phạm Tam Tai (${r.tamTai.posLabel}).'
            : 'Không phạm. Tam Tai kế tiếp bắt đầu năm ${r.tamTai.nextStart}.',
      },
      'thaiTue': {
        'tone': r.thaiTue.level == 'tot' ? 'good' : (r.thaiTue.level == 'xau' ? 'bad' : ''),
        'text': r.thaiTue.text,
      },
      'problems': r.problems,
    },
    'borrow': r.level == 'tot'
        ? <Map<String, dynamic>>[]
        : [for (final y in borrowYears(birthYear, year)) {'year': y, 'canChi': canChiOfYear(y)}],
    'family': family,
    'months': [for (final m in buildMonths(birthYear)) {...m.toJson(), 'tone': tone(m.level)}],
    'years': [
      for (final y in buildYears(birthYear, year, 11))
        {
          'year': y.year,
          'canChi': y.canChi,
          'age': y.age,
          'kimLau': y.kimLau.pham ? y.kimLau.kind : null,
          'hoangOc': y.hoangOc?.name,
          'hoangOcGood': y.hoangOc?.good ?? false,
          'tamTai': y.tamTai.pos != null ? y.tamTai.posLabel : null,
          'levelLabel': _BUILD_LV[y.level],
          'tone': tone(y.level),
        },
    ],
  };
}

String _xayNhaContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final d = r['detail'] as Map<String, dynamic>;
  final problems = d['problems'] as List, borrow = r['borrow'] as List, family = r['family'] as List;
  return [
    'Gia chủ tuổi ${r['birthCanChi']}. Xây nhà năm ${r['year']} (${d['canChi']}), tuổi mụ ${d['age']}: ${d['levelLabel']}.',
    'Kim Lâu: ${(d['kimLau'] as Map)['text']}',
    'Hoang Ốc: ${(d['hoangOc'] as Map)['text']}',
    'Tam Tai: ${(d['tamTai'] as Map)['text']}',
    'Thái Tuế: ${(d['thaiTue'] as Map)['text']}',
    problems.isNotEmpty ? 'Vướng: ${problems.join(', ')}.' : '',
    borrow.isNotEmpty ? 'Tuổi có thể mượn: ${borrow.map((b) => '${b['year']} ${b['canChi']}').join(', ')}.' : '',
    family.isNotEmpty ? 'Người thân hợp tuổi năm ${r['year']}: ${family.map((f) => '${f['name']} (${f['canChi']})').join(', ')}.' : '',
    'Tháng động thổ: ${(r['months'] as List).map((m) => 'tháng ${m['month']} (${m['chi']}) ${m['level'] == 'tot' ? 'tốt' : (m['level'] == 'xau' ? 'xấu' : 'bình')} — ${m['reason']}').join('; ')}.',
    '11 năm tới:',
    ...(r['years'] as List).map((y) =>
        '- ${y['year']} ${y['canChi']}, tuổi ${y['age']}: ${y['levelLabel']}${y['kimLau'] != null ? '; ${y['kimLau']}' : ''}${y['hoangOc'] != null ? '; ${y['hoangOc']}' : ''}${y['tamTai'] != null ? '; Tam Tai ${y['tamTai']}' : ''}'),
  ].where((s) => s.isNotEmpty).join('\n');
}

/* ---------------- Sinh con ---------------- */

Map<String, dynamic> _sinhCon(ToolReq req) {
  final p = _needPair(req, ['Bố', 'Mẹ']);
  final fy = p.ay, my = p.by;
  final from = currentLunarYear();
  Map<String, dynamic> parent(ParentFit f) =>
      {'label': _CHILD_LV[f.chi.tone], 'tone': tone(f.chi.tone), 'chiLabels': f.chi.labels, 'text': f.text};
  final list = [
    for (final c in childYears(fy, my, from, 16))
      {
        'year': c.year,
        'canChi': c.canChi,
        'conGiap': CON_GIAP[chiOfYear(c.year)],
        'napAm': c.napAm.toJson(),
        'score': c.score,
        'levelLabel': _CHILD_LV[c.level],
        'best': c.best == true,
        'father': parent(c.father),
        'mother': parent(c.mother),
      },
  ];
  return {
    'people': [_pairSummary(p.a), _pairSummary(p.b)],
    'from': from,
    'to': from + 15,
    'father': {'year': fy, 'canChi': canChiOfYear(fy), 'napAm': napAmOfYear(fy).name},
    'mother': {'year': my, 'canChi': canChiOfYear(my), 'napAm': napAmOfYear(my).name},
    'best': [for (final c in list) if (c['best'] == true) c['year']],
    'list': list,
  };
}

String _sinhConContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final f = r['father'] as Map, m = r['mother'] as Map, list = r['list'] as List;
  final best = list.where((c) => c['best'] == true).map((c) => '${c['year']} ${c['canChi']}').join(', ');
  return [
    'Bố tuổi ${f['canChi']} (${f['year']}), mệnh ${f['napAm']}. Mẹ tuổi ${m['canChi']} (${m['year']}), mệnh ${m['napAm']}.',
    'Năm sinh con đẹp nhất: ${best.isNotEmpty ? best : 'không có năm nào đạt mức hợp'}.',
    ...list.map((c) =>
        '${c['year']} ${c['canChi']} (${c['napAm']['name']}): ${c['score']}/100 — bố: ${(c['father']['text'] as List).join(' ')} mẹ: ${(c['mother']['text'] as List).join(' ')}'),
  ].join('\n');
}

/* ---------------- Làm ăn ---------------- */

Map<String, dynamic> _lamAn(ToolReq req) {
  final p = _needPair(req, ['Bạn', 'Đối tác']);
  final a = p.a, b = p.b;
  final an = a.name != null && a.name!.isNotEmpty ? a.name! : 'Bạn';
  final bn = b.name != null && b.name!.isNotEmpty ? b.name! : 'Đối tác';
  final r = partnerFit(p.ay, a.gender, p.by, b.gender, an, bn);
  final view = currentLunarYear();
  Map<String, dynamic> side(String n, PartnerSide s) => {
        'name': n,
        'year': s.year,
        'canChi': s.canChi,
        'napAm': s.napAm.name,
        'cungPhi': {'name': s.cungPhi.name, 'hanh': s.cungPhi.hanh, 'group': s.cungPhi.group},
      };
  return {
    'people': [_pairSummary(a), _pairSummary(b)],
    'score': r.score,
    'levelLabel': _PARTNER_LV[r.level],
    'verdict': r.verdict,
    'chips': [
      {'text': r.chi.labels.join(', '), 'tone': tone(r.chi.tone)},
      {'text': '${r.a.napAm.hanh} – ${r.b.napAm.hanh}', 'tone': r.hanh == 'khac' || r.hanh == 'bi-khac' ? 'bad' : 'good'},
      {
        'text': 'Can ${r.can == 'hop' ? 'hợp' : (r.can == 'xung' ? 'xung' : 'bình')}',
        'tone': r.can == 'hop' ? 'good' : (r.can == 'xung' ? 'bad' : 'mid'),
      },
      {'text': r.duNien.name, 'tone': r.duNien.good ? 'good' : 'bad'},
    ],
    'a': side(an, r.a),
    'b': side(bn, r.b),
    'lines': r.lines,
    'roles': r.roles,
    'view': view,
    'notes': ['$an: ${_yearNote(p.ay, view)}.', '$bn: ${_yearNote(p.by, view)}.'],
  };
}

String _lamAnContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  return [
    ...[r['a'] as Map, r['b'] as Map].map((s) =>
        '${s['name']}: tuổi ${s['canChi']} (${s['year']}), mệnh ${s['napAm']}, cung phi ${s['cungPhi']['name']} (${s['cungPhi']['group']}).'),
    'Điểm hợp làm ăn: ${r['score']}/100 — ${r['verdict']}',
    ...(r['lines'] as List).cast<String>(),
    'Gợi ý phân vai: ${(r['roles'] as List).join(' ')}',
    'Năm ${r['view']}: ${(r['notes'] as List).join(' ')}',
  ].join('\n');
}

/* ---------------- Xông đất ---------------- */

Map<String, dynamic> _xongDat(ToolReq req) {
  final input = needInput(req);
  final host = _lunarYear(input);
  final year = _viewYear(req, input, currentLunarYear() + 1);
  Map<String, dynamic> view(XongDatCandidate c) => {...c.toJson(), 'levelLabel': _XONG_LV[c.level]};
  final fam = <Map<String, dynamic>>[];
  for (final p in req.profiles) {
    final y = _profileYear(profileToBirthInput(p));
    if (y == null || y == host) continue;
    fam.add({'id': p.id, 'name': p.name, 'relation': p.relation ?? '', 'r': view(xongDatScore(y, host, year))});
  }
  final family = stableSort(fam, (x, z) => (z['r']['score'] as int) - (x['r']['score'] as int));
  return {
    'year': year,
    'yearCanChi': canChiOfYear(year),
    'hostCanChi': canChiOfYear(host),
    'hostNapAm': napAmOfYear(host).name,
    'top': [for (final c in xongDatRanking(host, year)) view(c)],
    'family': family,
  };
}

String _xongDatContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final top = r['top'] as List, family = r['family'] as List;
  return [
    'Xông đất Tết ${r['yearCanChi']} (${r['year']}). Gia chủ tuổi ${r['hostCanChi']}, mệnh ${r['hostNapAm']}.',
    '10 tuổi xông đất đẹp nhất:',
    for (final (i, c) in top.indexed)
      '${i + 1}. ${c['year']} ${c['canChi']} (${c['napAm']}, ${c['age']} tuổi): ${c['score']}/100 ${c['levelLabel']}'
          '${(c['reasons'] as List).isNotEmpty ? ' — ✔ ${(c['reasons'] as List).join('; ')}' : ''}'
          '${(c['warnings'] as List).isNotEmpty ? ' — ⚠ ${(c['warnings'] as List).join('; ')}' : ''}',
    family.isNotEmpty ? 'Người thân trong hồ sơ:' : '',
    ...family.map((f) => '- ${f['name']} (${f['r']['canChi']}): ${f['r']['score']}/100 ${f['r']['levelLabel']}'),
  ].where((s) => s.isNotEmpty).join('\n');
}

final Map<String, ToolHandler> handlers = {
  // q: ngày sinh gia chủ (d, g, c…), xem = năm âm lịch muốn làm nhà (mặc định năm nay).
  'xem-tuoi-xay-nha': ToolHandler(_xayNha, context: _xayNhaContext),
  // q: a = ngày sinh bố (encodeInput), b = ngày sinh mẹ. Xét 16 năm từ năm âm lịch hiện tại.
  'xem-tuoi-sinh-con': ToolHandler(_sinhCon, context: _sinhConContext),
  // q: a = ngày sinh của bạn (encodeInput), b = ngày sinh đối tác.
  'xem-tuoi-lam-an': ToolHandler(_lamAn, context: _lamAnContext),
  // q: ngày sinh gia chủ (d, g, c…), xem = năm mới âm lịch (mặc định năm sau).
  'xem-tuoi-xong-dat': ToolHandler(_xongDat, context: _xongDatContext),
};
