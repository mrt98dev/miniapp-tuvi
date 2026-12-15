// Port của backend/src/tongket.ts: lượt dùng công cụ, phản hồi "vận hôm nay có đúng không", công cụ gợi ý ở trang chủ
// và trang Tổng kết tháng. [d] là dữ liệu người dùng (JSON, sửa tại chỗ) — xem local/backend.dart.
import 'catalog.dart';
import 'engine/birth.dart';
import 'engine/constants.dart' show CHI;
import 'gen/tongket.g.dart' as g;
import 'js.dart';
import 'lib/profile.dart';
import 'tools/bazi/view.dart' show nowVN;
import 'tools/xemngay/engine.dart' show levelOf, monthDays, personalDays, WEEKDAY, PersonalDay;

const ANSWERS = ['dung', 'mot-phan', 'chua'];
const _answerLabel = {'dung': 'Đúng', 'mot-phan': 'Một phần', 'chua': 'Chưa đúng'};
final List<String> HOME_DEFAULT = g.HOME_DEFAULT.cast<String>();
const HOME_MAX = 8;
const _homeSize = 4;
const MIN_ANSWERS = 7;
const _answerWindow = 7;
const _askFromHour = 17;
const _goodAt = 68;
const _carefulAt = 48;

String _isoOf(int y, int m, int d) => '$y-${pad2(m)}-${pad2(d)}';

/// Date.parse(iso + 'T00:00:00Z') / 86400000 — V8 nhận ngày 1..31 với mọi tháng (tràn sang tháng sau).
double _dayNo(String iso) {
  final m = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$').firstMatch(iso);
  if (m == null) return double.nan;
  final y = int.parse(m[1]!), mo = int.parse(m[2]!), d = int.parse(m[3]!);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return double.nan;
  return DateTime.utc(y, mo, d).millisecondsSinceEpoch / 86400000;
}

String todayIso() {
  final n = nowVN();
  return _isoOf(n.year, n.month, n.day);
}

String _monthKey([String? iso]) => (iso ?? todayIso()).substring(0, 7);

bool _usable(Object? id) => id is String && findTool(id)?['ready'] == true;

Map<String, dynamic> _map(Object? v) => v is Map ? v.cast<String, dynamic>() : <String, dynamic>{};

// ---------------------------------------------------------------- lượt dùng
bool recordUsage(Map<String, dynamic> d, Object? toolId) {
  if (!_usable(toolId)) return false;
  final key = _monthKey();
  final usage = d['usage'] = _map(d['usage']);
  final month = usage[key] = _map(usage[key]);
  month[toolId as String] = ((month[toolId] as num?) ?? 0) + 1;
  final keys = usage.keys.toList()..sort();
  for (final k in keys.take(keys.length > 13 ? keys.length - 13 : 0)) {
    usage.remove(k);
  }
  return true;
}

List<MapEntry<String, int>> _usageList(Map<String, dynamic> d, String key) {
  final m = _map(_map(d['usage'])[key]);
  return stableSort(
    [for (final e in m.entries) if (_usable(e.key)) MapEntry(e.key, (e.value as num).toInt())],
    (a, b) => b.value - a.value != 0 ? b.value - a.value : a.key.compareTo(b.key),
  );
}

// ---------------------------------------------------------------- công cụ gợi ý
Map<String, dynamic> homeTools(Map<String, dynamic> d) {
  final raw = d['homeTools'];
  if (raw is List) {
    final custom = raw.where(_usable).cast<String>().toList();
    return {'tools': custom.take(HOME_MAX).toList(), 'custom': true};
  }
  final used = _usageList(d, _monthKey()).map((e) => e.key);
  final tools = <String>{...used, ...HOME_DEFAULT}.where(_usable).take(_homeSize).toList();
  return {'tools': tools, 'custom': false};
}

void setHomeTools(Map<String, dynamic> d, Object? list) {
  if (list == null) {
    d['homeTools'] = null;
    return;
  }
  if (list is! List) throw JsError('Danh sách công cụ không hợp lệ.');
  d['homeTools'] = <String>{...list.where(_usable).cast<String>()}.take(HOME_MAX).toList();
}

// ---------------------------------------------------------------- phản hồi
bool answerable(String iso, [String? today]) {
  final diff = _dayNo(today ?? todayIso()) - _dayNo(iso);
  return diff.isFinite && diff >= 0 && diff <= _answerWindow;
}

