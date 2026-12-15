import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/api.dart';
import '../../core/app_state.dart';
import '../../core/birth_input.dart';
import '../../core/catalog.dart';
import '../../core/profiles.dart';
import '../../core/tools_api.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'custom_views.dart';
import 'tool_screen.dart';

const kSampleQuestions = [
  'Năm nay tôi có nên đổi việc?',
  'Tình duyên của tôi sắp tới thế nào?',
  'Tháng này nên chú ý điều gì về tiền bạc?',
  'Ngày nào trong tuần hợp để ký hợp đồng?',
  'Tôi hợp với nghề nghiệp nào?',
];

class HomeScreen extends StatefulWidget {
  final void Function(String question) onAsk;
  const HomeScreen({super.key, required this.onAsk});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  Map<String, dynamic>? _home;
  int _loadedFor = -1;
  final _ask = TextEditingController();

  @override
  void dispose() {
    _ask.dispose();
    super.dispose();
  }

  Future<void> _loadHome(AppState app) async {
    _loadedFor = app.profilesVersion;
    try {
      final r = await Api.call<Map<String, dynamic>>('/api/me/home');
      if (mounted) setState(() => _home = r);
    } catch (_) {
      if (mounted) setState(() => _home = {'tools': app.catalog.homeDefault, 'custom': false, 'today': null});
    }
  }

  Future<void> _saveTools(AppState app, List<String>? tools) async {
    try {
      final r = await Api.call<Map<String, dynamic>>('/api/me/home-tools', method: 'PUT', body: {'tools': tools});
      if (mounted) setState(() => _home = {...?_home, ...r});
    } catch (e) {
      if (mounted) toast(context, '$e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final key = app.profilesVersion;
    if (key != _loadedFor && app.ready) WidgetsBinding.instance.addPostFrameCallback((_) => _loadHome(app));
    final today = _home?['today'];
    return RefreshIndicator(
      onRefresh: () async {
        ToolsApi.clearCache();
        await _loadHome(app);
        app.profilesChanged();
      },
      child: ListView(padding: const EdgeInsets.fromLTRB(14, 4, 14, 24), children: [
        _Greeting(app),
        if (today is Map && (today['ask'] == true || today['answer'] != null)) ...[
          _EveningCard(
            today: Map<String, dynamic>.from(today),
            onAnswered: (t) => setState(() => _home = {...?_home, 'today': t}),
          ),
          kGap,
        ],
        Van7Ngay(key: ValueKey('v7-$key')),
        kGap,
        SapToi(key: ValueKey('st-$key')),
        kGap,
        _hero(context),
        kGap,
        _Suggested(
          tools: [for (final x in (_home?['tools'] as List? ?? [])) '$x'],
          custom: _home?['custom'] == true,
          onSave: (l) => _saveTools(app, l),
        ),
        kGap,
        const _History(),
        const MutedText('Tử Vi là di sản văn hóa để tham khảo, chiêm nghiệm — không thay thế quyết định của chính bạn.', size: 12, align: TextAlign.center),
      ]),
    );
  }

  Widget _hero(BuildContext context) {
    final p = context.pal;
    void go(String q) {
      if (q.trim().isEmpty) return;
      _ask.clear();
      widget.onAsk(q.trim());
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(colors: [p.brand, Color.lerp(p.brand, Colors.black, .35)!], begin: Alignment.topLeft, end: Alignment.bottomRight),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Khám phá vận mệnh cùng AI', style: TextStyle(color: p.brandInk, fontSize: 18, fontWeight: FontWeight.w900)),
        const SizedBox(height: 4),
        Text(
          'Hỏi bằng lời của bạn — AI đọc hồ sơ, kết hợp tử vi, bát tự, thần số học, xem ngày để trả lời.',
          style: TextStyle(color: p.brandInk.withOpacity(.85), fontSize: 13, height: 1.4),
        ),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(
            child: TextField(
              controller: _ask,
              textInputAction: TextInputAction.send,
              onSubmitted: go,
              decoration: const InputDecoration(hintText: 'Ví dụ: Năm nay tôi có nên đổi việc?'),
            ),
          ),
          const SizedBox(width: 8),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: p.gold, foregroundColor: Colors.white),
            onPressed: () => go(_ask.text),
            child: const Text('Hỏi'),
          ),
        ]),
        const SizedBox(height: 10),
        Wrap(spacing: 6, runSpacing: 6, children: [
          for (final s in kSampleQuestions.take(4))
            ActionChip(
              label: Text(s, style: TextStyle(color: p.brandInk, fontSize: 12)),
              backgroundColor: Colors.white.withOpacity(.12),
              side: BorderSide(color: Colors.white.withOpacity(.25)),
              onPressed: () => go(s),
            ),
        ]),
      ]),
    );
  }
}

