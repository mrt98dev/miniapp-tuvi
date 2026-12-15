// Port của backend/src/tools/bazi/api.ts.
// API Bát tự: lá số tứ trụ, vận khí và các trang chủ đề (dụng thần, hỷ kỵ, vượng suy, bản mệnh, can chi).
// ignore_for_file: avoid_dynamic_calls, constant_identifier_names
import '../../engine/birth.dart' show canOfYear, chiOfYear;
import '../../engine/constants.dart';
import '../../js.dart';
import '../types.dart';
import 'data.dart';
import 'engine.dart';
import 'helpers.dart';
import 'view.dart';

BaziChart _chartOf(ToolReq req) => computeBazi(needInput(req));
const List<String> _WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

// ---------------------------------------------------------------- ngữ cảnh AI dùng chung
List<String> _chartContext(BaziChart c) {
  final g = c.gods;
  return [
    'Tứ trụ của ${c.name} (${c.gender == 'nam' ? 'nam' : 'nữ'}): ${c.pillars.map((p) => 'trụ ${p.label.toLowerCase()} ${p.canName} ${p.chiName}').join(', ')}${c.hasHour ? '' : ' (không rõ giờ sinh)'}.',
    'Nhật chủ ${c.dayMaster.name} (${c.dayMaster.yang ? 'dương' : 'âm'} ${c.dayMaster.hanh}); vượng suy: ${c.strength.level} (${c.strength.score}/100).',
    'Ngũ hành: ${c.tallyPct.entries.map((e) => '${e.key} ${e.value}%').join(', ')}.',
    'Dụng thần ${g.dung}, hỷ thần ${g.hy}, nhàn thần ${g.nhan}, cừu thần ${g.cuu}, kỵ thần ${g.ky}.',
    ...g.method.map((m) => '- $m'),
    g.dieuHauNote != null && g.dieuHauNote!.isNotEmpty ? 'Điều hầu: ${g.dieuHauNote}' : '',
    c.relations.isNotEmpty ? 'Quan hệ can chi: ${c.relations.map((r) => r.text).join('; ')}.' : '',
  ].where((s) => s.isNotEmpty).toList();
}

String _periodContext(String label, dynamic p) =>
    '$label: ${p['name']} — ${p['score']}/100 (${p['verdict']}); can là ${p['stemGod']} (${(p['stemRoleLabel'] as String).toLowerCase()}), chi mang khí ${p['branchGod']} (${(p['branchRoleLabel'] as String).toLowerCase()}). ${p['advice']}';

String _lines(List<String> l) => l.where((s) => s.isNotEmpty).join('\n');

// ---------------------------------------------------------------- Bát tự (lá số đầy đủ)
const int _MIN_YEAR = 1800;
const int _MAX_YEAR = 2300;

