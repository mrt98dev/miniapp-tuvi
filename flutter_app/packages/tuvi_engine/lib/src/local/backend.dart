// "Backend" chạy trong app: thay cho backend/src/server.ts (bỏ tài khoản, quản trị, giới hạn tần suất, gọi AI).
// Một người dùng duy nhất trên máy; dữ liệu của họ là [LocalBackend.data] — cùng dạng UserData ở backend/src/db.ts:
//   { profiles: Profile[], activeProfileId, chat: Msg[], homeTools?, usage?, feedback?, onboarded?, prefs?, updatedAt }
// App tự lưu `data` (vd. SharedPreferences) sau mỗi lệnh ghi ([LocalBackend.isWrite]).
import '../catalog.dart';
import '../engine/birth.dart';
import '../engine/birth_input.dart';
import '../engine/chart.dart' show currentLunarYear;
import '../gen/onboard.g.dart' as onboard;
import '../gen/related.g.dart';
import '../js.dart';
import '../lib/ai_context.dart';
import '../lib/greeting.dart';
import '../lib/profile.dart';
import '../onboard.dart' show OnboardError, complete, preview, prefsContext;
import '../prompts.dart';
import '../tongket.dart' as tk;
import '../tools/run.dart';

class LocalApiError implements Exception {
  /// Mã giống HTTP của backend cũ (400 dữ liệu sai, 404 không có, 422 không tính được).
  final int status;
  final String message;
  LocalApiError(this.status, this.message);
  @override
  String toString() => message;
}

/// Yêu cầu AI đã dựng sẵn: system prompt (prompt chung + prompt theo công cụ/nhóm, đã chèn ngữ cảnh tính trên máy)
/// và các tin nhắn (đã kiểm tra như parseRequest ở backend/src/ai.ts).
class AiPrompt {
  final String system;

  /// [{role: 'user'|'assistant', content: String | [{type:'text',text}|{type:'image_url',image_url:{url: data:...}}]}]
  final List<Map<String, dynamic>> messages;

  /// Khóa prompt đã chọn ('tool:x' / 'group:y' / 'default') — để ghi analytics.
  final String scope;
  final bool hasImage;
  const AiPrompt({required this.system, required this.messages, required this.scope, required this.hasImage});
}

class LocalBackend {
  LocalBackend([Map<String, dynamic>? data]) : data = data ?? newUserData();

  /// Dữ liệu người dùng (JSON, sửa tại chỗ).
  final Map<String, dynamic> data;

  static Map<String, dynamic> newUserData() => {
        'profiles': <dynamic>[],
        'activeProfileId': null,
        'chat': <dynamic>[],
        'updatedAt': DateTime.fromMillisecondsSinceEpoch(Clock.nowMs(), isUtc: true).toIso8601String(),
      };

  static bool isWrite(String method) => method != 'GET';

  List<Profile> get profiles => sanitizeProfiles(data['profiles']);
  Profile? get activeProfile {
    final id = data['activeProfileId'];
    for (final p in profiles) {
      if (p.id == id) return p;
    }
    return null;
  }

