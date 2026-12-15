// Port của backend/src/tools/xemngay/saptoi.ts.
// "Sắp tới" ở trang chủ (như trang gốc): vài mốc ngày đáng chú ý trong tháng tới theo tuổi
// (rằm / mùng một, ngày đẹp với tuổi, ngày xung tuổi) cùng các việc người dùng tự thêm, kèm xem ngày cho việc đó.
// Việc tự thêm lưu trên máy người dùng và gửi lên qua `extra.events` (giống đếm ngược); engine tự kiểm tra.
import '../../engine/birth.dart' show ResolvedBirth, resolveBirth;
import '../../engine/constants.dart';
import '../../js.dart';
import '../../lib/profile.dart' show profileToBirthInput;
import '../bazi/view.dart' show nowVN;
import '../types.dart';
import 'engine.dart';

const _wd = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
const _lunarMonth = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];

/// Số ngày nhìn tới để tìm mốc.
const _horizon = 30;

/// Tối đa việc tự thêm được nhận.
const int MAX_EVENTS = 20;
const _day = 86400000;

typedef Ymd = ({int d, int m, int y});

String _iso(Ymd x) => '${x.y}-${pad2(x.m)}-${pad2(x.d)}';
int _utc(Ymd x) => DateTime.utc(x.y, x.m, x.d).millisecondsSinceEpoch;
Ymd _fromUtc(int t) {
  final dt = DateTime.fromMillisecondsSinceEpoch(t, isUtc: true);
  return (d: dt.day, m: dt.month, y: dt.year);
}

final _isoRe = RegExp(r'^(\d{4})-(\d{1,2})-(\d{1,2})$');

Ymd? _parseIso(Object? s) {
  final mt = s is String ? _isoRe.firstMatch(s) : null;
  if (mt == null) return null;
  final x = (y: int.parse(mt[1]!), m: int.parse(mt[2]!), d: int.parse(mt[3]!));
  // Date.UTC hiểu năm 0–99 là 1900–1999; năm đó bị loại bởi điều kiện 1900–2199 bên dưới.
  final back = _fromUtc(_utc(x));
  return back.d == x.d && back.m == x.m && x.y >= 1900 && x.y <= 2199 ? x : null;
}

Ymd _today(ToolReq req) {
  final tu = req.q.get('tu');
  if (tu != null && tu.isNotEmpty) {
    final x = _parseIso(tu);
    if (x == null) throw ToolInputError('Ngày bắt đầu không hợp lệ.');
    return x;
  }
  final n = nowVN();
  return (d: n.day, m: n.month, y: n.year);
}

ResolvedBirth? _birthOf(ToolReq req) {
  try {
    final input = req.input ?? (req.profile != null ? profileToBirthInput(req.profile!) : null);
    return input != null ? resolveBirth(input) : null;
  } catch (_) {
    return null;
  }
}

typedef _Rated = ({DayInfo info, int score, String rel});

/// Chấm một ngày theo tuổi (hoặc ngày chung khi chưa có ngày sinh).
_Rated _rate(DayInfo info, ResolvedBirth? birth) {
  if (birth == null) return (info: info, score: scoreDay(info, 'moi-viec').score, rel: 'Bình hòa');
  final p = personalDays([info], birth.yearChi, birth.solar.day, birth.solar.month)[0];
  return (info: info, score: p.score, rel: p.rel);
}

String _lunarTitle(DayInfo info) =>
    '${info.lunar.day == 1 ? 'Mùng một' : 'Rằm'} tháng ${_lunarMonth[info.lunar.month - 1]}${info.lunar.leap ? ' nhuận' : ''}';

class EventIn {
  final String id, title, date;
  const EventIn(this.id, this.title, this.date);
  Map<String, dynamic> toJson() => {'id': id, 'title': title, 'date': date};
}

/// `String(v)` của JS cho giá trị JSON.
String _jsString(Object? v) {
  if (v == null) return 'null';
  if (v is String) return v;
  if (v is num) return fmtNum(v);
  if (v is bool) return '$v';
  if (v is List) return v.map((e) => e == null ? '' : _jsString(e)).join(',');
  return '[object Object]';
}

String _cut(String s, int n) => s.length > n ? s.substring(0, n) : s;

/// Việc tự thêm hợp lệ, bỏ phần thừa.
List<EventIn> sanitizeEvents(Object? raw) {
  if (raw is! List) return [];
  final out = <EventIn>[];
  for (final e in raw.take(MAX_EVENTS)) {
    final o = e is Map ? e : const {};
    final title = _cut(_jsString(o['title'] ?? '').trim(), 160);
    final id = _cut(_jsString(o['id'] ?? ''), 40);
    final date = _parseIso(o['date']);
    if (title.isEmpty || id.isEmpty || date == null) continue;
    out.add(EventIn(id, title, _iso(date)));
  }
  return out;
}