void setFeedback(Map<String, dynamic> d, Object? date, Object? answer) {
  if (date is! String || !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(date) || !answerable(date)) {
    throw JsError('Chỉ trả lời được cho hôm nay và $_answerWindow ngày trước.');
  }
  final fb = d['feedback'] = _map(d['feedback']);
  if (answer == null) {
    fb.remove(date);
  } else if (ANSWERS.contains(answer)) {
    fb[date] = answer;
  } else {
    throw JsError('Câu trả lời không hợp lệ.');
  }
  final keys = fb.keys.toList()..sort();
  for (final k in keys.take(keys.length > 400 ? keys.length - 400 : 0)) {
    fb.remove(k);
  }
}

Map<String, dynamic> todayState(Map<String, dynamic> d) {
  final iso = todayIso();
  final answer = _map(d['feedback'])[iso];
  return {'iso': iso, 'answer': answer, 'ask': answer == null && nowVN().hour >= _askFromHour};
}

// ---------------------------------------------------------------- tổng kết tháng
(int, int) _parseMonthKey(String? s) {
  final cur = nowVN();
  final m = RegExp(r'^(\d{4})-(\d{2})$').firstMatch(s ?? '');
  if (m == null) return (cur.year, cur.month);
  final y = int.parse(m[1]!), mo = int.parse(m[2]!);
  if (mo < 1 || mo > 12 || y < 1900) return (cur.year, cur.month);
  if (y * 12 + mo > cur.year * 12 + cur.month) return (cur.year, cur.month);
  return (y, mo);
}

(int, int) _shift(int y, int m, int by) {
  final t = y * 12 + (m - 1) + by;
  return ((t / 12).floor(), t % 12 + 1);
}

typedef _Cell = Map<String, dynamic>;

final _groups = <({String key, String label, bool Function(_Cell) test})>[
  (key: 'hop', label: 'Ngày hợp tuổi', test: (c) => c['rel'] == 'Lục hợp' || c['rel'] == 'Tam hợp'),
  (key: 'xung', label: 'Ngày xung, hình, hại tuổi', test: (c) => ['Xung tuổi', 'Hình', 'Hại', 'Phá'].contains(c['rel'])),
  (key: 'cao', label: 'Ngày điểm cao', test: (c) => (c['score'] as int) >= _goodAt),
  (key: 'thap', label: 'Ngày điểm thấp', test: (c) => (c['score'] as int) <= _carefulAt),
  (key: 'hoang', label: 'Ngày hoàng đạo', test: (c) => c['good'] == true),
  (key: 'hac', label: 'Ngày hắc đạo', test: (c) => c['good'] != true),
];

int _rate(int dung, int phan, int total) => total != 0 ? jsRound((dung + phan / 2) / total * 100) : 0;

