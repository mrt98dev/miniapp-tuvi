// Port của backend/src/lib/textify.ts: chuyển kết quả JSON thành văn bản dòng làm ngữ cảnh AI.
import '../js.dart';

const _max = 20000;

void _walk(Object? v, String key, int depth, List<String> out) {
  if (out.join('\n').length > _max) return;
  final pad = '  ' * depth;
  final label = key.isNotEmpty ? '$key: ' : '';
  if (v == null || v == '' || v is Function) return;
  if (v is num) return out.add('$pad$label${fmtNum(v)}');
  if (v is String || v is bool) return out.add('$pad$label$v');
  if (v is DateTime) return out.add('$pad$label${v.toIso8601String().substring(0, 10)}');
  if (v is List) {
    if (v.every((x) => x == null || x is! Map && x is! List)) {
      if (v.isNotEmpty) out.add('$pad$label${v.map((x) => x == null ? '' : (x is num ? fmtNum(x) : '$x')).join(', ')}');
      return;
    }
    if (key.isNotEmpty) out.add('$pad$key:');
    for (var i = 0; i < v.length; i++) {
      _walk(v[i], '${i + 1}', depth + (key.isNotEmpty ? 1 : 0), out);
    }
    return;
  }
  if (v is Map) {
    if (key.isNotEmpty) out.add('$pad$key:');
    for (final e in v.entries) {
      _walk(e.value, '${e.key}', depth + (key.isNotEmpty ? 1 : 0), out);
    }
  }
}

String textify(Object? v) {
  final out = <String>[];
  _walk(v, '', 0, out);
  final s = out.join('\n');
  return s.length > _max ? s.substring(0, _max) : s;
}
