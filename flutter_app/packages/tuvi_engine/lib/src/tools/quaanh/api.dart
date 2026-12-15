// Port của backend/src/tools/quaanh/api.ts: kiến thức tham khảo và lời dặn AI (ngữ cảnh) cho nhóm "Xem bói qua ảnh".
import '../../js.dart';
import '../types.dart';
import 'data.dart';

String _qGender(Q q) => q.get('g') == 'nu' ? 'nu' : 'nam';

/// Các vị trí nốt ruồi đã chọn: q `ids=a,b,c` (bỏ id không tồn tại).
List<MoleEntry> _pickedMoles(ToolReq req) {
  final ids = (req.q.get('ids') ?? '').split(',').where((s) => s.isNotEmpty).toSet();
  return [for (final m in ALL_MOLES) if (ids.contains((m as Map)['id'])) m as MoleEntry];
}

List<Map<String, dynamic>> _withTone(List<dynamic> xs) => [
      for (final m in xs) {...(m as Map<String, dynamic>), 'toneLabel': TONE_LABEL[m['tone']]},
    ];

String _slice(String s, int n) => s.length > n ? s.substring(0, n) : s;

final Map<String, ToolHandler> handlers = {
  // q: hand=trai|phai.
  'chi-tay': ToolHandler(
    (_) => {'lines': PALM_LINES, 'shapes': PALM_SHAPES, 'mounts': PALM_MOUNTS},
    context: (_, req) => palmPrompt(req.q.get('hand') == 'phai' ? 'phai' : 'trai'),
  ),
  'nhan-tuong': ToolHandler((_) => {'knowledge': FACE_KNOWLEDGE}, context: (_, __) => facePrompt()),
  // q: g=nam|nu, ids=<id,...>, img=1 khi có ảnh.
  'xem-not-ruoi': ToolHandler(
    (_) => {
      'face': _withTone(FACE_MOLES),
      'body': _withTone(BODY_MOLES),
      // Mọi vị trí (tên vị trí cơ thể có hậu tố "(cơ thể)"), để hiện phần ý nghĩa.
      'all': _withTone(ALL_MOLES),
      'notes': MOLE_NOTES,
    },
    context: (_, req) => molePrompt(_pickedMoles(req), _qGender(req.q), req.q.get('img') == '1'),
  ),
  // q: ten=<họ tên, không bắt buộc>.
  'xem-chu-ky': ToolHandler(
    (_) => {'tips': SIGNATURE_TIPS},
    context: (_, req) => signaturePrompt(_slice((req.q.get('ten') ?? '').trim(), 80)),
  ),
};
