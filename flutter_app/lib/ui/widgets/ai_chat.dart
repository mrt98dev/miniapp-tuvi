import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:image_picker/image_picker.dart';

import '../../core/ai.dart';
import '../../core/api.dart';
import '../../services/ads.dart';
import '../../services/analytics.dart';
import '../theme.dart';
import 'common.dart';

/// Hội thoại với AI (Gemini qua Firebase); saved = lưu/khôi phục cuộc hỏi trên máy (trang Hỏi AI).
class ChatController extends ChangeNotifier {
  final AiMeta Function() meta;
  final bool saved;
  ChatController(this.meta, {this.saved = false});

  final List<ChatMessage> messages = [];
  String partial = '';
  bool streaming = false, loaded = false;
  String? error;
  ChatRequest? _req;

  Future<void> load() async {
    if (!saved) {
      loaded = true;
      return notifyListeners();
    }
    try {
      final r = await Api.call<Map<String, dynamic>>('/api/me/chat');
      if (messages.isEmpty) {
        messages.addAll([for (final m in (r['messages'] as List? ?? []).whereType<Map>()) ChatMessage.fromJson(Map<String, dynamic>.from(m))]);
      }
    } catch (_) {}
    loaded = true;
    notifyListeners();
  }

  void _persist() {
    if (!saved) return;
    Api.call('/api/me/chat', method: 'PUT', body: {'messages': messages.map((m) => m.slim().toJson()).toList()}).catchError((_) => null);
  }

  /// Kiểm tra lượt hỏi miễn phí; hết thì mời xem quảng cáo có thưởng.
  Future<bool> _quota(BuildContext context) async {
    final left = Ads.aiFreeLeft();
    if (left == null || left > 0) return true;
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Hết lượt hỏi miễn phí hôm nay'),
        content: const Text('Xem một quảng cáo ngắn để mở thêm 3 lượt hỏi AI.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Để sau')),
          FilledButton(onPressed: () => Navigator.pop(c, true), child: const Text('Xem quảng cáo')),
        ],
      ),
    );
    if (ok != true) return false;
    return Ads.showRewardedForAi();
  }

  Future<void> send(BuildContext context, Object content) async {
    if (streaming) return;
    if (!await _quota(context)) return;
    final history = [...messages, ChatMessage('user', content)];
    messages.add(history.last);
    error = null;
    partial = '';
    streaming = true;
    notifyListeners();
    final req = ChatRequest();
    _req = req;
    final full = StringBuffer();
    Analytics.log('ai_ask', {'tool': meta().tool});
    try {
      final result = await req.send(meta(), history, onToken: (t) {
        full.write(t);
        partial = full.toString();
        notifyListeners();
      });
      final text = full.isNotEmpty ? full.toString() : result;
      if (text.isNotEmpty || !req.cancelled) messages.add(ChatMessage('assistant', text));
      Ads.countAiQuestion();
      _persist();
    } catch (e) {
      if (req.cancelled) {
        if (full.isNotEmpty) messages.add(ChatMessage('assistant', full.toString()));
      } else {
        error = '$e';
        messages.removeLast();
      }
    } finally {
      partial = '';
      streaming = false;
      _req = null;
      notifyListeners();
    }
  }

  void stop() => _req?.cancel();

  void reset() {
    _req?.cancel();
    messages.clear();
    error = null;
    _persist();
    notifyListeners();
  }

  @override
  void dispose() {
    _req?.cancel();
    super.dispose();
  }
}