Map<String, dynamic> _batTu(ToolReq req) {
  final chart = _chartOf(req);
  final s = chart.solar;
  final time = chart.clock != null ? '${pad2(chart.clock!.hour)}:${pad2(chart.clock!.minute)}' : 'không rõ giờ';
  final year = req.input?.viewYear ?? nowVN().year;
  return {
    'name': chart.name,
    'notes': chart.notes,
    'dateLine':
        'Dương lịch ${s.day}/${s.month}/${s.year}, $time · Âm lịch ${chart.lunar.day}/${chart.lunar.month}${chart.lunar.leap ? ' nhuận' : ''}/${chart.lunar.year} · Giờ Việt Nam (UTC+7)',
    'table': pillarTable(chart),
    'elements': elements(chart),
    'thanSat': thanSat(chart),
    'dayMaster': dayMaster(chart),
    'strength': strength(chart),
    'gods': gods(chart),
    'groupLegend': groupLegend(chart),
    'relations': relations(chart),
    'daiVan': daiVan(chart),
    'van': vanOfYear(chart, year),
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- Vận khí hôm nay
Map<String, dynamic> _vanKhi(ToolReq req) {
  final chart = _chartOf(req);
  final now = nowVN();
  final p = pillarsAt(now.day, now.month, now.year, now.hour, now.minute);
  final dayR = evaluatePeriod(chart, p.day[0], p.day[1]);
  final monthR = evaluatePeriod(chart, p.month[0], p.month[1]);
  final yearR = evaluatePeriod(chart, p.year[0], p.year[1]);
  final week = List.generate(7, (i) {
    final d = DateTime.utc(now.year, now.month, now.day + i, 12);
    final q = pillarsAt(d.day, d.month, d.year, 12);
    final r = periodView(evaluatePeriod(chart, q.day[0], q.day[1]));
    final score = r['score'] as int;
    final tone = score >= 56
        ? 'good'
        : score >= 45
            ? 'mid'
            : 'bad';
    return {
      'weekday': _WD[jsDay(d)],
      'date': '${d.day}/${d.month}',
      'canName': r['canName'],
      'chiName': r['chiName'],
      'canHanh': r['canHanh'],
      'score': score,
      'tone': tone,
      'title': '${r['name']}: ${r['verdict']}',
    };
  });
  final dvr = daiVanReading(chart, now.year);
  final overall = jsRound(dayR.score * 0.4 + monthR.score * 0.3 + yearR.score * 0.2 + (dvr?.score ?? 50) * 0.1);
  final dung = HANH_INFO[chart.gods.dung] as Map;
  return {
    'name': chart.name,
    'notes': chart.notes,
    'dayMaster': {'name': chart.dayMaster.name, 'hanh': chart.dayMaster.hanh},
    'strengthLevel': chart.strength.level,
    'dung': chart.gods.dung,
    'ky': chart.gods.ky,
    'overall': overall,
    'overallVerdict': verdictLabel(overall),
    'dungTip': {'colors': dung['colors'], 'direction': dung['direction'], 'habits': dung['habits']},
    'today': {
      'sub': '${now.day}/${now.month}/${now.year} — ngày ${CAN[p.day[0]]} ${CHI[p.day[1]]}',
      'period': periodView(dayR),
    },
    'week': week,
    'month': {
      'sub': 'Tháng tiết ${TIET_NAMES[p.monthIdx]} (tháng ${CHI[p.month[1]]}) — tính theo tiết khí, không theo tháng âm',
      'period': periodView(monthR),
    },
    'year': {'sub': 'Năm can chi tính từ Lập Xuân', 'period': periodView(yearR)},
    'daiVan': daiVan(chart),
    'daiVanCur': daiVanCur(chart, now.year),
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Dụng thần
Map<String, dynamic> _dungThan(ToolReq req) {
  final chart = _chartOf(req);
  final g = chart.gods;
  final group = groupNameOf(chart, g.dung);
  return {
    'notes': chart.notes,
    'strength': strength(chart),
    'gods': gods(chart, ['dụng', 'hỷ', 'kỵ']),
    'dmName': chart.dayMaster.name,
    'dmHanh': chart.dayMaster.hanh,
    'dung': g.dung,
    'dungGroup': group,
    'dungGroupInfo': GROUP_INFO[group],
    'dungApply': hanhApply(g.dung),
    'hyApply': hanhApply(g.hy),
    'ky': g.ky,
    'kyColors': (HANH_INFO[g.ky] as Map)['colors'],
    'dieuHauNote': g.dieuHauNote,
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Hỷ kỵ thần
const Map<String, String> _ROLE_TEXT = {
  'dụng': 'Hành then chốt giúp lá số cân bằng — nên chủ động bổ sung.',
  'hỷ': 'Hành hỗ trợ dụng thần — có lợi, dùng đi kèm dụng thần.',
  'nhàn': 'Hành trung tính — không ảnh hưởng nhiều, dùng tùy hoàn cảnh.',
  'cừu': 'Hành tiếp sức cho kỵ thần hoặc cùng phe gây mất cân bằng — dùng vừa phải.',
  'kỵ': 'Hành làm lá số lệch thêm — nên hạn chế, nhất là khi đưa ra quyết định lớn.',
};

Map<String, dynamic> _hyKyThan(ToolReq req) {
  final chart = _chartOf(req);
  const roles = ['dụng', 'hỷ', 'nhàn', 'cừu', 'kỵ'];
  final y0 = nowVN().year;
  return {
    'notes': chart.notes,
    'gods': gods(chart),
    'rows': [
      for (final r in roles)
        () {
          final v = roleView(chart, r);
          final i = HANH_INFO[v['hanh']] as Map;
          return {...v, 'desc': '${_ROLE_TEXT[r]} Màu: ${i['colors']}; hướng: ${i['direction']}.'};
        }(),
    ],
    'years': List.generate(10, (i) {
      final y = luuNien(chart, y0 + i);
      return {'year': y.year, 'name': y.name, 'label': ROLE_LABEL[y.stemRole], 'tone': ROLE_TONE[y.stemRole], 'stemGod': y.stemGod};
    }),
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Vượng suy
Map<String, dynamic> _vuongSuy(ToolReq req) {
  final chart = _chartOf(req);
  return {
    'notes': chart.notes,
    'strength': strength(chart),
    'elements': elements(chart),
    'dmName': chart.dayMaster.name,
    'truongSinh': [
      for (final p in chart.pillars)
        {
          'key': p.key,
          'label': 'Trụ ${PILLAR_LABEL[p.key]!.toLowerCase()} (${p.chiName})',
          'truongSinh': p.truongSinh,
          'info': TRUONG_SINH_INFO[p.truongSinh] ?? '',
        },
    ],
    'gods': gods(chart, ['dụng', 'hỷ', 'kỵ']),
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Ngũ hành bản mệnh
Map<String, dynamic> _banMenh(ToolReq req) {
  final chart = _chartOf(req);
  final ly = chart.lunar.year;
  final c = canOfYear(ly);
  final z = chiOfYear(ly);
  final na = napAm(c, z);
  final h = na.hanh;
  final sinhRa = parentOf(h);
  final khacMinh = controllerOf(h);
  final bzYear = chart.pillars[0];
  final diff = bzYear.can != c || bzYear.chi != z;
  final role = roleOf(chart.gods, h);
  final I = HANH_INFO[h] as Map;
  final S = HANH_INFO[sinhRa] as Map;
  final K = HANH_INFO[khacMinh] as Map;
  return {
    'notes': chart.notes,
    'menh': {'name': na.name, 'hanh': h},
    'yearLabel': 'Năm ${CAN[c]} ${CHI[z]} ($ly)',
    'info': NAP_AM_INFO[na.name] ?? '',
    'nature': I['nature'],
    'baziYear': diff ? {'canName': bzYear.canName, 'chiName': bzYear.chiName, 'napAm': bzYear.napAm.name} : null,
    'sinhRa': sinhRa,
    'sinhCho': SINH[h],
    'khac': KHAC[h],
    'khacMinh': khacMinh,
    'apply': {
      'colors': I['colors'],
      'colorsSinh': S['colors'],
      'colorsAvoid': K['colors'],
      'direction': I['direction'],
      'directionSinh': S['direction'],
      'numbers': '${I['numbers']}, ${S['numbers']}',
      'careers': I['careers'],
      'careersAvoid': K['careers'],
    },
    'dung': chart.gods.dung,
    'hy': chart.gods.hy,
    'role': {'label': ROLE_LABEL[role], 'tone': ROLE_TONE[role]},
    'conflict': role == 'kỵ' || role == 'cừu',
    'disclaimer': DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Thiên can địa chi
const Map<String, String> _PILLAR_MEANING = {
  'year': 'Trụ năm: gốc gác, ông bà, giai đoạn thơ ấu và môi trường xã hội rộng.',
  'month': 'Trụ tháng: cha mẹ, anh chị em, môi trường học tập – sự nghiệp thời trẻ; là lệnh tháng quyết định khí hậu của lá số.',
  'day': 'Trụ ngày: bản thân (can) và người bạn đời (chi); phản ánh đời sống riêng tư.',
  'hour': 'Trụ giờ: con cái, kế hoạch tương lai và giai đoạn về sau.',
};

Map<String, dynamic> _canChi(ToolReq req) {
  final chart = _chartOf(req);
  final table = pillarTable(chart);
  return {
    'notes': chart.notes,
    'table': table,
    'details': [
      for (final p in (table['pillars'] as List).cast<Map<String, dynamic>>())
        {
          ...p,
          'canImage': ((CAN_INFO[p['can'] as int] as Map)['image'] as String).toLowerCase(),
          'canText': (CAN_INFO[p['can'] as int] as Map)['text'],
          'tenGodInfo': p['canTenGod'] != null ? TEN_GOD_INFO[p['canTenGod']] : null,
          'chiInfo': CHI_INFO[p['chi'] as int],
          'meaning': _PILLAR_MEANING[p['key']],
        },
    ],
    'relations': relations(chart),
    'disclaimer': DISCLAIMER,
  };
}

final Map<String, ToolHandler> handlers = {
  'bat-tu': ToolHandler(
    _batTu,
    context: (Object? res, req) {
      final dynamic r = res;
      final dv = r['daiVan'];
      final van = r['van'];
      final hits = r['thanSat']['hits'] as List;
      return _lines([
        ..._chartContext(_chartOf(req)),
        'Đại vận: khởi vận ${dv['startYears']} tuổi ${dv['startMonths']} tháng, đi ${dv['forward'] == true ? 'thuận' : 'nghịch'}: ${(dv['pillars'] as List).map((p) => '${p['name']} (${p['fromYear']}–${p['toYear']}, ${p['tenGod']})').join('; ')}.',
        van['cur'] != null ? 'Đại vận đang đi (năm ${van['year']}): ${van['cur']['name']} — can vận ${van['cur']['tenGod']}.' : '',
        _periodContext('Lưu niên ${van['year']}', van['luuNien']['period']),
        hits.isNotEmpty ? 'Thần sát: ${hits.map((s) => '${s['name']} (${s['where']})').join('; ')}.' : '',
      ]);
    },
  ),
  'bat-tu.van': ToolHandler(
    (req) {
      final y = qInt(req.q, 'y', _MIN_YEAR, _MAX_YEAR);
      if (y == null) throw ToolInputError('Năm xem không hợp lệ.');
      return vanOfYear(_chartOf(req), y);
    },
    context: (Object? res, req) {
      final dynamic r = res;
      return _lines([
        r['cur'] != null ? 'Đại vận đang đi (năm ${r['year']}): ${r['cur']['name']} — can vận ${r['cur']['tenGod']}.' : '',
        _periodContext('Lưu niên ${r['year']}', r['luuNien']['period']),
      ]);
    },
  ),
  'van-khi': ToolHandler(
    _vanKhi,
    context: (Object? res, req) {
      final dynamic r = res;
      return _lines([
        ..._chartContext(_chartOf(req)),
        'Chỉ số vận khí tổng hợp hôm nay: ${r['overall']}/100 (${r['overallVerdict']}).',
        _periodContext('Hôm nay (${r['today']['sub']})', r['today']['period']),
        _periodContext('Tháng này', r['month']['period']),
        _periodContext('Năm nay', r['year']['period']),
        '7 ngày tới: ${(r['week'] as List).map((d) => '${d['weekday']} ${d['date']} ${d['canName']} ${d['chiName']} ${d['score']}').join('; ')}.',
        r['daiVanCur'] != null ? 'Đại vận đang đi: ${r['daiVanCur']['name']} (${r['daiVanCur']['tenGod']}).' : '',
        'Gợi ý bổ trợ: màu ${r['dungTip']['colors']}; hướng ${r['dungTip']['direction']}; ${r['dungTip']['habits']}.',
      ]);
    },
  ),
  'dung-than': ToolHandler(
    _dungThan,
    context: (Object? res, req) {
      final dynamic r = res;
      return [
        ..._chartContext(_chartOf(req)),
        'Dụng thần ${r['dung']} thuộc nhóm ${r['dungGroup']} — ${r['dungGroupInfo']}',
        'Ứng dụng dụng thần: màu ${r['dungApply']['colors']}; hướng ${r['dungApply']['direction']}; số ${r['dungApply']['numbers']}; nghề ${r['dungApply']['careers']}.',
        'Bổ trợ hỷ thần ${r['hyApply']['h']}: màu ${r['hyApply']['colors']}; hướng ${r['hyApply']['direction']}.',
        'Kỵ thần ${r['ky']}: hạn chế màu ${r['kyColors']}.',
      ].join('\n');
    },
  ),
  'hy-ky-than': ToolHandler(
    _hyKyThan,
    context: (Object? res, req) {
      final dynamic r = res;
      return [
        ..._chartContext(_chartOf(req)),
        ...(r['rows'] as List).map((x) => '- ${x['label']}: ${x['hanh']} (${x['group']}). ${x['desc']}'),
        '10 năm tới (vai trò can năm): ${(r['years'] as List).map((y) => '${y['year']} ${y['name']} ${(y['label'] as String).toLowerCase()}').join('; ')}.',
      ].join('\n');
    },
  ),
  'vuong-suy-ngu-hanh': ToolHandler(
    _vuongSuy,
    context: (Object? res, req) {
      final dynamic r = res;
      final s = r['strength'];
      final roots = s['roots'] as List;
      final missing = r['elements']['missing'] as List;
      return [
        ..._chartContext(_chartOf(req)),
        'Đắc lệnh: ${s['dacLenh'] == true ? 'có' : 'không'} (mùa: ${s['seasonState']}); đắc địa: ${s['dacDia'] == true ? 'có' : 'không'}${roots.isNotEmpty ? ' (gốc ở ${roots.join(', ')})' : ''}; đắc thế: ${s['dacThe'] == true ? 'có' : 'không'}.',
        'Hành nổi trội: ${r['elements']['top']}${missing.isNotEmpty ? '; hành vắng: ${missing.join(', ')}' : ''}.',
        'Trường sinh: ${(r['truongSinh'] as List).map((t) => '${t['label']} ${t['truongSinh']}').join('; ')}.',
      ].join('\n');
    },
  ),
  'ngu-hanh-ban-menh': ToolHandler(
    _banMenh,
    context: (Object? res, req) {
      final dynamic r = res;
      final m = r['menh'];
      final a = r['apply'];
      final b = r['baziYear'];
      return _lines([
        'Mệnh nạp âm ${m['name']} (hành ${m['hanh']}), ${r['yearLabel']}. ${r['info']}',
        'Tính chất hành ${m['hanh']}: ${r['nature']}.',
        b != null ? 'Sinh trước Lập Xuân: trụ năm bát tự là ${b['canName']} ${b['chiName']} (${b['napAm']}).' : '',
        '${r['sinhRa']} sinh ${m['hanh']}; ${m['hanh']} sinh ${r['sinhCho']}; ${m['hanh']} khắc ${r['khac']}; ${r['khacMinh']} khắc ${m['hanh']}.',
        'Màu hợp: ${a['colors']}; ${a['colorsSinh']}. Màu nên hạn chế: ${a['colorsAvoid']}. Hướng: ${a['direction']}. Số: ${a['numbers']}. Nghề hợp: ${a['careers']}.',
        'Đối chiếu bát tự: dụng thần ${r['dung']}, hỷ thần ${r['hy']}; hành bản mệnh là ${(r['role']['label'] as String).toLowerCase()}.',
      ]);
    },
  ),
  'thien-can-dia-chi': ToolHandler(
    _canChi,
    context: (Object? res, req) {
      final dynamic r = res;
      return [
        ..._chartContext(_chartOf(req)),
        ...(r['details'] as List).map((p) =>
            '- Trụ ${(p['label'] as String).toLowerCase()} ${p['canName']} ${p['chiName']} (${p['napAm']['name']}): can ${p['canTenGod'] ?? 'nhật chủ'}; tàng can ${(p['hidden'] as List).map((h) => '${h['name']} (${h['tenGod']})').join(', ')}.'),
      ].join('\n');
    },
  ),
};
