// Port của backend/src/onboard.ts: luồng chào mừng (thẻ xem trước, lưu hồ sơ "Bản thân" + sở thích) và ngữ cảnh sở thích cho AI.
import 'engine/birth.dart';
import 'engine/birth_input.dart';
import 'engine/constants.dart' show napAm;
import 'gen/onboard.g.dart';
import 'js.dart';
import 'lib/profile.dart';
import 'tools/phongthuy/battrach.dart' show cungPhi;
import 'tools/vanmenh/engine.dart' show lifePath;

export 'gen/onboard.g.dart';

class OnboardError implements Exception {
  final String message;
  OnboardError(this.message);
  @override
  String toString() => message;
}

bool _truthy(Object? v) => v != null && v != false && v != '' && v != 0 && !(v is double && v.isNaN);

/// Thẻ xem trước: tuổi, mệnh, số chủ đạo, cung phi. {ok: false, error} nếu ngày chưa đủ / không tồn tại.
Map<String, dynamic> preview(Object? input) {
  final i = input is Map ? input : null;
  if (i == null || !_truthy(i['day']) || !_truthy(i['month']) || !_truthy(i['year']) || (i['gender'] != 'nam' && i['gender'] != 'nu')) {
    return {'ok': false, 'error': ''};
  }
  final lunar = i['calendar'] == 'lunar';
  try {
    final d = jsNumber(i['day']), m = jsNumber(i['month']), y = jsNumber(i['year']);
    if (!d.isFinite || !m.isFinite || !y.isFinite) throw JsError('');
    final b = resolveBirth(BirthInput(
      calendar: lunar ? 'lunar' : 'solar',
      day: d.toInt(),
      month: m.toInt(),
      year: y.toInt(),
      leapMonth: _truthy(i['leapMonth']),
      gender: i['gender'] as String,
    ));
    final s = b.solar;
    return {
      'ok': true,
      'canChi': b.canChi.year,
      'napAm': napAm(b.yearCan, b.yearChi).name,
      'lifePath': lifePath(s.year, s.month, s.day),
      'cungPhi': cungPhi(b.lunar.year, i['gender'] as String).name,
      'solar': '${pad2(s.day)}/${pad2(s.month)}/${s.year}',
      'lunar': '${pad2(b.lunar.day)}/${pad2(b.lunar.month)}${b.lunar.leap ? ' nhuận' : ''}/${b.lunar.year}',
    };
  } catch (e) {
    final msg = e is JsError ? e.message : '';
    return {
      'ok': false,
      'error': lunar ? 'Tháng âm này không có ngày đó, bạn xem lại nhé.' : (msg.isNotEmpty ? msg : 'Ngày sinh này không có thật, bạn xem lại nhé.'),
    };
  }
}

/// Lưu kết quả luồng chào mừng vào dữ liệu người dùng [d]: hồ sơ "Bản thân" (đặt làm hồ sơ đang chọn) + sở thích.
Profile complete(Map<String, dynamic> d, Map<String, dynamic> body) {
  if (body['consent'] != true) throw OnboardError('Bạn cần đồng ý cho lưu ngày giờ sinh để hoàn tất.');
  final raw = body['profile'] is Map ? Map<String, dynamic>.from(body['profile'] as Map) : <String, dynamic>{};
  final name = '${raw['name'] ?? ''}'.trim();
  if (name.length < 2) throw OnboardError('Bạn cho tôi biết tên gọi nhé.');
  final p = sanitizeProfile({...raw, 'name': name, 'relation': 'Bản thân', 'id': null, 'createdAt': Clock.nowMs()});
  if (p == null) throw OnboardError('Bạn chọn đủ ngày, tháng, năm sinh và giới tính nhé.');
  final pv = preview(p.toJson());
  if (pv['ok'] != true) throw OnboardError('${pv['error'] ?? ''}'.isNotEmpty ? '${pv['error']}' : 'Ngày sinh không hợp lệ.');

  final topics = <String>[];
  if (body['topics'] is List) {
    for (final t in body['topics'] as List) {
      if (t is String && TOPICS.any((x) => (x as Map)['key'] == t) && !topics.contains(t)) topics.add(t);
    }
  }
  final rel = RELATIONSHIPS.any((r) => (r as Map)['key'] == body['relationship']) ? body['relationship'] as String : null;
  final list = [p.toJson(), ...(d['profiles'] is List ? d['profiles'] as List : const [])];
  d['profiles'] = list.length > 50 ? list.sublist(0, 50) : list;
  d['activeProfileId'] = p.id;
  d['onboarded'] = true;
  d['prefs'] = {
    'topics': topics.length > (MAX_TOPICS as int) ? topics.sublist(0, MAX_TOPICS as int) : topics,
    'relationship': rel,
    'hasChildren': body['hasChildren'] == true,
    'consentAt': DateTime.fromMillisecondsSinceEpoch(Clock.nowMs(), isUtc: true).toIso8601String(),
  };
  return p;
}

/// Một dòng ngữ cảnh cho AI từ sở thích người dùng (`prefs` trong dữ liệu người dùng).
String prefsContext(Object? prefs) {
  if (prefs is! Map) return '';
  final parts = <String>[];
  final topics = [
    for (final k in (prefs['topics'] as List? ?? const []))
      for (final t in TOPICS)
        if ((t as Map)['key'] == k && '${t['label'] ?? ''}'.isNotEmpty) '${t['label']}',
  ];
  if (topics.isNotEmpty) parts.add('đang quan tâm: ${topics.join(', ')}');
  Map? rel;
  for (final r in RELATIONSHIPS) {
    if ((r as Map)['key'] == prefs['relationship']) rel = r;
  }
  if (rel != null && rel['key'] != 'khong-noi') parts.add('tình trạng: ${'${rel['label']}'.toLowerCase()}');
  if (prefs['hasChildren'] == true) parts.add('đã có con');
  return parts.isNotEmpty ? 'Người hỏi ${parts.join('; ')}.' : '';
}
