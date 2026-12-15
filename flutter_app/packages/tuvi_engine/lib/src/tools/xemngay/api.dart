// Port của backend/src/tools/xemngay/api.ts.
// API Xem ngày tốt xấu (theo việc) và Lịch vận trình cá nhân. Mọi phép tính lịch ở đây.
import '../../engine/birth.dart' show ResolvedBirth, resolveBirth;
import '../../engine/constants.dart';
import '../../js.dart';
import '../../lib/profile.dart' show profileToBirthInput;
import '../bazi/view.dart' show nowVN;
import '../congiap/engine.dart' show ZODIAC_EMOJI;
import '../thansohoc/data.dart' show cycleInfo;
import '../types.dart';
import 'engine.dart';
import 'saptoi.dart';

// Tone: 'good' | 'mid' | 'bad' | ''.

final _monthRe = RegExp(r'^(\d{4})-(\d{1,2})$');

(int, int) _parseMonth(String? s) {
  final now = Clock.nowVN();
  final m = s != null ? _monthRe.firstMatch(s) : null;
  if (m != null) {
    final y = int.parse(m[1]!), mo = int.parse(m[2]!);
    if (y >= 1800 && y < 2200 && mo >= 1 && mo <= 12) return (y, mo);
  }
  if (s != null && s.isNotEmpty) throw ToolInputError('Tháng không hợp lệ.');
  return (now.year, now.month);
}

/// MonthView: {y, m, title, prev, next (dạng Y-M), lead (ô trống đầu lưới, thứ hai đầu tuần), isThisMonth, today}.
Map<String, dynamic> _monthView(int y, int m, List<DayInfo> days) {
  final now = Clock.nowVN();
  final isThisMonth = y == now.year && m == now.month;
  String shift(int delta) {
    final dt = DateTime.utc(y, m + delta, 1);
    return '${dt.year}-${dt.month}';
  }

  return {
    'y': y,
    'm': m,
    'title': 'Tháng $m/$y',
    'prev': shift(-1),
    'next': shift(1),
    'lead': (days[0].weekday + 6) % 7,
    'isThisMonth': isThisMonth,
    'today': isThisMonth ? now.day : null,
  };
}

Map<String, dynamic> _cellBase(DayInfo x) => {
      'd': x.d,
      'lunar': x.lunar.day == 1 ? '${x.lunar.day}/${x.lunar.month}' : '${x.lunar.day}',
      'aria': 'Ngày ${x.d}/${x.m}, âm lịch ${x.lunar.day}/${x.lunar.month}',
    };

/// Chi tiết một ngày (bottom sheet): {sub, score, scoreLabel, pills, xungNote, rows, hours, nen, kieng, pros, cons, flagTexts}.
Map<String, dynamic> dayDetail(DayInfo info, String purpose, int? tuoiChi) {
  final sc = scoreDay(info, purpose);
  final lv = levelOf(sc.score);
  final xung = isXung(info, tuoiChi);
  final pills = <Map<String, dynamic>>[
    {'label': '${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} · ${info.than.name}', 'tone': info.than.good ? 'good' : 'bad'},
    {'label': 'Trực ${info.truc.name}', 'tone': ''},
    {'label': 'Sao ${info.sao.name}', 'tone': info.sao.good ? 'good' : 'bad'},
    for (final f in info.flags) {'label': f, 'tone': 'bad'},
  ];
  if (xung) pills.add({'label': 'Xung tuổi ${CHI[tuoiChi!]}', 'tone': 'bad'});
  return {
    'sub':
        '${WEEKDAY[info.weekday]} · Âm lịch ${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} năm ${info.canChi.year}',
    'score': sc.score,
    'scoreLabel': '${LEVEL_LABEL[lv]} cho ${purposeLabel(purpose).toLowerCase()} · ${sc.score}/100',
    'pills': pills,
    'xungNote': xung
        ? 'Ngày ${info.canChi.day} xung với tuổi ${CHI[tuoiChi!]} (${CON_GIAP[tuoiChi]}) — nên tránh việc quan trọng.'
        : null,
    'rows': [
      {'th': 'Ngày', 'td': '${info.canChi.day} (${info.napAm})'},
      {'th': 'Tháng', 'td': info.canChi.month},
      {'th': 'Tiết khí', 'td': '${info.tietKhi.name}${info.tietKhi.starts ? ' (bắt đầu hôm nay)' : ''}'},
      {'th': 'Nhị thập bát tú', 'td': '${info.sao.full} — ${info.sao.good ? 'cát tú' : 'hung tú'}'},
      {'th': 'Tuổi xung', 'td': '${CHI[info.xungChi]} (${CON_GIAP[info.xungChi]})'},
      {'th': 'Hướng', 'td': 'Hỷ thần ${info.hyThan} · Tài thần ${info.taiThan}'},
    ],
    'hours': [
      for (final c in info.gioHoangDao) {'name': CHI[c], 'range': GIO_RANGES[c]},
    ],
    'nen': info.nen,
    'kieng': info.kieng,
    'pros': sc.pros,
    'cons': sc.cons,
    'flagTexts': info.flags.map(flagText).toList(),
  };
}