/// Lời chào: thứ/ngày, "Chào buổi …, tên", ngày âm lịch (chữ tính trên máy).
class _Greeting extends StatelessWidget {
  final AppState app;
  const _Greeting(this.app);
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final g = app.today?.greeting;
    final prof = Profiles.active;
    final name = ((prof?.relation == 'Bản thân' ? prof?.name : '') ?? '').trim();
    final first = name.isEmpty ? '' : name.split(RegExp(r'\s+')).last;
    return Padding(
      padding: const EdgeInsets.fromLTRB(2, 6, 2, 14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('${g?['date'] ?? ''}'.toUpperCase(), style: TextStyle(fontSize: 12, letterSpacing: 1, color: p.gold, fontWeight: FontWeight.w800)),
        Text('${g?['hello'] ?? 'Xin chào'}${first.isEmpty ? '' : ', $first'}', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: p.ink)),
        if (g?['lunar'] != null) MutedText('${g!['lunar']}'),
      ]),
    );
  }
}

/// Hỏi buổi tối: vận hôm nay có đúng không (dữ liệu cho Tổng kết).
class _EveningCard extends StatefulWidget {
  final Map<String, dynamic> today;
  final void Function(Map<String, dynamic> today) onAnswered;
  const _EveningCard({required this.today, required this.onAnswered});
  @override
  State<_EveningCard> createState() => _EveningCardState();
}

class _EveningCardState extends State<_EveningCard> {
  bool _busy = false;
  @override
  Widget build(BuildContext context) {
    if (widget.today['answer'] != null) {
      return const SectionCard(children: [Text('✓ Đã ghi nhận. Xem lại cả tháng ở tab Tổng kết.')]);
    }
    Future<void> answer(String a) async {
      setState(() => _busy = true);
      try {
        final r = await Api.call<Map<String, dynamic>>('/api/me/feedback', method: 'PUT', body: {'date': widget.today['iso'], 'answer': a});
        widget.onAnswered(Map<String, dynamic>.from(r['today']));
      } catch (e) {
        if (mounted) toast(context, '$e');
      } finally {
        if (mounted) setState(() => _busy = false);
      }
    }

    return SectionCard(children: [
      const Text('Vận hôm nay có đúng với bạn không?', style: TextStyle(fontWeight: FontWeight.w800)),
      const MutedText('Trả lời mỗi tối để cuối tháng biết loại ngày nào hợp với bạn.'),
      const SizedBox(height: 8),
      Row(children: [
        for (final (a, l) in const [('dung', 'Đúng'), ('mot-phan', 'Một phần'), ('chua', 'Chưa đúng')])
          Expanded(child: Padding(padding: const EdgeInsets.symmetric(horizontal: 3), child: OutlinedButton(onPressed: _busy ? null : () => answer(a), child: Text(l)))),
      ]),
    ]);
  }
}

/// Vận 7 ngày tới theo hồ sơ đang chọn (key `van-7-ngay`).
class Van7Ngay extends StatefulWidget {
  const Van7Ngay({super.key});
  @override
  State<Van7Ngay> createState() => _Van7NgayState();
}

