// Port của backend/src/tools/run.ts: chạy handler công cụ và dựng ngữ cảnh AI.
import '../engine/birth_input.dart';
import '../js.dart';
import '../lib/params.dart';
import '../lib/profile.dart';
import '../lib/textify.dart';
import 'index.dart';
import 'types.dart';

export 'types.dart' show ToolInputError, ToolReq;

const _chi = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const _gio = [
  '23:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59', '07:00–08:59', '09:00–10:59',
  '11:00–12:59', '13:00–14:59', '15:00–16:59', '17:00–18:59', '19:00–20:59', '21:00–22:59',
];

ToolReq makeReq(String qs, Profile? profile, List<Profile> profiles, [Map<String, dynamic> extra = const {}]) {
  final q = Q.parse(qs.startsWith('?') ? qs.substring(1) : qs);
  return ToolReq(q: q, input: decodeQ(q), profile: profile, profiles: profiles, extra: extra);
}

bool hasHandler(String key) => handlers.containsKey(key);

Object? runTool(String key, ToolReq req) {
  final h = handlers[key];
  if (h == null) throw ToolInputError('Công cụ không tồn tại.');
  return h.run(req);
}

String inputSummary(BirthInput i) {
  final d = '${i.day}/${i.month}${i.leapMonth == true ? ' nhuận' : ''}/${i.year}${i.calendar == 'lunar' ? ' (âm lịch)' : ''}';
  final h = i.hour != null
      ? ', ${pad2(i.hour!)}:${pad2(i.minute ?? 0)}'
      : (i.hourChi != null && i.hourChi! >= 0 ? ', giờ ${_chi[i.hourChi!]} (${_gio[i.hourChi!]})' : '');
  return '${i.name != null && i.name!.isNotEmpty ? '${i.name} · ' : ''}${i.gender == 'nam' ? 'Nam' : 'Nữ'} · $d$h';
}

/// Ngữ cảnh AI cho một công cụ: tính lại kết quả từ query rồi chuyển thành văn bản.
String toolContext(String key, ToolReq req) {
  final h = handlers[key];
  if (h == null) return '';
  final head = req.input != null ? 'Thông tin nhập: ${inputSummary(req.input!)}\n\n' : '';
  try {
    final r = h.run(req);
    return head + (h.context != null ? h.context!(r, req) : textify(r));
  } on ToolInputError {
    return head;
  }
}