  /// Xử lý một route như server.ts. [path] có thể kèm query (`/api/me/tong-ket?m=2026-11`).
  /// Trả về đúng JSON mà backend cũ trả (không bọc lỗi: lỗi ném [LocalApiError]).
  Object? handle(String method, String path, [Map<String, dynamic>? body]) {
    final uri = Uri.parse(path);
    final route = '$method ${uri.path}';
    final b = body ?? const <String, dynamic>{};
    if (uri.path.startsWith('/api/tool/') && method == 'POST') return {'data': _tool(uri.path.substring(10), b)};
    switch (route) {
      case 'GET /api/today':
        return _todayInfo();
      case 'GET /api/catalog':
        return {'groups': GROUPS, 'tools': TOOLS, 'homeDefault': tk.HOME_DEFAULT, 'related': RELATED};
      case 'POST /api/birth/check':
        return _checkBirth(b);
      case 'GET /api/onboard/options':
        return {'topics': onboard.TOPICS, 'relationships': onboard.RELATIONSHIPS, 'maxTopics': onboard.MAX_TOPICS};
      case 'POST /api/onboard/preview':
        return preview(b['input']);
      case 'POST /api/me/onboard':
        try {
          complete(data, b);
        } on OnboardError catch (e) {
          throw LocalApiError(400, e.message);
        }
        return {'profiles': data['profiles'], 'activeId': data['activeProfileId']};
      case 'GET /api/me/profiles':
        return {'profiles': data['profiles'], 'activeId': data['activeProfileId']};
      case 'PUT /api/me/profiles':
        final ps = sanitizeProfiles(b['profiles']);
        data['profiles'] = [for (final p in ps) p.toJson()];
        final active = b['activeId'] is String ? b['activeId'] as String : null;
        data['activeProfileId'] = ps.any((p) => p.id == active) ? active : null;
        return {'profiles': data['profiles'], 'activeId': data['activeProfileId']};
      case 'GET /api/me/home':
        return {...tk.homeTools(data), 'today': tk.todayState(data)};
      case 'PUT /api/me/home-tools':
        try {
          tk.setHomeTools(data, b['tools']);
        } on JsError catch (e) {
          throw LocalApiError(400, e.message);
        }
        return tk.homeTools(data);
      case 'POST /api/me/usage':
        return {'ok': tk.recordUsage(data, b['tool'])};
      case 'PUT /api/me/feedback':
        try {
          tk.setFeedback(data, b['date'], b['answer']);
        } on JsError catch (e) {
          throw LocalApiError(400, e.message);
        }
        return {'ok': true, 'today': tk.todayState(data)};
      case 'GET /api/me/tong-ket':
        return tk.tongKet(data, activeProfile, uri.queryParameters['m']);
      case 'GET /api/me/chat':
        return {'messages': data['chat'] ?? <dynamic>[]};
      case 'PUT /api/me/chat':
        final msgs = b['messages'] is List ? b['messages'] as List : const <dynamic>[];
        String cut(Object? v) {
          final s = '$v';
          return s.length > 20000 ? s.substring(0, 20000) : s;
        }

        data['chat'] = [
          for (final m in msgs.length > 40 ? msgs.sublist(msgs.length - 40) : msgs)
            if (m is Map && (m['role'] == 'user' || m['role'] == 'assistant'))
              {
                'role': m['role'],
                'content': m['content'] is String
                    ? cut(m['content'])
                    : [
                        for (final p in (m['content'] is List ? m['content'] as List : const <dynamic>[]))
                          if (p is Map && p['type'] == 'text') {'type': 'text', 'text': cut(p['text'])},
                      ],
              },
        ];
        return {'ok': true};
    }
    throw LocalApiError(404, 'Không tìm thấy: $route');
  }

  /// Thay cho POST /api/ai/chat: kiểm tra yêu cầu như parseRequest (backend/src/ai.ts), tính ngữ cảnh như
  /// resolveAi (server.ts) và dựng system prompt như buildProviderBody với prompt mặc định (prompts.ts).
  /// [request]: {tool, key?, q?, withFamily?, extra?, messages}. Lỗi dữ liệu → [LocalApiError] 400.
  AiPrompt aiPrompt(Map<String, dynamic> request) {
    final r = _parseAi(request);
    final tool = r.tool;
    Map<String, dynamic>? meta;
    for (final t in adminToolsMeta()['tools'] as List) {
      if ((t as Map)['id'] == tool) meta = t.cast<String, dynamic>();
    }
    var context = '';
    if (tool == 'hoi-ai') {
      final active = activeProfile;
      final others = r.withFamily ? profiles.where((p) => p.id != active?.id).toList() : <Profile>[];
      context = [profileContext(active, others), prefsContext(data['prefs'])].where((s) => s.isNotEmpty).join('\n\n');
    } else if (hasHandler(r.key)) {
      context = '${todayContext()}\n\n${toolContext(r.key, makeReq(r.q, activeProfile, profiles, r.extra))}';
    }
    if (context.length > _maxContext) context = context.substring(0, _maxContext);
    final group = meta?['group'] is String && (meta!['group'] as String).isNotEmpty ? meta['group'] as String : null;
    final built = buildSystem(DEFAULT_GLOBAL, DEFAULT_SCOPES, tool, group, PromptVars(
      toolName: '${meta?['title'] ?? tool}',
      context: context.isNotEmpty ? context : '(không có dữ liệu)',
      today: todayVN(),
    ));
    final hasImage = r.messages.any((m) => m['content'] is List && (m['content'] as List).any((p) => (p as Map)['type'] == 'image_url'));
    return AiPrompt(system: built.system, messages: r.messages, scope: built.scope, hasImage: hasImage);
  }

  static const _maxContext = 20000;
  static final _id = RegExp(r'^[a-z0-9-]{1,60}$');
  static final _key = RegExp(r'^[a-z0-9-]{1,60}(\.[a-z0-9-]{1,40})?$');