/// Bong bóng tin nhắn.
class ChatBubble extends StatelessWidget {
  final ChatMessage m;
  final String? textOverride;
  const ChatBubble(this.m, {super.key, this.textOverride});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final me = m.role == 'user';
    final text = textOverride ?? m.text;
    return Align(
      alignment: me ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * (me ? .8 : .92)),
        decoration: BoxDecoration(
          color: me ? p.brand : p.surface2,
          borderRadius: BorderRadius.circular(14).copyWith(bottomRight: me ? const Radius.circular(4) : null, bottomLeft: me ? null : const Radius.circular(4)),
        ),
        child: me
            ? Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                if (m.hasImage) Text('🖼 Đã gửi ảnh', style: TextStyle(color: p.brandInk.withOpacity(.8), fontSize: 12)),
                Text(text, style: TextStyle(color: p.brandInk, height: 1.4)),
              ])
            : MarkdownBody(
                data: text.isEmpty ? '…' : text,
                selectable: true,
                styleSheet: MarkdownStyleSheet.fromTheme(Theme.of(context)).copyWith(p: TextStyle(color: p.ink, height: 1.5, fontSize: 14.5)),
              ),
      ),
    );
  }
}

/// Ô nhập câu hỏi + gợi ý.
class ChatComposer extends StatefulWidget {
  final ChatController c;
  final List<String> suggestions;
  final String hint;
  final Future<Object> Function(String text)? build; // dựng nội dung (vd. kèm ảnh)
  const ChatComposer({super.key, required this.c, this.suggestions = const [], this.hint = 'Hỏi thêm…', this.build});
  @override
  State<ChatComposer> createState() => _ChatComposerState();
}

class _ChatComposerState extends State<ChatComposer> {
  final _t = TextEditingController();

  Future<void> _send(String text) async {
    final s = text.trim();
    if (s.isEmpty) return;
    _t.clear();
    final content = widget.build != null ? await widget.build!(s) : s;
    if (!mounted) return;
    await widget.c.send(context, content);
  }

  @override
  void dispose() {
    _t.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = widget.c;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (c.messages.isEmpty && widget.suggestions.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Wrap(spacing: 6, runSpacing: 6, children: [
            for (final s in widget.suggestions) ActionChip(label: Text(s), onPressed: c.streaming ? null : () => _send(s)),
          ]),
        ),
      Row(children: [
        Expanded(
          child: TextField(
            controller: _t,
            minLines: 1,
            maxLines: 4,
            textInputAction: TextInputAction.send,
            onSubmitted: _send,
            decoration: InputDecoration(hintText: widget.hint),
          ),
        ),
        const SizedBox(width: 8),
        c.streaming
            ? IconButton.filledTonal(onPressed: c.stop, icon: const Icon(Icons.stop_rounded), tooltip: 'Dừng')
            : IconButton.filled(onPressed: () => _send(_t.text), icon: const Icon(Icons.send_rounded), tooltip: 'Gửi'),
      ]),
    ]);
  }
}

/// Chọn ảnh, thu nhỏ (cạnh dài ≤ 1280px, JPEG 85%) và trả về data URL để gửi cho AI.
Future<String?> pickImageDataUrl(BuildContext context) async {
  final src = await showModalBottomSheet<ImageSource>(
    context: context,
    builder: (c) => SafeArea(
      child: Wrap(children: [
        ListTile(leading: const Icon(Icons.photo_camera_outlined), title: const Text('Chụp ảnh'), onTap: () => Navigator.pop(c, ImageSource.camera)),
        ListTile(leading: const Icon(Icons.photo_library_outlined), title: const Text('Chọn từ thư viện'), onTap: () => Navigator.pop(c, ImageSource.gallery)),
      ]),
    ),
  );
  if (src == null) return null;
  final f = await ImagePicker().pickImage(source: src, maxWidth: 1280, maxHeight: 1280, imageQuality: 85);
  if (f == null) return null;
  final bytes = await f.readAsBytes();
  final mime = f.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
  return 'data:$mime;base64,${base64Encode(bytes)}';
}

/// Khung "AI luận giải" dưới kết quả công cụ. Engine trên máy tự tính lại kết quả từ key + q làm ngữ cảnh.
class AiReading extends StatefulWidget {
  final String toolId, toolName;
  final String? dataKey, query;
  final Map<String, dynamic>? extra;
  final List<String> suggestions;
  final bool imageRequired, imageOptional;
  final String? imageHint;
  const AiReading({
    super.key,
    required this.toolId,
    required this.toolName,
    this.dataKey,
    this.query,
    this.extra,
    this.suggestions = const [],
    this.imageRequired = false,
    this.imageOptional = false,
    this.imageHint,
  });
  @override
  State<AiReading> createState() => _AiReadingState();
}

