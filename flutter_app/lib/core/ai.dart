// Hỏi AI: ngữ cảnh (kết quả công cụ, hồ sơ, hôm nay) và system prompt được dựng TRÊN MÁY bởi tuvi_engine
// (giống backend cũ), rồi gửi tới Gemini qua Firebase AI Logic — không cần máy chủ riêng, không lộ API key.
// Nên bật Firebase App Check để chặn gọi trái phép (xem README).
import 'dart:async';
import 'dart:convert';

import 'package:firebase_ai/firebase_ai.dart';
import 'package:tuvi_engine/tuvi_engine.dart';

import '../config.dart';
import '../services/firebase_setup.dart';
import 'api.dart';

class ChatMessage {
  final String role; // 'user' | 'assistant'
  /// Chuỗi, hoặc danh sách phần nội dung [{type:'text',text}, {type:'image_url',image_url:{url}}].
  final Object content;
  ChatMessage(this.role, this.content);

  factory ChatMessage.fromJson(Map<String, dynamic> j) => ChatMessage('${j['role']}', j['content'] ?? '');
  Map<String, dynamic> toJson() => {'role': role, 'content': content};

  String get text {
    final c = content;
    if (c is String) return c;
    if (c is List) {
      return c.whereType<Map>().where((p) => p['type'] == 'text').map((p) => '${p['text']}').join('\n');
    }
    return '';
  }

  bool get hasImage => content is List && (content as List).whereType<Map>().any((p) => p['type'] == 'image_url');

  /// Bản không có ảnh (để lưu lại).
  ChatMessage slim() => content is List ? ChatMessage(role, [for (final p in (content as List).whereType<Map>()) if (p['type'] == 'text') p]) : this;
}

class AiMeta {
  final String tool;
  final String? key, q;
  final bool withFamily;
  final Map<String, dynamic>? extra;
  const AiMeta({required this.tool, this.key, this.q, this.withFamily = false, this.extra});
  Map<String, dynamic> toJson() => {
        'tool': tool,
        if (key != null) 'key': key,
        if (q != null) 'q': q,
        if (withFamily) 'withFamily': true,
        if (extra != null) 'extra': extra,
      };
}

/// Một lần hỏi có thể hủy giữa chừng.
class ChatRequest {
  bool _cancelled = false;
  StreamSubscription<GenerateContentResponse>? _sub;
  bool get cancelled => _cancelled;
  void cancel() {
    _cancelled = true;
    _sub?.cancel();
  }

  static Content _content(Map<String, dynamic> m) {
    final role = m['role'] == 'assistant' ? 'model' : 'user';
    final c = m['content'];
    if (c is String) return Content(role, [TextPart(c)]);
    final parts = <Part>[];
    for (final p in (c as List).whereType<Map>()) {
      if (p['type'] == 'text') {
        parts.add(TextPart('${p['text']}'));
      } else if (p['type'] == 'image_url') {
        final url = '${(p['image_url'] as Map)['url']}';
        final m = RegExp(r'^data:(image/(?:jpeg|png|webp));base64,(.*)$', dotAll: true).firstMatch(url);
        if (m != null) parts.add(InlineDataPart(m.group(1)!, base64Decode(m.group(2)!)));
      }
    }
    return Content(role, parts);
  }

  Future<String> send(AiMeta meta, List<ChatMessage> messages, {void Function(String token)? onToken}) async {
    if (!FirebaseSetup.enabled) throw ApiError(503, 'Chưa cấu hình Firebase nên chưa dùng được AI luận giải.');
    // Dựng system prompt + kiểm tra tin nhắn trên máy (giống /api/ai/chat của backend cũ).
    final AiPrompt prompt;
    try {
      prompt = Api.local.aiPrompt({...meta.toJson(), 'messages': messages.map((m) => m.toJson()).toList()});
    } on LocalApiError catch (e) {
      throw ApiError(400, '$e');
    }
    final model = FirebaseAI.googleAI().generativeModel(
      model: RemoteFlags.aiModel.isNotEmpty ? RemoteFlags.aiModel : AppConfig.aiModel,
      systemInstruction: Content.system(prompt.system),
      generationConfig: GenerationConfig(temperature: RemoteFlags.aiTemperature, maxOutputTokens: RemoteFlags.aiMaxTokens),
    );
    final contents = [for (final m in prompt.messages) _content(m)];
    final full = StringBuffer();
    final done = Completer<void>();
    try {
      _sub = model.generateContentStream(contents).listen(
        (r) {
          final t = r.text;
          if (t != null && t.isNotEmpty) {
            full.write(t);
            onToken?.call(t);
          }
        },
        onError: (Object e) {
          if (!done.isCompleted) done.completeError(e);
        },
        onDone: () {
          if (!done.isCompleted) done.complete();
        },
        cancelOnError: true,
      );
      await done.future;
    } catch (e) {
      if (_cancelled) return full.toString();
      throw ApiError(502, _friendly(e));
    }
    return full.toString();
  }

  static String _friendly(Object e) {
    final s = '$e';
    if (s.contains('quota') || s.contains('429') || s.contains('RESOURCE_EXHAUSTED')) return 'AI đang quá tải, vui lòng thử lại sau ít phút.';
    if (s.contains('SAFETY') || s.contains('blocked')) return 'AI không trả lời câu hỏi này. Bạn thử hỏi cách khác nhé.';
    if (s.contains('SocketException') || s.contains('network') || s.contains('Failed host lookup')) {
      return 'Không kết nối được AI, kiểm tra mạng và thử lại.';
    }
    return 'AI đang bận, vui lòng thử lại sau.';
  }
}
