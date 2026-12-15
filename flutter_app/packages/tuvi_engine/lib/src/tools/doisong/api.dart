// Port của backend/src/tools/doisong/api.ts.
// API Đời sống: giải mộng (tra từ điển, khớp lời kể), văn khấn, đếm ngược ngày lễ / sinh nhật / sự kiện riêng.
// ignore_for_file: avoid_dynamic_calls, constant_identifier_names
import 'dart:math' as math;

import '../../js.dart';
import '../../lib/profile.dart';
import '../types.dart';
import 'countdown.dart';
import 'dreams.dart';
import 'vankhan_data.dart';

String _slice(String s, int n) => s.length > n ? s.substring(0, n) : s;

// ---------- Giải mộng ----------
Map<String, dynamic> _dreamOut(Dream d) => {
      'key': d['key'],
      'title': 'Mơ thấy ${(d['key'] as String).toLowerCase()}',
      'meaning': d['meaning'],
      'numbers': d['numbers'],
    };

String? _findCat(List<dynamic> cats, String? s) {
  for (final c in cats) {
    if ((c as List)[0] == s) return c[0] as String;
  }
  return null;
}

List<Map<String, dynamic>> _catList(List<dynamic> cats) => [
      for (final c in cats) {'id': (c as List)[0], 'label': c[1]},
    ];

/// q: tim (từ khóa), loai (nhóm), n (số mục hiển thị, mặc định 30).
Map<String, dynamic> _dreamSearch(ToolReq req) {
  final tim = _slice(req.q.get('tim') ?? '', 100);
  final cat = _findCat(DREAM_CATS, req.q.get('loai'));
  final limit = qInt(req.q, 'n', 1, 1000) ?? 30;
  final all = searchDreams(tim, cat);
  return {
    'query': tim,
    'cat': cat,
    'cats': _catList(DREAM_CATS),
    'total': all.length,
    'items': all.take(limit).map(_dreamOut).toList(),
    'more': math.max(0, all.length - limit),
  };
}

/// q: mo (lời kể giấc mơ).
Map<String, dynamic> _dreamStory(ToolReq req) {
  final story = _slice((req.q.get('mo') ?? '').trim(), 1500);
  if (story.length < 5) throw ToolInputError('Hãy kể giấc mơ dài hơn một chút.');
  final matched = matchDreams(story);
  return {'story': story, 'matched': matched.map(_dreamOut).toList(), 'prompt': dreamPrompt(matched)};
}

// ---------- Văn khấn ----------
/// q: tim (từ khóa), loai (nhóm). Trả danh sách đã gom theo nhóm.
Map<String, dynamic> _khanList(ToolReq req) {
  final tim = _slice(req.q.get('tim') ?? '', 100);
  final cat = _findCat(KHAN_CATS, req.q.get('loai'));
  final list = searchVanKhan(tim, cat);
  return {
    'cat': cat,
    'cats': _catList(KHAN_CATS),
    'total': list.length,
    'groups': [
      for (final c in KHAN_CATS)
        {
          'id': (c as List)[0],
          'label': c[1],
          'items': [
            for (final v in list)
              if (v['cat'] == c[0]) {'id': v['id'], 'title': v['title'], 'when': v['when']},
          ],
        },
    ].where((g) => (g['items'] as List).isNotEmpty).toList(),
  };
}

/// q: bai (mã bài văn khấn).
Map<String, dynamic> _khanOne(ToolReq req) {
  final id = req.q.get('bai');
  VanKhan? v;
  for (final x in VAN_KHAN.cast<VanKhan>()) {
    if (x['id'] == id) {
      v = x;
      break;
    }
  }
  if (v == null) throw ToolInputError('Không tìm thấy bài văn khấn.');
  return {'id': v['id'], 'title': v['title'], 'when': v['when'], 'offerings': v['offerings'], 'text': v['text']};
}

// ---------- Đếm ngược ----------
const List<String> _WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/// d: giờ VN (DateTime UTC coi như giờ VN).
String _fmtDate(DateTime d) => '${_WEEKDAY[jsDay(d)]}, ${d.day}/${d.month}/${d.year}';

/// Date.toISOString() của một thời điểm giờ VN.
String _iso(DateTime vn) => vn.subtract(const Duration(hours: 7)).toIso8601String();

Map<String, dynamic> _eventOut(CountEvent e, DateTime now) => {
      'id': e.id,
      'name': e.name,
      'icon': e.icon,
      'at': _iso(e.date),
      'dateText': _fmtDate(e.date),
      'note': e.note,
      'days': daysUntil(e.date, now),
    };

const int _MAX_CUSTOM = 100;

/// Number(v) của JS cho giá trị JSON bất kỳ; `present` = false nghĩa là undefined (→ NaN).
double _jsNumberAny(Object? v, bool present) {
  if (!present) return double.nan;
  if (v is List) return _jsNumberAny(v.map(_jsString).join(','), true);
  if (v is Map) return double.nan;
  if (v is String) {
    final s = v.trim();
    if (RegExp(r'^0[bB][01]+$').hasMatch(s)) return int.parse(s.substring(2), radix: 2).toDouble();
    if (RegExp(r'^0[oO][0-7]+$').hasMatch(s)) return int.parse(s.substring(2), radix: 8).toDouble();
  }
  return jsNumber(v);
}

/// String(x) của JS cho phần tử mảng (null → '').
String _jsString(Object? v) {
  if (v == null) return '';
  if (v is num) return fmtNum(v);
  if (v is List) return v.map(_jsString).join(',');
  if (v is Map) return '[object Object]';
  return '$v';
}

bool _isInt(double n) => n.isFinite && n == n.truncateToDouble();

