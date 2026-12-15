// Port của backend/src/tools/canxuong/api.ts: cân xương tính số.
import '../types.dart';
import 'data.dart';
import 'engine.dart';

final Map<String, ToolHandler> handlers = {
  'can-xuong': ToolHandler(
    (req) {
      final r = canXuong(needInput(req));
      return {
        'total': r.total,
        'totalText': formatLuong(r.total),
        'tier': tierOf(r.total),
        // Vị trí trên thang, 0–100.
        'pct': ((r.total - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100,
        'scaleMin': formatLuong(SCALE_MIN),
        'scaleMax': formatLuong(SCALE_MAX),
        'parts': [for (final p in r.parts) {'label': p.label, 'detail': p.detail, 'weight': formatLuong(p.chi)}],
        'notes': r.notes,
        'reading': canXuongText(r.total),
      };
    },
    context: (res, _) {
      final r = res as Map<String, dynamic>;
      final reading = r['reading'] as Map?;
      return [
        'Cân xương: ${r['totalText']} (${(r['tier'] as Map)['label']}).',
        ...(r['parts'] as List).map((p) => '- ${p['label']}: ${p['detail']} → ${p['weight']}'),
        reading != null ? 'Lời thơ/giải: ${reading['title']}. ${reading['text']}' : '',
      ].where((l) => l.isNotEmpty).join('\n');
    },
  ),
};