class _Van7NgayState extends State<Van7Ngay> {
  late final Future<dynamic> _f = ToolsApi.fetch('van-7-ngay', {'p': Profiles.activeId ?? ''});
  int? _sel;

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return FutureBuilder(
      future: _f,
      builder: (context, s) {
        if (s.hasError) return const SizedBox.shrink();
        if (!s.hasData) return const SectionCard(title: 'Vận 7 ngày tới', children: [LinearProgressIndicator(minHeight: 2)]);
        final d = Map<String, dynamic>.from(s.data as Map);
        final days = maps(d['days']);
        if (days.isEmpty) return const SizedBox.shrink();
        final sel = _sel ?? 0;
        final day = days[sel < days.length ? sel : 0];
        return SectionCard(
          title: 'Vận 7 ngày tới',
          trailing: d['tuoi'] is String ? MutedText(d['tuoi'], size: 12) : null,
          children: [
            if (d['personal'] != true) const MutedText('Thêm hồ sơ ở tab Hồ sơ để xem vận theo tuổi của bạn.', size: 12),
            SizedBox(
              height: 112,
              child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                for (final (i, x) in days.indexed)
                  Expanded(
                    child: GestureDetector(
                      onTap: () => setState(() => _sel = i),
                      child: Column(mainAxisAlignment: MainAxisAlignment.end, children: [
                        Text('${x['score']}', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: p.score((x['score'] as num?) ?? 50))),
                        const SizedBox(height: 2),
                        Container(
                          height: 60 * (((x['score'] as num?) ?? 50) / 100).clamp(.12, 1.0).toDouble(),
                          margin: const EdgeInsets.symmetric(horizontal: 5),
                          decoration: BoxDecoration(
                            color: p.score((x['score'] as num?) ?? 50).withOpacity(i == sel ? 1 : .45),
                            borderRadius: BorderRadius.circular(6),
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text('${x['short']}', style: TextStyle(fontSize: 11.5, fontWeight: i == sel ? FontWeight.w900 : FontWeight.w500)),
                        Text('${x['d']}', style: TextStyle(fontSize: 10.5, color: p.ink2)),
                      ]),
                    ),
                  ),
              ]),
            ),
            const Divider(height: 20),
            Text('${day['title']}', style: TextStyle(fontWeight: FontWeight.w800, color: p.brand)),
            MutedText('${day['lunar'] ?? ''} · ${day['than'] ?? ''}', size: 12),
            const SizedBox(height: 4),
            Text('${day['verdict'] ?? ''}', style: const TextStyle(height: 1.4)),
            if (day['rel'] is Map) Padding(padding: const EdgeInsets.only(top: 6), child: Pill('${day['rel']['label']}', tone: '${day['rel']['tone']}')),
            if (day['hours'] is String) Padding(padding: const EdgeInsets.only(top: 6), child: Text('Giờ tốt: ${day['hours']}', style: const TextStyle(fontSize: 13))),
            if ((day['nen'] as List?)?.isNotEmpty ?? false) Text('Nên: ${(day['nen'] as List).join(', ')}', style: TextStyle(fontSize: 13, color: p.good)),
            if ((day['kieng'] as List?)?.isNotEmpty ?? false) Text('Kiêng: ${(day['kieng'] as List).join(', ')}', style: TextStyle(fontSize: 13, color: p.bad)),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(onPressed: () => openTool(context, 'xem-ngay'), child: const Text('Xem lịch cả tháng ›')),
            ),
          ],
        );
      },
    );
  }
}

/// Sắp tới: ngày lễ, sinh nhật người thân, ngày tốt gần nhất (key `sap-toi`).
class SapToi extends StatefulWidget {
  const SapToi({super.key});
  @override
  State<SapToi> createState() => _SapToiState();
}

class _SapToiState extends State<SapToi> {
  late final Future<dynamic> _f = ToolsApi.fetch('sap-toi', {'p': Profiles.activeId ?? ''}, extra: {'events': []});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return FutureBuilder(
      future: _f,
      builder: (context, s) {
        if (!s.hasData) return const SizedBox.shrink();
        final d = Map<String, dynamic>.from(s.data as Map);
        final items = maps(d['items']);
        if (items.isEmpty) return const SizedBox.shrink();
        return SectionCard(title: '${d['title'] ?? 'Sắp tới'}', children: [
          for (final it in items)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 5),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  width: 46,
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  decoration: BoxDecoration(color: (toneColor(context, '${it['tone']}') ?? p.ink2).withOpacity(.12), borderRadius: BorderRadius.circular(8)),
                  child: Column(children: [
                    Text('${it['day'] ?? ''}', style: TextStyle(fontWeight: FontWeight.w900, color: toneColor(context, '${it['tone']}') ?? p.ink)),
                    Text('${it['weekday'] ?? ''}', style: TextStyle(fontSize: 10, color: p.ink2)),
                  ]),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('${it['title']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    if (it['note'] is String) MutedText(it['note'], size: 12.5),
                  ]),
                ),
              ]),
            ),
        ]);
      },
    );
  }
}

/// Công cụ gợi ý (sửa được: bỏ / thêm, tối đa 8).
class _Suggested extends StatefulWidget {
  final List<String> tools;
  final bool custom;
  final Future<void> Function(List<String>? tools) onSave;
  const _Suggested({required this.tools, required this.custom, required this.onSave});
  @override
  State<_Suggested> createState() => _SuggestedState();
}

class _SuggestedState extends State<_Suggested> {
  static const max = 8;
  bool _edit = false;

