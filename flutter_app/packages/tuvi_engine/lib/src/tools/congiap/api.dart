// Port của backend/src/tools/congiap/api.ts: tử vi theo con giáp (ngày / tuần / tháng / năm).
import '../../engine/birth.dart';
import '../../engine/chart.dart' show currentLunarYear;
import '../../engine/constants.dart';
import '../../engine/lunar.dart';
import '../../js.dart';
import '../types.dart';
import '../vanhan/engine.dart' show SAO_INFO, batHan, saoChieuMenh, tamTai, thaiTue, tuoiMu;
import 'engine.dart';

const _thu = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
String _isoOf(int jd) {
  final d = jdToDate(jd);
  return '${d[2]}-${pad2(d[1])}-${pad2(d[0])}';
}

String _dmy(int jd) {
  final d = jdToDate(jd);
  return '${pad2(d[0])}/${pad2(d[1])}/${d[2]}';
}

int _todayJd() {
  final n = Clock.nowVN();
  return jdFromDate(n.day, n.month, n.year);
}

final _isoRe = RegExp(r'^(\d{4})-(\d{1,2})-(\d{1,2})$');

int _parseJd(String? s) {
  final m = s == null ? null : _isoRe.firstMatch(s);
  if (m != null) {
    final y = int.parse(m.group(1)!), mo = int.parse(m.group(2)!), d = int.parse(m.group(3)!);
    // new Date(y, mo - 1, d).getMonth() === mo - 1 (y luôn có 4 chữ số nên không rơi vào 1900–1999).
    final dt = DateTime.utc(y, mo, d);
    if (dt.month == mo && mo >= 1 && mo <= 12 && y > 1800 && y < 2200) return jdFromDate(d, mo, y);
  }
  return _todayJd();
}

int _dow(int jd) => (jd + 1) % 7; // 0 = Chủ nhật
String _cap(String s) => s[0].toUpperCase() + s.substring(1);

LunarDate _lunarOf(int jd) {
  final d = jdToDate(jd);
  return solarToLunar(d[0], d[1], d[2]);
}

/// Nút điều hướng: prev/next là các tham số cần đổi trên URL (null = xóa).
Map<String, dynamic> _buildNav(String ky, int jd, int viewYear) {
  if (ky == 'nam') {
    return {
      'kind': 'year', 'title': 'Năm ${canChiOfYear(viewYear)}', 'sub': 'Âm lịch $viewYear',
      'prev': {'y': '${viewYear - 1}'}, 'next': {'y': '${viewYear + 1}'}, 'prevLabel': 'Năm trước', 'nextLabel': 'Năm sau',
      'iso': _isoOf(jd), 'isToday': true,
    };
  }
  final l = _lunarOf(jd);
  if (ky == 'thang') {
    final first = jd - l.day + 1;
    final len0 = lunarMonthLength(l.month, l.year, l.leap);
    final len = len0 != 0 ? len0 : 30;
    return {
      'kind': 'month',
      'title': 'Tháng ${l.month}${l.leap ? ' nhuận' : ''} âm lịch · ${pillarName(monthPillar(l.month, l.year))}',
      'sub': 'Năm ${canChiOfYear(l.year)} · ${_dmy(first)} – ${_dmy(first + len - 1)}',
      'prev': {'d': _isoOf(first - 1)}, 'next': {'d': _isoOf(first + len)}, 'prevLabel': 'Tháng trước', 'nextLabel': 'Tháng sau',
      'iso': _isoOf(jd), 'isToday': true,
    };
  }
  final step = ky == 'tuan' ? 7 : 1;
  final mon = jd - ((_dow(jd) + 6) % 7);
  return {
    'kind': 'day',
    'title': '',
    'sub': ky == 'tuan'
        ? 'Tuần từ thứ Hai ${_dmy(mon)} đến Chủ nhật ${_dmy(mon + 6)}'
        : '${_thu[_dow(jd)]}, ngày ${l.day}/${l.month}${l.leap ? ' nhuận' : ''} âm lịch · ngày ${pillarName(dayPillar(jd))}, tháng ${pillarName(monthPillar(l.month, l.year))}, năm ${canChiOfYear(l.year)}',
    'prev': {'d': _isoOf(jd - step)}, 'next': {'d': _isoOf(jd + step)},
    'prevLabel': ky == 'tuan' ? 'Tuần trước' : 'Ngày trước', 'nextLabel': ky == 'tuan' ? 'Tuần sau' : 'Ngày sau',
    'iso': _isoOf(jd), 'isToday': jd == _todayJd(),
  };
}