/// Kiểm tra danh sách sự kiện tự thêm do client gửi (extra.custom); bỏ qua mục sai.
List<CustomEvent> sanitizeCustom(Object? v) {
  if (v is! List) return [];
  final out = <CustomEvent>[];
  for (final x in v.take(_MAX_CUSTOM)) {
    if (x is! Map) continue; // mảng (typeof 'object') cũng không có id → bị bỏ qua như TS
    final id = x['id'] is String ? _slice(x['id'] as String, 64) : '';
    final name = x['name'] is String ? _slice((x['name'] as String).trim(), 60) : '';
    final calendar = x['calendar'] == 'lunar'
        ? 'lunar'
        : x['calendar'] == 'solar'
            ? 'solar'
            : null;
    final day = _jsNumberAny(x['day'], x.containsKey('day')), month = _jsNumberAny(x['month'], x.containsKey('month'));
    if (id.isEmpty || name.isEmpty || calendar == null || !_isInt(day) || !_isInt(month)) continue;
    if (month < 1 || month > 12 || day < 1 || day > (calendar == 'lunar' ? 30 : 31)) continue;
    final c = CustomEvent(id, name, calendar, day.toInt(), month.toInt());
    if (calendar == 'solar' && x['year'] != null) {
      final year = _jsNumberAny(x['year'], true);
      if (!_isInt(year) || year < 1900 || year > 2200) continue;
      c.year = year.toInt();
    }
    out.add(c);
  }
  return out;
}

List<CountEvent> _birthdaysOf(ToolReq req, DateTime now) {
  // Hồ sơ đang dùng trước, rồi đến người thân.
  final list = <Profile>[];
  if (req.profile != null) list.add(req.profile!);
  for (final p in req.profiles) {
    if (!list.any((x) => x.id == p.id)) list.add(p);
  }
  return [
    for (final p in list)
      ...() {
        try {
          return birthdayEvents(p, now);
        } catch (_) {
          return <CountEvent>[]; // hồ sơ lỗi
        }
      }(),
  ];
}

Map<String, dynamic> _countdown(ToolReq req) {
  final now = Clock.nowVN();
  final holidays = holidayEvents(now);
  final tet = holidays.firstWhere((h) => h.id == 'tet');
  final hasProfile = req.profile != null || req.profiles.isNotEmpty;
  final custom = stableSort(
    [
      for (final c in sanitizeCustom(req.extra['custom']))
        ...() {
          try {
            return [customToEvent(c, now)];
          } catch (_) {
            return <CountEvent>[];
          }
        }(),
    ],
    (CountEvent a, CountEvent b) => a.date.millisecondsSinceEpoch - b.date.millisecondsSinceEpoch,
  );
  return {
    'today': DateTime.fromMillisecondsSinceEpoch(Clock.nowMs(), isUtc: true).toIso8601String(),
    'tet': _eventOut(tet, now),
    'hasProfile': hasProfile,
    'birthdays': _birthdaysOf(req, now).map((e) => _eventOut(e, now)).toList(),
    'custom': custom.map((e) => _eventOut(e, now)).toList(),
    'holidays': holidays.map((e) => _eventOut(e, now)).toList(),
  };
}

String _daysText(dynamic e) {
  final d = e['days'] as int;
  return d < 0
      ? 'đã qua'
      : d == 0
          ? 'hôm nay'
          : 'còn $d ngày';
}

String _evLine(dynamic e) => '- ${e['icon']} ${e['name']}: ${e['dateText']} (${e['note']}) — ${_daysText(e)}';

final Map<String, ToolHandler> handlers = {
  'giai-mong': ToolHandler(
    _dreamSearch,
    context: (Object? res, _) {
      final dynamic r = res;
      final q = r['query'] as String;
      return [
        'Tra từ điển giải mộng${q.isNotEmpty ? ' với từ khóa "$q"' : ''}: ${r['total']} mục.',
        ...(r['items'] as List)
            .take(30)
            .map((d) => '- ${d['title']}: ${d['meaning']} (số: ${(d['numbers'] as List).join(', ')})'),
      ].join('\n');
    },
  ),
  'giai-mong.mo': ToolHandler(
    _dreamStory,
    context: (Object? res, _) {
      final dynamic r = res;
      return 'Lời kể giấc mơ: "${r['story']}"\n${r['prompt']}';
    },
  ),
  'van-khan': ToolHandler(
    _khanList,
    context: (Object? res, _) {
      final dynamic r = res;
      return (r['groups'] as List)
          .map((g) => '${g['label']}: ${(g['items'] as List).map((i) => i['title']).join('; ')}')
          .join('\n');
    },
  ),
  'van-khan.bai': ToolHandler(
    _khanOne,
    context: (Object? res, _) {
      final dynamic r = res;
      return _slice('Bài văn khấn: ${r['title']}\nKhi nào: ${r['when']}\nLễ vật: ${r['offerings']}\n\n${r['text']}', 6000);
    },
  ),
  'dem-nguoc': ToolHandler(
    _countdown,
    context: (Object? res, _) {
      final dynamic r = res;
      final today = DateTime.parse(r['today'] as String).add(const Duration(hours: 7));
      final b = r['birthdays'] as List, c = r['custom'] as List;
      return [
        'Hôm nay: ${_fmtDate(today)}.',
        'Sinh nhật:',
        ...(b.isNotEmpty ? b.map(_evLine) : ['- (chưa có hồ sơ)']),
        'Sự kiện riêng:',
        ...(c.isNotEmpty ? c.map(_evLine) : ['- (chưa có)']),
        'Ngày lễ sắp tới:',
        ...(r['holidays'] as List).map(_evLine),
      ].join('\n');
    },
  ),
};