const _verdictLabel = {'good': 'Ngày tốt cho việc này', 'mid': 'Ngày tạm được', 'bad': 'Ngày nên tránh'};
const _weekdayFull = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

/// Kết quả xem ngày cho một việc: {date, label ("Thứ tư 9/12"), verdict, verdictLabel, canChi, lunar, reasons, hours}.
Map<String, dynamic> _verdictOf(Ymd x, ResolvedBirth? birth) {
  final r = _rate(dayInfo(x.d, x.m, x.y), birth);
  final info = r.info;
  final xung = r.rel == 'Xung tuổi';
  final v = xung || r.score < 48 ? 'bad' : (r.score >= 68 && info.than.good ? 'good' : 'mid');
  final tuoi = birth != null ? CHI[birth.yearChi] : '';
  final reasons = [
    '${info.than.good ? 'hoàng đạo' : 'hắc đạo'} (${info.than.name})',
    birth != null && r.rel != 'Bình hòa'
        ? r.rel == 'Trùng tuổi'
            ? 'trùng chi tuổi $tuoi'
            : r.rel == 'Xung tuổi'
                ? 'xung tuổi $tuoi'
                : '${r.rel.toLowerCase()} với tuổi $tuoi'
        : '',
    ...info.flags.map((f) => 'phạm $f'),
    'trực ${info.truc.name}',
  ].where((t) => t.isNotEmpty).toList();
  return {
    'date': _iso(x),
    'label': '${_weekdayFull[info.weekday]} ${x.d}/${x.m}',
    'verdict': v,
    'verdictLabel': _verdictLabel[v],
    'canChi': info.canChi.day,
    'lunar': '${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm lịch',
    'reasons': [for (final (i, t) in reasons.indexed) i == 0 ? t[0].toUpperCase() + t.substring(1) : t],
    'hours': [
      for (final c in info.gioHoangDao.where((c) => c >= 3 && c <= 10).take(2)) {'chi': CHI[c], 'range': GIO_RANGES[c]},
    ],
  };
}

/// Ngày tốt hơn gần đó (±5 ngày, không trước hôm nay): hoàng đạo, không xung tuổi, điểm cao hơn.
Map<String, dynamic>? _alternative(Ymd x, Ymd from, ResolvedBirth? birth, int base) {
  ({String date, String label, String canChi, int score, int dist})? best;
  for (var k = -5; k <= 5; k++) {
    if (k == 0) continue;
    final t = _utc(x) + k * _day;
    if (t < _utc(from)) continue;
    final y = _fromUtc(t);
    final r = _rate(dayInfo(y.d, y.m, y.y), birth);
    if (!r.info.than.good || r.rel == 'Xung tuổi' || r.score < 68 || r.score <= base) continue;
    final cand = (date: _iso(y), label: '${y.d}/${y.m}', canChi: r.info.canChi.day, score: r.score, dist: k.abs());
    if (best == null || cand.dist < best.dist || (cand.dist == best.dist && cand.score > best.score)) best = cand;
  }
  return best != null ? {'date': best.date, 'label': best.label, 'canChi': best.canChi} : null;
}

/// Array.prototype.sort của V8 (TimSort; mảng < 64 phần tử: tìm run đầu rồi chèn nhị phân) — cần giống hệt vì
/// comparator của TS không nhất quán khi hai mục trùng ngày.
void _v8Sort<T>(List<T> a, int Function(T x, T y) cmp) {
  final n = a.length;
  if (n < 2) return;
  assert(n < 64);
  // CountAndMakeRun
  var runLength = 2;
  final isDescending = cmp(a[1], a[0]) < 0;
  var prev = a[1];
  for (var i = 2; i < n; i++) {
    final cur = a[i];
    final order = cmp(cur, prev);
    if (isDescending ? order >= 0 : order < 0) break;
    prev = cur;
    runLength++;
  }
  if (isDescending) {
    for (var lo = 0, hi = runLength - 1; lo < hi; lo++, hi--) {
      final t = a[lo];
      a[lo] = a[hi];
      a[hi] = t;
    }
  }
  // BinaryInsertionSort(0, runLength, n)
  for (var start = runLength; start < n; start++) {
    var left = 0, right = start;
    final pivot = a[start];
    while (left < right) {
      final mid = left + ((right - left) >> 1);
      if (cmp(pivot, a[mid]) < 0) {
        right = mid;
      } else {
        left = mid + 1;
      }
    }
    for (var p = start; p > left; p--) {
      a[p] = a[p - 1];
    }
    a[left] = pivot;
  }
}

