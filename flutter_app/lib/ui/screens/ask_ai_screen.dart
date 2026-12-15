import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/ai.dart';
import '../../core/app_state.dart';
import '../../core/profiles.dart';
import '../theme.dart';
import '../widgets/ai_chat.dart';
import '../widgets/common.dart';
import 'home_screen.dart';

/// Hỏi AI tự do: lấy hồ sơ đang chọn (+ người thân nếu bật) làm ngữ cảnh (dựng trên máy). Cuộc hỏi lưu trên máy.
class AskAiScreen extends StatefulWidget {
  /// Câu hỏi gửi từ trang chủ (tự gửi khi mở).
  final ValueNotifier<String?> pending;
  const AskAiScreen({super.key, required this.pending});
  @override
  State<AskAiScreen> createState() => _AskAiScreenState();
}

class _AskAiScreenState extends State<AskAiScreen> {
  bool _family = false;
  late final ChatController c = ChatController(() => AiMeta(tool: 'hoi-ai', withFamily: _family), saved: true);
  final _scroll = ScrollController();

  @override
  void initState() {
    super.initState();
    c.addListener(_changed);
    widget.pending.addListener(_takePending);
    c.load().then((_) => _takePending());
  }

  void _changed() {
    setState(() {});
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
    });
  }

  void _takePending() {
    final q = widget.pending.value;
    if (q == null || !c.loaded || !mounted) return;
    widget.pending.value = null;
    c.send(context, q);
  }

  @override
  void dispose() {
    widget.pending.removeListener(_takePending);
    c.removeListener(_changed);
    c.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    context.watch<AppState>(); // vẽ lại khi đổi hồ sơ
    final p = context.pal;
    final prof = Profiles.active;
    return Column(children: [
      Expanded(
        child: ListView(controller: _scroll, padding: const EdgeInsets.fromLTRB(14, 8, 14, 8), children: [
          SectionCard(children: [
            Text(prof == null ? 'Chưa chọn hồ sơ — AI sẽ trả lời chung.' : 'Đang hỏi theo hồ sơ: ${prof.name} (${prof.toBirthInput().summary()})', style: const TextStyle(fontSize: 13)),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              dense: true,
              value: _family,
              title: const Text('Kèm hồ sơ người thân'),
              onChanged: (v) => setState(() => _family = v),
            ),
            if (c.messages.isNotEmpty) Align(alignment: Alignment.centerRight, child: TextButton(onPressed: c.streaming ? null : c.reset, child: const Text('Cuộc hỏi mới'))),
          ]),
          kGap,
          if (!c.loaded) const LinearProgressIndicator(minHeight: 2),
          for (final m in c.messages) ChatBubble(m),
          if (c.streaming) ChatBubble(ChatMessage('assistant', ''), textOverride: c.partial),
          if (c.error != null) Text(c.error!, style: TextStyle(color: p.bad)),
        ]),
      ),
      Container(
        padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
        decoration: BoxDecoration(color: p.surface, border: Border(top: BorderSide(color: p.line.withOpacity(.6)))),
        child: ChatComposer(c: c, suggestions: kSampleQuestions, hint: 'Hỏi điều bạn quan tâm…'),
      ),
    ]);
  }
}