String _dayTitle(DayInfo x) => '${WEEKDAY[x.weekday]}, ${x.d}/${x.m}/${x.y}';

int? _profileChi(ToolReq req) {
  if (req.profile == null) return null;
  try {
    return resolveBirth(profileToBirthInput(req.profile!)).yearChi;
  } catch (_) {
    return null;
  }
}

// ---------------- Xem ngày theo việc ----------------
Map<String, dynamic> _xemNgay(String preset, ToolReq req) {
  final q = req.q;
  final (y, m) = _parseMonth(q.get('m'));
  final v = q.get('v');
  final purpose = PURPOSES.any((p) => p['id'] == v) ? v! : preset;
  final t = q.has('t') ? (qInt(q, 't', -1, 11) ?? -1) : (_profileChi(req) ?? -1);
  final tuoiChi = t >= 0 ? t : null;
  final ng = qInt(q, 'ng', 1, 31);

  final days = monthDays(y, m);
  final view = _monthView(y, m, days);
  final isThisMonth = view['isThisMonth'] as bool;
  final best = bestDays(days, purpose, tuoiChi, isThisMonth ? view['today'] as int : 1);
  final sel = ng != null ? days.where((d) => d.d == ng).firstOrNull : null;
  final pl = purposeLabel(purpose);

  return {
    'purposes': PURPOSES,
    'purpose': purpose,
    'purposeLabel': pl,
    'tuoiChi': tuoiChi,
    'tuoiOptions': [
      for (final (i, c) in CHI.indexed) {'value': i, 'label': '${ZODIAC_EMOJI[i]} $c (${CON_GIAP[i]})'},
    ],
    'month': view,
    'cells': [
      for (final x in days)
        {
          ..._cellBase(x),
          'cls': isXung(x, tuoiChi) ? 'xung' : levelOf(scoreDay(x, purpose).score),
          'dot': x.than.good,
          'num': null,
        },
    ],
    'bestTitle': 'Ngày đẹp nhất cho ${pl.toLowerCase()} ${isThisMonth ? 'còn lại trong tháng' : 'tháng $m'}',
    'best': [
      for (final b in best)
        {
          'd': b.info.d,
          'dm': '${b.info.d}/${b.info.m}',
          'weekday': WEEKDAY[b.info.weekday],
          'line1': 'Âm ${b.info.lunar.day}/${b.info.lunar.month} · ${b.info.canChi.day} · trực ${b.info.truc.name}',
          'line2': b.pros.take(2).join(' · '),
          'score': b.score,
        },
    ],
    'selected': sel != null
        ? {
            'd': sel.d,
            'title': _dayTitle(sel),
            'iso': '$y-${pad2(m)}-${pad2(sel.d)}',
            'detail': dayDetail(sel, purpose, tuoiChi),
            'summary': daySummary(sel, purpose),
          }
        : null,

    /// Tóm tắt các ngày đẹp cho AI.
    'bestSummary': [for (final b in best) daySummary(b.info, purpose)],
  };
}