class _AiReadingState extends State<AiReading> {
  late final ChatController c;
  String? _image;

  @override
  void initState() {
    super.initState();
    c = ChatController(() {
      var q = widget.query;
      if (_image != null && widget.toolId == 'xem-not-ruoi') q = [if (q != null && q.isNotEmpty) q, 'img=1'].join('&');
      return AiMeta(tool: widget.toolId, key: widget.dataKey, q: q, extra: widget.extra);
    });
    c.addListener(_on);
  }

  void _on() => setState(() {});

  @override
  void dispose() {
    c.removeListener(_on);
    c.dispose();
    super.dispose();
  }

  /// Tin nhắn đầu tiên theo mẫu của mini-app; công cụ xem ảnh kèm ảnh.
  Future<Object> _compose(String text, {bool first = false}) async {
    final ask = first
        ? (text.isEmpty ? 'Hãy luận giải chi tiết kết quả trên cho tôi.' : 'Câu hỏi của tôi: "$text". Hãy luận giải kết quả trên để trả lời câu hỏi này.')
        : text;
    if (c.messages.isEmpty && _image != null) {
      return [
        {'type': 'text', 'text': ask},
        {'type': 'image_url', 'image_url': {'url': _image}},
      ];
    }
    return ask;
  }

  bool get _hasImageMode => widget.imageRequired || widget.imageOptional;

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return SectionCard(
      title: '✨ AI luận giải',
      trailing: c.messages.isNotEmpty && !c.streaming ? TextButton(onPressed: c.reset, child: const Text('Hỏi lại')) : null,
      children: [
        ...[
          if (_hasImageMode && c.messages.isEmpty) ...[
            if (widget.imageHint != null) MutedText(widget.imageHint!),
            const SizedBox(height: 8),
            Row(children: [
              OutlinedButton.icon(
                icon: const Icon(Icons.add_a_photo_outlined),
                label: Text(_image == null ? 'Chọn ảnh' : 'Đổi ảnh'),
                onPressed: () async {
                  final img = await pickImageDataUrl(context);
                  if (img != null) setState(() => _image = img);
                },
              ),
              const SizedBox(width: 10),
              if (_image != null) Text('Đã chọn ảnh ✓', style: TextStyle(color: p.good, fontWeight: FontWeight.w600)),
            ]),
            const SizedBox(height: 8),
          ],
          for (final m in c.messages) ChatBubble(m),
          if (c.streaming) ChatBubble(ChatMessage('assistant', ''), textOverride: c.partial),
          if (c.error != null) Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(c.error!, style: TextStyle(color: p.bad))),
          if (c.messages.isEmpty && !c.streaming) ...[
            FilledButton.icon(
              icon: const Icon(Icons.auto_awesome),
              label: const Text('Luận giải chi tiết'),
              onPressed: widget.imageRequired && _image == null
                  ? null
                  : () async {
                      final content = await _compose('', first: true);
                      if (context.mounted) await c.send(context, content);
                    },
            ),
            const SizedBox(height: 10),
          ],
          ChatComposer(
            c: c,
            suggestions: widget.suggestions,
            hint: c.messages.isEmpty ? 'Hoặc hỏi điều bạn quan tâm…' : 'Hỏi thêm…',
            build: (t) => _compose(t, first: c.messages.isEmpty),
          ),
          if (Ads.aiFreeLeft() != null)
            Padding(padding: const EdgeInsets.only(top: 6), child: MutedText('Còn ${Ads.aiFreeLeft()} lượt hỏi miễn phí hôm nay.', size: 12)),
        ],
      ],
    );
  }
}