  Future<void> _add() async {
    final cat = context.read<AppState>().catalog;
    final pick = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (c) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: .7,
        builder: (c, scroll) => ListView(controller: scroll, padding: const EdgeInsets.all(14), children: [
          Text('Thêm công cụ (${widget.tools.length}/$max)', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
          for (final g in cat.groups) ...[
            Padding(padding: const EdgeInsets.only(top: 12, bottom: 4), child: Text(g.title, style: TextStyle(fontWeight: FontWeight.w800, color: c.pal.brand))),
            for (final t in cat.listed.where((t) => t.group == g.id && t.ready && !widget.tools.contains(t.id)))
              ListTile(dense: true, leading: ToolIcon(t.icon, size: 24), title: Text(t.title), trailing: const Icon(Icons.add), onTap: () => Navigator.pop(c, t.id)),
          ],
        ]),
      ),
    );
    if (pick != null) await widget.onSave([...widget.tools, pick]);
  }

  @override
  Widget build(BuildContext context) {
    final cat = context.read<AppState>().catalog;
    final p = context.pal;
    final tools = [for (final id in widget.tools) cat.tool(id)].whereType<ToolDef>().where((t) => t.ready).toList();
    return SectionCard(
      title: 'Công cụ gợi ý',
      trailing: TextButton(onPressed: () => setState(() => _edit = !_edit), child: Text(_edit ? 'Xong' : 'Sửa')),
      children: [
        GridView.count(
          crossAxisCount: 4,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          childAspectRatio: .85,
          children: [
            for (final t in tools)
              Stack(children: [
                InkWell(
                  onTap: _edit ? null : () => openTool(context, t.id),
                  borderRadius: BorderRadius.circular(12),
                  child: Center(
                    child: Column(mainAxisSize: MainAxisSize.min, children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(color: p.surface2, borderRadius: BorderRadius.circular(14)),
                        child: ToolIcon(t.icon, size: 28),
                      ),
                      const SizedBox(height: 4),
                      Text(t.shortTitle, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11.5)),
                    ]),
                  ),
                ),
                if (_edit)
                  Positioned(
                    right: 2,
                    top: 0,
                    child: InkWell(
                      onTap: () => widget.onSave(widget.tools.where((x) => x != t.id).toList()),
                      child: CircleAvatar(radius: 10, backgroundColor: p.bad, child: const Icon(Icons.close, size: 13, color: Colors.white)),
                    ),
                  ),
              ]),
            if (_edit && tools.length < max)
              InkWell(
                onTap: _add,
                child: Center(
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(border: Border.all(color: p.line), borderRadius: BorderRadius.circular(14)),
                      child: Icon(Icons.add, color: p.brand, size: 28),
                    ),
                    const SizedBox(height: 4),
                    const Text('Thêm', style: TextStyle(fontSize: 11.5)),
                  ]),
                ),
              ),
          ],
        ),
        if (_edit)
          Row(children: [
            Expanded(
              child: MutedText(
                widget.custom ? 'Đang dùng danh sách bạn chọn.' : 'Mặc định tự gợi ý theo công cụ bạn dùng nhiều nhất trong tháng.',
                size: 12,
              ),
            ),
            if (widget.custom) TextButton(onPressed: () => widget.onSave(null), child: const Text('Về mặc định')),
          ]),
      ],
    );
  }
}

/// Lá số đã xem gần đây.
class _History extends StatefulWidget {
  const _History();
  @override
  State<_History> createState() => _HistoryState();
}

class _HistoryState extends State<_History> {
  bool _all = false;
  @override
  Widget build(BuildContext context) {
    final list = ChartHistory.load();
    if (list.isEmpty) return const SizedBox.shrink();
    final shown = _all ? list : list.take(3).toList();
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: SectionCard(title: 'Lá số đã xem', children: [
        for (final h in shown)
          ListTile(
            dense: true,
            contentPadding: EdgeInsets.zero,
            title: Text('${h['label']}'),
            onTap: () => openTool(context, 'la-so-tu-vi', query: Uri.splitQueryString('${h['qs']}')),
            trailing: IconButton(
              icon: const Icon(Icons.close, size: 18),
              tooltip: 'Xóa',
              onPressed: () => setState(() => ChartHistory.remove('${h['qs']}')),
            ),
          ),
        if (list.length > 3) TextButton(onPressed: () => setState(() => _all = !_all), child: Text(_all ? 'Thu gọn' : 'Xem thêm ${list.length - 3} lá số')),
      ]),
    );
  }
}