String _xemNgayContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final month = r['month'] as Map;
  final tuoiChi = r['tuoiChi'] as int?;
  final bestSummary = (r['bestSummary'] as List).cast<String>();
  final selected = r['selected'] as Map?;
  return [
    'Việc cần chọn ngày: ${r['purposeLabel']}. Tháng ${month['m']}/${month['y']}.',
    tuoiChi != null ? 'Tuổi người xem: ${CHI[tuoiChi]} (${CON_GIAP[tuoiChi]}); đã loại các ngày xung tuổi.' : 'Chưa chọn tuổi.',
    bestSummary.isNotEmpty
        ? 'Các ngày đẹp nhất:\n${bestSummary.join('\n---\n')}'
        : 'Không có ngày nào đạt mức tốt trong phần còn lại của tháng.',
    selected != null ? 'Ngày người dùng đang xem:\n${selected['summary']}' : '',
  ].where((l) => l.isNotEmpty).join('\n\n');
}

ToolHandler _xn(String p) => ToolHandler((req) => _xemNgay(p, req), context: _xemNgayContext);

// ---------------- Lịch vận trình ----------------
({ResolvedBirth b, int y, int m, List<DayInfo> days, List<PersonalDay> list}) _personal(ToolReq req) {
  final input = needInput(req);
  ResolvedBirth b;
  try {
    b = resolveBirth(input);
  } on JsError catch (e) {
    throw ToolInputError(e.message);
  }
  final (y, m) = _parseMonth(req.q.get('th'));
  final days = monthDays(y, m);
  final list = personalDays(days, b.yearChi, b.solar.day, b.solar.month);
  return (b: b, y: y, m: m, days: days, list: list);
}

Map<String, dynamic> _lichVanTrinh(ToolReq req) {
  final p = _personal(req);
  final b = p.b, y = p.y, m = p.m, list = p.list;
  final good = stableSort(list.where((x) => x.score >= 68 && x.relTone != 'bad'), (a, c) => c.score - a.score).take(6);
  final bad = list.where((x) => x.relTone == 'bad' || x.score < 40);
  return {
    'title': 'Lịch vận trình tháng $m/$y',
    'tuoi': 'Tuổi ${b.canChi.year} (${CON_GIAP[b.yearChi]})',
    'month': _monthView(y, m, p.days),
    'cells': [
      for (final x in list)
        {
          ..._cellBase(x.info),
          'cls': x.rel == 'Xung tuổi' ? 'xung' : levelOf(x.score),
          'dot': false,
          'num': x.number,
        },
    ],
    'good': [
      for (final x in good)
        {
          'd': x.info.d,
          'dm': '${x.info.d}/${x.info.m}',
          'weekday': WEEKDAY[x.info.weekday],
          'line1': '${x.info.canChi.day} · ${x.rel} · ngày số ${x.number}',
          'line2': cycleInfo(x.number)?['title'] ?? '',
          'score': x.score,
        },
    ],
    'bad': [
      for (final x in bad)
        {'d': x.info.d, 'label': '${x.info.d}/${x.info.m} · ${x.rel == 'Bình hòa' ? 'ngày xấu' : x.rel}', 'score': x.score},
    ],
  };
}

String _lichVanTrinhContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final good = r['good'] as List, bad = r['bad'] as List;
  return [
    '${r['title']}. ${r['tuoi']}.',
    good.isNotEmpty
        ? 'Ngày hợp với tuổi:\n${good.map((x) => '- ${x['weekday']} ${x['dm']}: ${x['line1']}${(x['line2'] as String).isNotEmpty ? ' (${x['line2']})' : ''}, điểm ${x['score']}/100').join('\n')}'
        : 'Tháng này không có ngày nổi bật.',
    bad.isNotEmpty ? 'Ngày nên thận trọng: ${bad.map((x) => '${x['label']} (điểm ${x['score']})').join(', ')}.' : '',
  ].where((l) => l.isNotEmpty).join('\n\n');
}

Map<String, dynamic> _lichNgay(ToolReq req) {
  final pp = _personal(req);
  final b = pp.b;
  final ng = qInt(req.q, 'ng', 1, 31);
  final p = ng != null ? pp.list.where((x) => x.info.d == ng).firstOrNull : null;
  if (p == null) throw ToolInputError('Ngày không hợp lệ.');
  final cyc = cycleInfo(p.number);
  return {
    'd': p.info.d,
    'title': _dayTitle(p.info),
    'pills': [
      {'label': '${p.rel} với tuổi ${CHI[b.yearChi]}', 'tone': p.relTone},
      {'label': 'Ngày cá nhân ${p.number}', 'tone': ''},
      {'label': 'Điểm ${p.score}/100', 'tone': levelOf(p.score)},
    ],
    'cycle': cyc != null ? {'number': p.number, 'title': cyc['title'], 'theme': cyc['theme']} : null,
    'detail': dayDetail(p.info, 'moi-viec', b.yearChi),
  };
}

