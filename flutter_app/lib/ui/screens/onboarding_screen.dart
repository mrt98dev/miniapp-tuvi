import 'dart:async';

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/api.dart';
import '../../core/app_state.dart';
import '../../core/birth_input.dart';
import '../../core/tool_specs.dart';
import '../../core/tools_api.dart';
import '../../services/analytics.dart';
import '../theme.dart';
import '../widgets/common.dart';
import '../widgets/forms.dart';

/// Chào mừng sau khi đăng nhập lần đầu (chưa có hồ sơ): ngày sinh → xem trước "Hồ sơ của bạn" → sở thích → lưu.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});
  static Route<void> route() => MaterialPageRoute(settings: const RouteSettings(name: 'onboarding'), builder: (_) => const OnboardingScreen());
  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _f = GlobalKey<BirthFieldsState>();
  Map<String, dynamic>? _opts, _preview;
  final _topics = <String>{};
  String _rel = 'khong-noi';
  bool _children = false, _busy = false;
  String? _error;
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    Api.call<Map<String, dynamic>>('/api/onboard/options').then((r) {
      if (mounted) setState(() => _opts = r);
    }).catchError((_) {});
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  void _schedulePreview() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () async {
      final (i, _, _) = _f.currentState?.read() ?? (null, null, false);
      if (i == null) return;
      try {
        final r = await Api.call<Map<String, dynamic>>('/api/onboard/preview', body: {'input': i.toJson()});
        if (mounted) setState(() => _preview = r['ok'] == true ? r : null);
      } catch (_) {}
    });
  }

  Future<void> _save() async {
    final (i, err, _) = _f.currentState!.read();
    if (i == null) return setState(() => _error = err);
    if ((i.name ?? '').length < 2) return setState(() => _error = 'Vui lòng nhập họ tên.');
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await Api.call<Map<String, dynamic>>('/api/me/onboard', body: {
        'profile': {...i.toJson(), 'name': i.name},
        'topics': _topics.toList(),
        'relationship': _rel,
        'hasChildren': _children,
        'consent': true,
      });
      // Hồ sơ "Bản thân" đã được thêm và chọn trong dữ liệu trên máy.
      ToolsApi.clearCache();
      Analytics.log('onboard_done', {'topics': _topics.length});
      if (!mounted) return;
      context.read<AppState>().profilesChanged();
      Navigator.pop(context);
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final o = _opts;
    final max = (o?['maxTopics'] as num?)?.toInt() ?? 3;
    return Scaffold(
      appBar: AppBar(title: const Text('Chào mừng'), actions: [
        TextButton(
          onPressed: () {
            // Không hỏi lại mỗi lần mở app; thêm hồ sơ sau ở tab Hồ sơ.
            Api.local.data['onboarded'] = true;
            Api.save();
            Navigator.pop(context);
          },
          child: const Text('Để sau'),
        ),
      ]),
      body: ListView(padding: const EdgeInsets.all(14), children: [
        Text('Cho chúng tôi biết về bạn', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: p.brand)),
        const MutedText('Ngày sinh giúp các công cụ tự điền, trang chủ hiện vận 7 ngày và AI trả lời đúng với bạn.'),
        kGap,
        SectionCard(children: [
          BirthFields(key: _f, initial: BirthInput.loadLast(), hour: HourMode.optional),
          Align(alignment: Alignment.centerRight, child: TextButton(onPressed: _schedulePreview, child: const Text('Xem hồ sơ của bạn ›'))),
        ]),
        if (_preview != null) ...[
          kGap,
          SectionCard(title: 'Hồ sơ của bạn', color: p.hl.withOpacity(.5), children: [
            Text('${_preview!['canChi'] ?? ''} · ${_preview!['napAm'] ?? ''}', style: const TextStyle(fontWeight: FontWeight.w800)),
            if (_preview!['lifePath'] != null) Text('Số chủ đạo: ${_preview!['lifePath']}'),
            if (_preview!['cungPhi'] != null) Text('Cung phi: ${_preview!['cungPhi']}'),
            MutedText('Dương lịch ${_preview!['solar'] ?? ''} · Âm lịch ${_preview!['lunar'] ?? ''}', size: 12),
          ]),
        ],
        if (o != null) ...[
          kGap,
          SectionCard(title: 'Bạn quan tâm điều gì? (tối đa $max)', children: [
            Wrap(spacing: 6, runSpacing: 6, children: [
              for (final t in maps(o['topics']))
                FilterChip(
                  label: Text('${t['label']}'),
                  selected: _topics.contains(t['key']),
                  onSelected: (on) => setState(() {
                    if (on && _topics.length < max) {
                      _topics.add('${t['key']}');
                    } else {
                      _topics.remove(t['key']);
                    }
                  }),
                ),
            ]),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _rel,
              decoration: const InputDecoration(labelText: 'Tình trạng'),
              items: [for (final r in maps(o['relationships'])) DropdownMenuItem(value: '${r['key']}', child: Text('${r['label']}'))],
              onChanged: (v) => setState(() => _rel = v ?? 'khong-noi'),
            ),
            SwitchListTile(contentPadding: EdgeInsets.zero, value: _children, title: const Text('Đã có con'), onChanged: (v) => setState(() => _children = v)),
          ]),
        ],
        if (_error != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(_error!, style: TextStyle(color: p.bad))),
        kGap,
        FilledButton(onPressed: _busy ? null : _save, child: Text(_busy ? 'Đang lưu…' : 'Bắt đầu')),
        const SizedBox(height: 8),
        const MutedText('Bấm "Bắt đầu" là bạn đồng ý lưu hồ sơ này vào tài khoản để cá nhân hóa kết quả.', size: 12, align: TextAlign.center),
      ]),
    );
  }
}

List<Map<String, dynamic>> maps(dynamic v) => v is List ? [for (final x in v.whereType<Map>()) Map<String, dynamic>.from(x)] : [];