Map<String, dynamic> tongKet(Map<String, dynamic> d, Profile? profile, String? m) {
  final (y, mo) = _parseMonthKey(m);
  final today = todayIso();
  final key = '$y-${pad2(mo)}';
  final cur = nowVN();
  final (py, pm) = _shift(y, mo, -1);
  final (ny, nm) = _shift(y, mo, 1);
  final isCurrent = y == cur.year && mo == cur.month;
  final usedTools = [
    for (final e in _usageList(d, key))
      {'id': e.key, 'title': findTool(e.key)!['title'], 'icon': findTool(e.key)!['icon'], 'count': e.value},
  ];
  final base = <String, dynamic>{
    'month': key,
    'title': 'Tháng $mo/$y',
    'isCurrent': isCurrent,
    'prev': y * 12 + mo > 2000 * 12 + 1 ? '$py-${pad2(pm)}' : null,
    'next': isCurrent ? null : '$ny-${pad2(nm)}',
    'today': today,
    'tools': usedTools,
    'toolCount': usedTools.fold<int>(0, (s, t) => s + (t['count'] as int)),
  };

  ResolvedBirth? birth;
  try {
    if (profile != null) birth = resolveBirth(profileToBirthInput(profile));
  } catch (_) {
    birth = null;
  }
  if (profile == null || birth == null) return {...base, 'needProfile': true};
  final b = birth;

  final fb = _map(d['feedback']);
  final scored = personalDays(monthDays(y, mo), b.yearChi, b.solar.day, b.solar.month);
  final cells = [
    for (final p in scored)
      () {
        final info = p.info;
        final iso = _isoOf(info.y, info.m, info.d);
        return <String, dynamic>{
          'iso': iso,
          'd': info.d,
          'score': p.score,
          'level': levelOf(p.score),
          'rel': p.rel,
          'relTone': p.relTone,
          'good': info.than.good,
          'future': iso.compareTo(today) > 0,
          'answer': fb[iso],
          'answerable': answerable(iso, today),
          'title': '${WEEKDAY[info.weekday]}, ${info.d}/${info.m}/${info.y}',
          'lunar': '${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm · ${info.canChi.day}',
          'than': '${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}',
        };
      }(),
  ];

  final answered = cells.where((c) => c['answer'] != null && c['answer'] != '').toList();
  int count(String a, [List<_Cell>? list]) => (list ?? answered).where((c) => c['answer'] == a).length;
  final stats = <String, dynamic>{
    'answered': answered.length,
    'dung': count('dung'),
    'motPhan': count('mot-phan'),
    'chua': count('chua'),
    'accuracy': _rate(count('dung'), count('mot-phan'), answered.length),
    'goodDays': cells.where((c) => (c['score'] as int) >= _goodAt).length,
    'carefulDays': cells.where((c) => (c['score'] as int) <= _carefulAt).length,
    'xungDays': cells.where((c) => c['rel'] == 'Xung tuổi').length,
  };

  final need = MIN_ANSWERS - answered.length > 0 ? MIN_ANSWERS - answered.length : 0;
  final insights = need != 0
      ? <Map<String, dynamic>>[]
      : [
          for (final gr in _groups)
            () {
              final list = answered.where(gr.test).toList();
              final pct = _rate(count('dung', list), count('mot-phan', list), list.length);
              return <String, dynamic>{'key': gr.key, 'label': gr.label, 'total': list.length, 'dung': count('dung', list), 'pct': pct};
            }(),
        ].where((x) => (x['total'] as int) >= 2).map((x) {
          final pct = x['pct'] as int;
          return {
            ...x,
            'text': '${x['label']}: ${x['dung']}/${x['total']} ngày bạn thấy đúng'
                '${pct >= 70 ? ' — khá khớp với bạn.' : (pct <= 40 ? ' — ít khớp, nên tham khảo nhẹ.' : '.')}',
          };
        }).toList();

  final nextDays = personalDays(monthDays(ny, nm), b.yearChi, b.solar.day, b.solar.month);
  Map<String, dynamic> pick(PersonalDay p) => {
        'iso': _isoOf(p.info.y, p.info.m, p.info.d),
        'label': '${WEEKDAY[p.info.weekday]} ${p.info.d}/${p.info.m}',
        'score': p.score,
        'note': p.rel == 'Bình hòa' || p.rel == 'Trùng tuổi' ? (p.info.than.good ? 'Hoàng đạo ${p.info.than.name}' : p.info.than.name) : p.rel,
      };
  final top = stableSort(nextDays.where((p) => p.relTone != 'bad'),
          (PersonalDay a, PersonalDay c) => c.score - a.score != 0 ? c.score - a.score : a.info.d - c.info.d)
      .take(3);
  final nextGood = stableSort(top, (PersonalDay a, PersonalDay c) => a.info.d - c.info.d).map(pick).toList();
  final nextBad = nextDays.where((p) => p.rel == 'Xung tuổi').map(pick).toList();

  final avg = jsRound(cells.fold<int>(0, (s, c) => s + (c['score'] as int)) / cells.length);
  final aiAsk = 'Nhận xét tháng $mo/$y của tôi (tuổi ${b.canChi.year}): điểm vận trung bình $avg/100, ${stats['goodDays']} ngày tốt, '
      '${stats['carefulDays']} ngày cần cẩn trọng, ${stats['xungDays']} ngày xung tuổi.'
      '${answered.isNotEmpty ? ' Tôi đã đánh giá ${answered.length} ngày: ${stats['dung']} đúng, ${stats['motPhan']} một phần, ${stats['chua']} chưa đúng.' : ''}'
      '${insights.isNotEmpty ? ' ${insights.map((i) => '${i['label']}: ${i['dung']}/${i['total']} đúng.').join(' ')}' : ''}'
      ' Tháng tới tôi nên chú ý điều gì?';

  return {
    ...base,
    'needProfile': false,
    'profileName': profile.name.isNotEmpty ? profile.name : 'Bạn',
    'tuoi': 'Tuổi ${b.canChi.year} (${CHI[b.yearChi]})',
    'lead': (scored[0].info.weekday + 6) % 7,
    'goodAt': _goodAt,
    'carefulAt': _carefulAt,
    'avg': avg,
    'cells': cells,
    'stats': stats,
    'need': need,
    'minAnswers': MIN_ANSWERS,
    'insights': insights,
    'nextTitle': 'Tháng $nm/$ny',
    'nextGood': nextGood,
    'nextBad': nextBad,
    'answerLabels': _answerLabel,
    'aiAsk': aiAsk,
  };
}