/// Kết quả: {title, hasBirth, today, items: UpcomingItem[], check: {verdict, alt} | null}.
/// UpcomingItem: {date, day, weekday, tone ('g' | 'y' | 'r'), title, note, eventId?, remind?}.
Map<String, dynamic> sapToi(ToolReq req) {
  final from = _today(req);
  final birth = _birthOf(req);
  final tuoi = birth != null ? CHI[birth.yearChi] : null;
  final items = <Map<String, dynamic>>[];
  Map<String, dynamic> base(Ymd x, DayInfo info) => {'date': _iso(x), 'day': x.d, 'weekday': _wd[info.weekday]};

  // Mốc tự động: từ ngày mai, mỗi loại lấy ngày gần nhất.
  var lunarDone = false, goodDone = birth == null, badDone = birth == null;
  for (var k = 1; k <= _horizon && !(lunarDone && goodDone && badDone); k++) {
    final x = _fromUtc(_utc(from) + k * _day);
    final info = dayInfo(x.d, x.m, x.y);
    if (!lunarDone && (info.lunar.day == 1 || info.lunar.day == 15)) {
      items.add({...base(x, info), 'tone': 'y', 'title': _lunarTitle(info), 'note': 'Ngày ${info.canChi.day}.'});
      lunarDone = true;
    }
    if (birth == null) continue;
    final r = _rate(info, birth);
    if (!goodDone && info.than.good && (r.rel == 'Tam hợp' || r.rel == 'Lục hợp') && info.flags.isEmpty) {
      items.add({
        ...base(x, info),
        'tone': 'g',
        'title': 'Ngày ${info.canChi.day}',
        'note': 'Hoàng đạo, ${r.rel.toLowerCase()} với tuổi $tuoi. Hợp khởi sự việc mới.',
      });
      goodDone = true;
    }
    if (!badDone && r.rel == 'Xung tuổi') {
      items.add({
        ...base(x, info),
        'tone': 'r',
        'title': 'Ngày ${info.canChi.day}',
        'note': '${CHI[info.dayChi]} xung tuổi $tuoi. Tránh việc lớn, đi xa.',
      });
      badDone = true;
    }
  }

  // Việc tự thêm (từ hôm nay trở đi).
  for (final e in sanitizeEvents(req.extra['events'])) {
    final x = _parseIso(e.date)!;
    final left = jsRound((_utc(x) - _utc(from)) / _day);
    if (left < 0) continue;
    final v = _verdictOf(x, birth);
    final info = dayInfo(x.d, x.m, x.y);
    items.add({
      ...base(x, info),
      'tone': v['verdict'] == 'good' ? 'g' : (v['verdict'] == 'bad' ? 'r' : 'y'),
      'title': e.title,
      'note': '${v['verdictLabel']}, ngày ${v['canChi']}.',
      'eventId': e.id,
      'remind': left == 0 ? 'Hôm nay.' : (left == 1 ? 'Ngày mai.' : 'Còn $left ngày.'),
    });
  }
  // Ngày dạng YYYY-MM-DD toàn ASCII: localeCompare trùng compareTo.
  _v8Sort<Map<String, dynamic>>(items, (a, b) {
    final c = (a['date'] as String).compareTo(b['date'] as String);
    return c != 0 ? c : (a['eventId'] != null ? -1 : 1);
  });

  // Xem ngày cho việc sắp thêm: ?xem=YYYY-MM-DD
  Map<String, dynamic>? check;
  final xem = req.q.get('xem');
  if (xem != null && xem.isNotEmpty) {
    final x = _parseIso(xem);
    if (x == null || _utc(x) < _utc(from)) throw ToolInputError('Bạn chọn một ngày từ hôm nay trở đi nhé.');
    if (_utc(x) - _utc(from) > 3 * 366 * _day) throw ToolInputError('Chỉ xem được ngày trong 3 năm tới.');
    final v = _verdictOf(x, birth);
    final score = _rate(dayInfo(x.d, x.m, x.y), birth).score;
    check = {'verdict': v, 'alt': v['verdict'] == 'good' ? null : _alternative(x, from, birth, score)};
  }

  return {
    'title': tuoi != null && birth != null ? 'Sắp tới · tuổi ${birth.canChi.year}' : 'Sắp tới',
    'hasBirth': birth != null,
    'today': _iso(from),
    'items': items.take(8).toList(),
    'check': check,
  };
}

String sapToiContext(Object? res, [ToolReq? _]) {
  final r = res as Map<String, dynamic>;
  return [
    '${r['title']}:',
    for (final i in r['items'] as List)
      '- ${i['date']}: ${i['title']}${i['eventId'] != null ? ' (việc của người dùng)' : ''}. ${i['note']}',
  ].join('\n');
}