String _lichNgayContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final cycle = r['cycle'] as Map?;
  final detail = r['detail'] as Map;
  return [
    r['title'] as String,
    (r['pills'] as List).map((p) => p['label']).join(' · '),
    cycle != null ? 'Ngày số ${cycle['number']} — ${cycle['title']}: ${cycle['theme']}' : '',
    detail['sub'] as String,
    (detail['rows'] as List).map((x) => '${x['th']}: ${x['td']}').join('; '),
    'Nên: ${(detail['nen'] as List).join(', ')}. Kiêng: ${(detail['kieng'] as List).join(', ')}.',
  ].where((l) => l.isNotEmpty).join('\n');
}

// ---------------- Vận 7 ngày (trang chủ) ----------------
const _wdShort = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const _goodAt = 68;
const _carefulAt = 48;

/// Viết thường chữ đầu để nối thành câu ("cưới hỏi, đi xa"). toLocaleLowerCase('vi') của một ký tự tiếng Việt
/// trùng toLowerCase().
String _lowerFirst(String t) => t.isEmpty ? t : t[0].toLowerCase() + t.substring(1);

/// "Ngọ 11–13h" cho một canh giờ.
String _gioNgan(int c) => '${CHI[c]} ${(2 * c + 23) % 24}–${(2 * c + 1) % 24}h';

String _verdict(int score, String? rel) {
  if (rel == 'Xung tuổi') return 'Ngày xung tuổi — giữ nhịp chậm, hoãn quyết định lớn và đi xa.';
  if (score >= 80) return 'Ngày rất thuận — thời điểm tốt để khởi sự việc quan trọng.';
  if (score >= _goodAt) return 'Ngày thuận lợi, có thể chủ động xúc tiến việc đang ấp ủ.';
  if (score >= _carefulAt) return 'Ngày bình ổn, hợp với việc thường nhật và chuẩn bị.';
  return 'Ngày kém thuận — làm chắc từng việc nhỏ, chưa nên mở việc lớn.';
}

final _isoRe = RegExp(r'^(\d{4})-(\d{1,2})-(\d{1,2})$');

({int d, int m, int y}) _startDate(ToolReq req) {
  final tu = req.q.get('tu');
  if (tu != null && tu.isNotEmpty) {
    final mt = _isoRe.firstMatch(tu);
    if (mt == null) throw ToolInputError('Ngày bắt đầu không hợp lệ.');
    final y = int.parse(mt[1]!), m = int.parse(mt[2]!), d = int.parse(mt[3]!);
    // TS: chỉ kiểm tra ngày (không kiểm tra tháng tràn) — giữ nguyên.
    final dt = DateTime.utc(y, m, d);
    if (dt.day != d || y < 1800 || y > 2199) throw ToolInputError('Ngày bắt đầu không hợp lệ.');
    return (d: d, m: m, y: y);
  }
  final n = nowVN();
  return (d: n.day, m: n.month, y: n.year);
}