Map<String, dynamic> _yearExtra(int cg, int year) {
  final tt = thaiTue(cg, chiOfYear(year));
  final tam = tamTai(cg, year);
  final births = exampleYears(cg, 1948, 2020).where((y) => y < year);
  final pills = <Map<String, dynamic>>[
    ...(tt.kinds.isNotEmpty
        ? tt.kinds.map((k) => {'label': '${_cap(k)} Thái Tuế', 'tone': 'bad'})
        : [
            {'label': 'Không phạm Thái Tuế', 'tone': 'good'},
          ]),
    tam.pos != null
        ? {'label': 'Tam Tai — ${tam.posLabel}', 'tone': 'bad'}
        : {'label': 'Không phạm Tam Tai', 'tone': 'good'},
  ];
  final tamText = 'Tam Tai của tuổi ${CHI[cg]} rơi vào các năm ${tam.chis.map((c) => CHI[c]).join(', ')}. ' +
      (tam.pos != null
          ? 'Năm $year là ${tam.posLabel} của đợt ${tam.currentStart}–${(tam.currentStart ?? year) + 2}; nên làm việc chắc chắn, tránh khởi sự lớn khi chưa chuẩn bị kỹ.'
          : 'Đợt Tam Tai tới bắt đầu từ năm ${tam.nextStart} (${canChiOfYear(tam.nextStart)}).');
  Map<String, dynamic> star(int a, String g) {
    final s = saoChieuMenh(a, g);
    return {'name': s['name'], 'level': s['level'], 'han': batHan(a, g)?['name'] ?? '—'};
  }

  final sao = SAO_INFO.values;
  return {
    'year': year,
    'pills': pills,
    'thaiTueText': tt.text,
    'tamTaiText': tamText,
    'rows': [
      for (final y in births)
        () {
          final a = tuoiMu(y, year);
          return {'year': y, 'canChi': canChiOfYear(y), 'age': a, 'nam': star(a, 'nam'), 'nu': star(a, 'nu')};
        }(),
    ],
    'saoGood': sao.where((s) => s['level'] == 'tot').map((s) => s['name']).join(', '),
    'saoBad': sao.where((s) => s['level'] == 'xau').map((s) => s['name']).join(', '),
  };
}

Map<String, dynamic> _buildResult(String ky, int cg, int jd, int viewYear) {
  List<Pillar> pillars;
  String key;
  String head;
  List<int>? days;
  if (ky == 'ngay') {
    pillars = [dayPillar(jd)];
    key = _isoOf(jd);
    head = 'Ngày ${pillarName(dayPillar(jd))} (${_dmy(jd)})';
  } else if (ky == 'tuan') {
    final mon = jd - ((_dow(jd) + 6) % 7);
    days = [for (var i = 0; i < 7; i++) mon + i];
    pillars = days.map(dayPillar).toList();
    key = _isoOf(mon);
    head = 'Tuần ${_dmy(mon)} – ${_dmy(mon + 6)}';
  } else if (ky == 'thang') {
    final l = _lunarOf(jd);
    final p = monthPillar(l.month, l.year);
    pillars = [p];
    key = '${l.year}-${l.month}${l.leap ? 'n' : ''}';
    head = 'Tháng ${pillarName(p)} (tháng ${l.month}${l.leap ? ' nhuận' : ''} năm ${canChiOfYear(l.year)})';
  } else {
    pillars = [yearPillar(viewYear)];
    key = '$viewYear';
    head = 'Năm ${canChiOfYear(viewYear)} $viewYear';
  }
  final r = evaluate(cg, ky, pillars, key);
  final hoursChi = ky == 'ngay' ? gioHoangDao(dayPillar(jd).chi) : null;
  final hop = hoursChi != null ? hopTuoiHours(cg, hoursChi) : <int>[];
  return {
    'cg': cg,
    'emoji': ZODIAC_EMOJI[cg],
    'title': 'Tuổi ${CHI[cg]} (${CON_GIAP[cg]})',
    'head': head,
    'hanh': CHI_HANH[cg],
    'score': r.score,
    'scoreLabel': '${r.score}/100 · ${LEVEL_TEXT[r.level]}',
    'relations': [for (final x in r.relations) x.toJson()],
    'elemNote': r.elemNote,
    'aspects': [
      for (final a in r.aspects) {'key': a.key, 'name': a.name, 'score': a.score, 'text': a.text, 'level': levelOf(a.score)},
    ],
    'colors': r.colors.join(', '),
    'avoidColors': r.avoidColors.join(', '),
    'numbers': r.numbers.join(', '),
    'direction': r.direction,
    'hours': hoursChi?.map((h) => {'chi': h, 'name': CHI[h], 'range': GIO_RANGES[h], 'hop': hop.contains(h)}).toList(),
    'nen': r.nen,
    'tranh': r.tranh,
    'week': days?.map((d) {
      final s = dayScore(cg, d);
      final dd = jdToDate(d);
      return {
        'jd': d, 'thu': _thu[_dow(d)], 'dm': '${dd[0]}/${dd[1]}', 'score': s, 'level': levelOf(s),
        'title': '${pillarName(dayPillar(d))}: $s/100',
      };
    }).toList(),
    'year': ky == 'nam' ? _yearExtra(cg, viewYear) : null,
  };
}

