import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_state.dart';
import '../../core/profiles.dart';
import '../../core/tool_specs.dart';
import '../../core/tools_api.dart';
import '../../services/ads.dart';
import '../../services/push.dart';
import '../theme.dart';
import '../widgets/common.dart';
import '../widgets/forms.dart';

/// Hồ sơ: hồ sơ bản thân + người thân (lưu trên máy), cài đặt thông báo, quyền riêng tư, xóa dữ liệu.
class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});
  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  bool _privacy = false;

  @override
  void initState() {
    super.initState();
    if (Ads.ready) {
      Ads.privacyOptionsRequired().then((v) {
        if (mounted) setState(() => _privacy = v);
      });
    }
  }

  Future<void> _editProfile([Profile? p]) async {
    final saved = await Navigator.push<bool>(context, MaterialPageRoute(builder: (_) => ProfileEditScreen(profile: p)));
    if (saved == true && mounted) {
      ToolsApi.clearCache();
      context.read<AppState>().profilesChanged();
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final p = context.pal;
    final list = Profiles.list();
    final active = Profiles.activeId;
    return ListView(padding: const EdgeInsets.fromLTRB(14, 8, 14, 24), children: [
      SectionCard(
        title: 'Hồ sơ của tôi & người thân',
        trailing: IconButton(icon: const Icon(Icons.person_add_alt_1_outlined), tooltip: 'Thêm hồ sơ', onPressed: () => _editProfile()),
        children: [
          if (list.isEmpty) const MutedText('Thêm hồ sơ để các công cụ tự điền ngày sinh và trang chủ hiện vận 7 ngày của bạn.'),
          for (final x in list)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Radio<String>(
                value: x.id,
                groupValue: active,
                onChanged: (_) {
                  Profiles.setActive(x.id);
                  ToolsApi.clearCache();
                  app.profilesChanged();
                },
              ),
              title: Text('${x.name.isEmpty ? 'Không tên' : x.name}${x.relation != null ? ' · ${x.relation}' : ''}', style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(x.toBirthInput().summary(), maxLines: 1, overflow: TextOverflow.ellipsis),
              trailing: PopupMenuButton<String>(
                onSelected: (v) async {
                  if (v == 'edit') return _editProfile(x);
                  final ok = await showDialog<bool>(
                    context: context,
                    builder: (c) => AlertDialog(
                      title: const Text('Xóa hồ sơ?'),
                      content: Text('Xóa hồ sơ "${x.name}". Không hoàn tác được.'),
                      actions: [
                        TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Hủy')),
                        FilledButton(onPressed: () => Navigator.pop(c, true), child: const Text('Xóa')),
                      ],
                    ),
                  );
                  if (ok == true) {
                    Profiles.delete(x.id);
                    ToolsApi.clearCache();
                    app.profilesChanged();
                  }
                },
                itemBuilder: (_) => const [PopupMenuItem(value: 'edit', child: Text('Sửa')), PopupMenuItem(value: 'del', child: Text('Xóa'))],
              ),
            ),
          const MutedText('Hồ sơ được chọn (●) dùng cho trang chủ, vận 7 ngày và Hỏi AI.', size: 12),
        ],
      ),
      kGap,
      SectionCard(title: 'Cài đặt', children: [
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('Nhắc vận hằng ngày'),
          subtitle: const Text('Thông báo buổi sáng về ngày tốt xấu'),
          value: Push.dailyOn,
          onChanged: (v) async {
            await Push.setDaily(v);
            setState(() {});
          },
        ),
        if (_privacy)
          ListTile(
            contentPadding: EdgeInsets.zero,
            leading: const Icon(Icons.privacy_tip_outlined),
            title: const Text('Tùy chọn quyền riêng tư (quảng cáo)'),
            onTap: Ads.showPrivacyOptions,
          ),
        ListTile(
          contentPadding: EdgeInsets.zero,
          leading: Icon(Icons.delete_outline, color: p.bad),
          title: const Text('Xóa dữ liệu trên máy'),
          subtitle: const Text('Hồ sơ, lịch sử hỏi AI, lượt dùng, phản hồi'),
          onTap: _resetData,
        ),
      ]),
      kGap,
      const MutedText('Tử Vi là di sản văn hóa để tham khảo, chiêm nghiệm — không thay thế quyết định của chính bạn.', size: 12, align: TextAlign.center),
    ]);
  }

  Future<void> _resetData() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Xóa toàn bộ dữ liệu?'),
        content: const Text('Mọi hồ sơ, cuộc hỏi AI, lượt dùng và phản hồi lưu trên máy này sẽ bị xóa. Không hoàn tác được.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Hủy')),
          FilledButton(onPressed: () => Navigator.pop(c, true), child: const Text('Xóa')),
        ],
      ),
    );
    if (ok != true || !mounted) return;
    await context.read<AppState>().resetData();
    ToolsApi.clearCache();
    if (mounted) toast(context, 'Đã xóa dữ liệu.');
  }
}

/// Thêm / sửa một hồ sơ.
class ProfileEditScreen extends StatefulWidget {
  final Profile? profile;
  const ProfileEditScreen({super.key, this.profile});
  @override
  State<ProfileEditScreen> createState() => _ProfileEditScreenState();
}

class _ProfileEditScreenState extends State<ProfileEditScreen> {
  final _f = GlobalKey<BirthFieldsState>();
  late final TextEditingController _rel = TextEditingController(text: widget.profile?.relation ?? (Profiles.list().isEmpty ? 'Bản thân' : ''));
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _rel.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final (input, err, _) = _f.currentState!.read();
    if (input == null) return setState(() => _error = err);
    if ((input.name ?? '').isEmpty) return setState(() => _error = 'Vui lòng nhập họ tên.');
    setState(() => _busy = true);
    final bad = await checkBirth(input);
    if (!mounted) return;
    setState(() => _busy = false);
    if (bad != null) return setState(() => _error = bad);
    final rel = _rel.text.trim().isEmpty ? null : _rel.text.trim();
    final p = Profile.fromBirthInput(input, relation: rel, id: widget.profile?.id);
    Profiles.save(p);
    if (Profiles.activeId == null) Profiles.setActive(p.id);
    Navigator.pop(context, true);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(widget.profile == null ? 'Thêm hồ sơ' : 'Sửa hồ sơ')),
        body: ListView(padding: const EdgeInsets.all(14), children: [
          SectionCard(children: [
            BirthFields(key: _f, initial: widget.profile?.toBirthInput(), hour: HourMode.optional),
            const SizedBox(height: 10),
            TextField(controller: _rel, decoration: const InputDecoration(labelText: 'Quan hệ', hintText: 'Bản thân, Vợ, Chồng, Con, Bố, Mẹ…')),
            if (_error != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(_error!, style: TextStyle(color: context.pal.bad))),
            const SizedBox(height: 14),
            FilledButton(onPressed: _busy ? null : _save, child: Text(_busy ? 'Đang lưu…' : 'Lưu hồ sơ')),
          ]),
        ]),
      );
}