  /// Port của parseRequest (backend/src/ai.ts).
  static ({String tool, String key, String q, bool withFamily, Map<String, dynamic> extra, List<Map<String, dynamic>> messages}) _parseAi(
      Map<String, dynamic> b) {
    LocalApiError bad(String m) => LocalApiError(400, m);
    final tool = '${b['tool'] ?? ''}';
    if (!_id.hasMatch(tool)) throw bad('Mã công cụ không hợp lệ.');
    final key = b['key'] == null || b['key'] == '' ? tool : '${b['key']}';
    if (!_key.hasMatch(key)) throw bad('Mã dữ liệu không hợp lệ.');
    var q = '${b['q'] ?? ''}'.replaceFirst(RegExp(r'^\?'), '');
    if (q.length > 4000) q = q.substring(0, 4000);
    final extra = b['extra'] is Map ? Map<String, dynamic>.from(b['extra'] as Map) : <String, dynamic>{};
    final raw = b['messages'];
    if (raw is! List || raw.isEmpty) throw bad('Thiếu tin nhắn.');
    if (raw.length > 40) throw bad('Cuộc trò chuyện quá dài, hãy bắt đầu lại.');
    var textLen = 0, images = 0;
    final messages = <Map<String, dynamic>>[];
    for (final m in raw) {
      final role = m is Map ? m['role'] : null;
      if (role != 'user' && role != 'assistant') throw bad('Vai tin nhắn không hợp lệ.');
      final c = (m as Map)['content'];
      if (c is String) {
        textLen += c.length;
        messages.add({'role': role, 'content': c});
        continue;
      }
      if (c is! List || role != 'user') throw bad('Nội dung tin nhắn không hợp lệ.');
      final parts = <Map<String, dynamic>>[];
      for (final p in c) {
        if (p is Map && p['type'] == 'text' && p['text'] is String) {
          textLen += (p['text'] as String).length;
          parts.add({'type': 'text', 'text': p['text']});
          continue;
        }
        final url = p is Map && p['image_url'] is Map ? (p['image_url'] as Map)['url'] : null;
        if (p is Map && p['type'] == 'image_url' && url is String && RegExp(r'^data:image/(jpeg|png|webp);base64,').hasMatch(url)) {
          if (++images > 2) throw bad('Quá nhiều ảnh.');
          if (url.length > 8 * 1024 * 1024) throw bad('Ảnh quá lớn.');
          parts.add({'type': 'image_url', 'image_url': {'url': url}});
          continue;
        }
        throw bad('Phần nội dung không hợp lệ.');
      }
      messages.add({'role': 'user', 'content': parts});
    }
    if (textLen > 60000) throw bad('Tin nhắn quá dài.');
    if (messages.last['role'] != 'user') throw bad('Tin nhắn cuối phải là câu hỏi.');
    return (tool: tool, key: key, q: q, withFamily: b['withFamily'] == true, extra: extra, messages: messages);
  }

  Map<String, dynamic> _todayInfo() {
    final now = Clock.nowVN();
    return {
      'lunarYear': currentLunarYear(),
      'date': '${now.year}-${now.month}-${now.day}',
      'text': todayContext(),
      'greeting': greeting(),
    };
  }

  Map<String, dynamic> _checkBirth(Map<String, dynamic> b) {
    final input = BirthInput.fromJson(b['input']);
    if (input == null) throw LocalApiError(400, 'Thiếu thông tin ngày sinh.');
    try {
      final r = resolveBirth(input);
      return {'ok': true, 'solar': r.solar.toJson(), 'lunar': r.lunar.toJson()};
    } catch (e) {
      return {'ok': false, 'error': e is JsError ? e.message : '$e'};
    }
  }

  Object? _tool(String key, Map<String, dynamic> b) {
    if (!hasHandler(key)) throw LocalApiError(404, 'Công cụ không tồn tại.');
    final extra = b['extra'] is Map ? Map<String, dynamic>.from(b['extra'] as Map) : <String, dynamic>{};
    final q = '${b['q'] ?? ''}';
    try {
      return runTool(key, makeReq(q.length > 4000 ? q.substring(0, 4000) : q, activeProfile, profiles, extra));
    } on ToolInputError catch (e) {
      throw LocalApiError(400, e.message);
    } on JsError catch (e) {
      throw LocalApiError(422, e.message.isEmpty ? 'Không tính được với dữ liệu này.' : e.message);
    }
  }
}