/// Năm sinh người dùng nhập (tham số ns): giải thích Tết Nguyên Đán và tuổi của năm trước.
Map<String, dynamic>? _birthHint(int? by) {
  if (by == null) return null;
  final tet = lunarToSolar(1, 1, by, false);
  if (tet == null) return null;
  final prev = chiOfYear(by - 1);
  return {
    'year': by,
    'canChi': canChiOfYear(by),
    'conGiap': CON_GIAP[chiOfYear(by)],
    'tet': '${pad2(tet[0])}/${pad2(tet[1])}/${tet[2]}',
    'prev': {'cg': prev, 'label': '${CON_GIAP[prev]} (${canChiOfYear(by - 1)})'},
  };
}

final _digitsRe = RegExp(r'^\d+$');

Map<String, dynamic> _run(String ky, ToolReq req) {
  final q = req.q;
  final jd = _parseJd(q.get('d'));
  final yParam = jsNumber(q.get('y'));
  // TS: yParam > 1800 && yParam < 2200 ? yParam : currentLunarYear(). Năm có phần thập phân (vd. y=2026.5) TS cho ra
  // chữ "undefined" trong can chi; bản Dart coi là không hợp lệ và dùng năm âm hiện tại.
  final viewYear = yParam > 1800 && yParam < 2200 && yParam == yParam.truncateToDouble() ? yParam.toInt() : currentLunarYear();
  final by = qInt(q, 'ns', 1900, 2100);
  final cgRaw = q.get('cg');
  final cg = cgRaw != null && _digitsRe.hasMatch(cgRaw) && jsNumber(cgRaw) < 12
      ? jsNumber(cgRaw).toInt()
      : (by != null ? chiOfYear(by) : null);
  return {
    'ky': ky,
    'zodiac': [
      for (final (i, name) in CON_GIAP.indexed)
        {
          'cg': i, 'emoji': ZODIAC_EMOJI[i], 'label': '${CHI[i]} · $name',
          'years': () {
            final ys = exampleYears(i, 1972, 2008);
            return ys.sublist(ys.length > 3 ? ys.length - 3 : 0).join(', ');
          }(),
        },
    ],
    'cg': cg,
    'birth': _birthHint(by),
    'nav': _buildNav(ky, jd, viewYear),
    'result': cg == null ? null : _buildResult(ky, cg, jd, viewYear),
  };
}

String _context(Object? res, ToolReq _) {
  final x = (res as Map)['result'] as Map?;
  if (x == null) return 'Người dùng chưa chọn con giáp.';
  final rel = x['relations'] as List, hours = x['hours'] as List?, week = x['week'] as List?, yr = x['year'] as Map?;
  final lines = [
    '${x['title']} · ${x['head']} · hành tuổi ${x['hanh']}.',
    'Điểm chung: ${x['scoreLabel']}.',
    rel.isNotEmpty ? 'Quan hệ: ${rel.map((a) => a['label']).join(', ')}.' : '',
    x['elemNote'] as String,
    ...(x['aspects'] as List).map((a) => '- ${a['name']} ${a['score']}/100: ${a['text']}'),
    'Màu hợp: ${x['colors']}; màu hạn chế: ${x['avoidColors']}; con số: ${x['numbers']}; hướng tốt: ${x['direction']}.',
    hours != null
        ? 'Giờ hoàng đạo: ${hours.map((h) => '${h['name']} (${h['range']})${h['hop'] == true ? ' hợp tuổi' : ''}').join(', ')}.'
        : '',
    'Nên: ${(x['nen'] as List).join(', ')}. Tránh: ${(x['tranh'] as List).join(', ')}.',
    week != null ? 'Điểm từng ngày: ${week.map((d) => '${d['thu']} ${d['dm']}: ${d['score']}').join(', ')}.' : '',
    yr != null
        ? 'Thái Tuế & Tam Tai năm ${yr['year']}: ${(yr['pills'] as List).map((p) => p['label']).join(', ')}. ${yr['thaiTueText']} ${yr['tamTaiText']}'
        : '',
  ];
  return lines.where((l) => l.isNotEmpty).join('\n');
}

ToolHandler _make(String ky) => ToolHandler((req) => _run(ky, req), context: _context);

final Map<String, ToolHandler> handlers = {
  'tu-vi-hang-ngay': _make('ngay'),
  'tu-vi-tuan': _make('tuan'),
  'tu-vi-thang': _make('thang'),
  'tu-vi-nam': _make('nam'),
};
