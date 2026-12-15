// Kết quả công cụ: tính trên máy bằng tuvi_engine qua route cục bộ POST /api/tool/<key> {q, extra}.
import 'dart:math';

import 'api.dart';
import 'profiles.dart';
import 'tool_specs.dart';

String encodeQuery(Map<String, String> q) {
  final clean = {for (final e in q.entries) if (e.value.isNotEmpty) e.key: e.value};
  return clean.isEmpty ? '' : Uri(queryParameters: clean).query;
}

class ToolsApi {
  ToolsApi._();
  static final _cache = <String, dynamic>{};

  /// Hồ sơ đang dùng và danh sách hồ sơ lấy từ dữ liệu trên máy (vd. con giáp, vận 7 ngày).
  static Future<dynamic> fetch(String key, Map<String, String> q, {Map<String, dynamic>? extra, bool cache = true}) async {
    final qs = encodeQuery(q);
    final id = '$key?$qs#${extra ?? ''}#${Profiles.activeId}/${Profiles.list().length}';
    if (cache && _cache.containsKey(id)) return _cache[id];
    final body = <String, dynamic>{'q': qs};
    if (extra != null) body['extra'] = extra;
    final r = await Api.call<Map<String, dynamic>>('/api/tool/$key', body: body);
    final data = r['data'];
    if (cache) {
      _cache[id] = data;
      if (_cache.length > 60) _cache.remove(_cache.keys.first);
    }
    return data;
  }

  static void clearCache() => _cache.clear();

  /// Bước chuẩn bị (seed, rút bài, gieo đồng xu) → tham số thêm vào query.
  static Future<Map<String, String>> prepare(String toolId, Prep prep, Map<String, String> q) async {
    switch (prep) {
      case Prep.none:
        return {};
      case Prep.seed:
        final r = await fetch('$toolId.seed', {}, cache: false);
        final out = {'s': '${(r as Map)['seed']}'};
        if (toolId == 'boi-bai-tay') {
          // Bộ bài đã được xáo theo seed; rút ngẫu nhiên 3 vị trí úp như người dùng chọn.
          final rnd = Random();
          final picks = <int>{};
          while (picks.length < 3) {
            picks.add(rnd.nextInt(52));
          }
          out['p'] = picks.join(',');
        }
        return out;
      case Prep.tarotDraw:
        final n = q['n'] ?? '3';
        final r = await fetch('tarot.draw', {'n': n}, cache: false);
        return {'n': n, 'c': '${(r as Map)['c']}'};
      case Prep.coinToss:
        final r = await fetch('kinh-dich.toss', {'n': '6'}, cache: false);
        final tosses = ((r as Map)['tosses'] as List).whereType<Map>();
        return {'l': tosses.map((t) => '${t['value']}').join()};
      case Prep.nowTime:
        final n = DateTime.now();
        String p(int x) => x.toString().padLeft(2, '0');
        return {'t': '${n.year}-${p(n.month)}-${p(n.day)}T${p(n.hour)}:${p(n.minute)}'};
    }
  }
}