Map<String, dynamic> _van7Ngay(ToolReq req) {
  final start = _startDate(req);
  final base = DateTime.utc(start.y, start.m, start.d).millisecondsSinceEpoch;
  final infos = [
    for (var i = 0; i < 7; i++)
      () {
        final dt = DateTime.fromMillisecondsSinceEpoch(base + i * 86400000, isUtc: true);
        return dayInfo(dt.day, dt.month, dt.year);
      }(),
  ];
  // Ngày sinh: ưu tiên query của trang, sau đó hồ sơ đang chọn.
  ResolvedBirth? birth;
  try {
    final input = req.input ?? (req.profile != null ? profileToBirthInput(req.profile!) : null);
    if (input != null) birth = resolveBirth(input);
  } catch (_) {
    birth = null;
  }
  final List<({DayInfo info, int score, String? rel, String relTone})> scored = birth != null
      ? [
          for (final p in personalDays(infos, birth.yearChi, birth.solar.day, birth.solar.month))
            (info: p.info, score: p.score, rel: p.rel, relTone: p.relTone),
        ]
      : [for (final info in infos) (info: info, score: scoreDay(info, 'moi-viec').score, rel: null, relTone: '')];

  var best = 0;
  for (var i = 0; i < scored.length; i++) {
    if (scored[i].score > scored[best].score) best = i;
  }
  final days = [
    for (final (i, s) in scored.indexed)
      () {
        final info = s.info;
        return <String, dynamic>{
          'iso': '${info.y}-${pad2(info.m)}-${pad2(info.d)}',
          'd': info.d,
          'dm': '${info.d}/${info.m}',
          'short': i == 0 ? 'Nay' : _wdShort[info.weekday],
          'title': i == 0 ? 'Hôm nay, ${info.d}/${info.m}' : '${WEEKDAY[info.weekday]} ${info.d}/${info.m}',
          'lunar': '${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm · ${info.canChi.day}',
          'score': s.score,
          'level': levelOf(s.score),
          'verdict': _verdict(s.score, s.rel),
          'rel': s.rel != null && birth != null
              ? {
                  'label': s.rel == 'Trùng tuổi'
                      ? 'Trùng chi tuổi ${CHI[birth.yearChi]}'
                      : '${s.rel} với tuổi ${CHI[birth.yearChi]}',
                  'tone': s.relTone,
                }
              : null,
          'than': '${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}',
          // Ưu tiên giờ hoàng đạo ban ngày (Mão–Tuất, 5h–21h), thiếu mới lấy giờ đêm.
          'hours': [
            ...info.gioHoangDao.where((c) => c >= 3 && c <= 10),
            ...info.gioHoangDao.where((c) => c < 3 || c > 10),
          ].take(3).map(_gioNgan).join(' · '),
          'nen': info.nen.map(_lowerFirst).toList(),
          'kieng': info.kieng.map(_lowerFirst).toList(),
        };
      }(),
  ];
  return {
    'personal': birth != null,
    'tuoi': birth != null ? 'Tuổi ${birth.canChi.year}' : null,
    'goodAt': _goodAt,
    'carefulAt': _carefulAt,
    'best': best,
    'bestLabel': 'Đẹp nhất ${days[best]['dm']}',
    'days': days,
    'aria': 'Điểm vận 7 ngày: ${[for (final (i, x) in days.indexed) '${i == 0 ? 'hôm nay' : x['dm']} ${x['score']}'].join(', ')}',
  };
}

String _van7NgayContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final days = r['days'] as List;
  final tuoi = r['tuoi'] as String?;
  return [
    'Vận 7 ngày tới${tuoi != null ? ' ($tuoi)' : ' (chưa có hồ sơ, chấm theo ngày chung)'}. Ngày đẹp nhất: ${days[r['best'] as int]['title']}.',
    for (final x in days)
      '- ${x['title']} (${x['lunar']}): ${x['score']}/100, ${x['than']}${x['rel'] != null ? ', ${x['rel']['label']}' : ''}. '
          'Giờ tốt: ${x['hours']}. Nên: ${(x['nen'] as List).join(', ')}. Tránh: ${(x['kieng'] as List).join(', ')}.',
  ].join('\n');
}

final Map<String, ToolHandler> handlers = {
  'sap-toi': const ToolHandler(sapToi, context: sapToiContext),
  'van-7-ngay': const ToolHandler(_van7Ngay, context: _van7NgayContext),
  'xem-ngay': _xn('moi-viec'),
  'xem-ngay-cuoi-hoi': _xn('cuoi-hoi'),
  'xem-ngay-khai-truong': _xn('khai-truong'),
  'xem-ngay-xuat-hanh': _xn('xuat-hanh'),
  'xem-ngay-nhap-trach': _xn('nhap-trach'),
  'lich-van-trinh': const ToolHandler(_lichVanTrinh, context: _lichVanTrinhContext),
  'lich-van-trinh.ngay': const ToolHandler(_lichNgay, context: _lichNgayContext),
};
