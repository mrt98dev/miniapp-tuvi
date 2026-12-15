import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/api.dart';
import '../../core/app_state.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'custom_views.dart';
import 'tool_screen.dart';

/// Tổng kết tháng (route cục bộ GET /api/me/tong-ket?m=YYYY-MM): lịch điểm, trả lời "vận có đúng", thống kê, nhận xét.
class TongKetScreen extends StatefulWidget {
  const TongKetScreen({super.key});
  @override
  State<TongKetScreen> createState() => _TongKetScreenState();
}

class _TongKetScreenState extends State<TongKetScreen> {
  Map<String, dynamic>? _d;
  String? _error, _month;
  int? _sel;
  int _loadedFor = -1;

  Future<void> _load([String? m]) async {
    _month = m ?? _month;
    setState(() => _error = null);
    try {
      final r = await Api.call<Map<String, dynamic>>('/api/me/tong-ket${_month != null ? '?m=$_month' : ''}');
      if (mounted) setState(() => _d = r);
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  Future<void> _answer(String iso, String? a) async {
    try {
      await Api.call('/api/me/feedback', method: 'PUT', body: {'date': iso, 'answer': a});
      await _load();
    } catch (e) {
      if (mounted) toast(context, '$e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final p = context.pal;
    if (_loadedFor != app.profilesVersion) {
      _loadedFor = app.profilesVersion;
      WidgetsBinding.instance.addPostFrameCallback((_) => _load());
    }
    final d = _d;
    if (d == null) return Padding(padding: const EdgeInsets.all(16), child: StatusView(loading: _error == null, error: _error, onRetry: _load));

    final cells = maps(d['cells']);
    final sel = _sel == null ? null : cells.where((c) => c['d'] == _sel).firstOrNull;
    final stats = d['stats'] is Map ? Map<String, dynamic>.from(d['stats']) : null;
    String lvl(Map c) => c['level'] == 'good' || c['good'] == true ? 'good' : (c['level'] == 'careful' || c['level'] == 'bad' ? 'bad' : 'mid');
    const answers = [('dung', 'Đúng'), ('mot-phan', 'Một phần'), ('chua', 'Chưa đúng')];

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(padding: const EdgeInsets.fromLTRB(14, 8, 14, 24), children: [
        SectionCard(children: [
          Row(children: [
            IconButton(onPressed: d['prev'] == null ? null : () => _load('${d['prev']}'), icon: const Icon(Icons.chevron_left)),
            Expanded(
              child: Column(children: [
                Text('${d['title']}', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17, color: p.brand)),
                if (d['profileName'] != null) MutedText('${d['profileName']}${d['tuoi'] != null ? ' · ${d['tuoi']}' : ''}', size: 12),
              ]),
            ),
            IconButton(onPressed: d['next'] == null ? null : () => _load('${d['next']}'), icon: const Icon(Icons.chevron_right)),
          ]),
          if (d['needProfile'] == true)
            const MutedText('Thêm hồ sơ ở tab Hồ sơ để xem lịch điểm theo tuổi của bạn.')
          else
            MonthGrid(
              lead: (d['lead'] as num?)?.toInt() ?? 0,
              cells: [
                for (final c in cells)
                  DayCell(
                    (c['d'] as num).toInt(),
                    sub: c['score'] != null ? '${c['score']}' : null,
                    color: c['future'] == true ? null : toneColor(context, lvl(c)),
                    selected: c['d'] == _sel,
                    today: c['iso'] == d['today'],
                    dot: c['answer'] != null,
                  ),
              ],
              onTap: (day) => setState(() => _sel = day),
            ),
        ]),
        kGap,
        if (sel != null) ...[
          SectionCard(title: '${sel['title'] ?? 'Ngày ${sel['d']}'}', children: [
            if (sel['lunar'] != null) MutedText('${sel['lunar']}${sel['than'] != null ? ' · ${sel['than']}' : ''}', size: 12),
            if (sel['score'] is num) Padding(padding: const EdgeInsets.only(top: 6), child: ScoreBar(sel['score'] as num)),
            if (sel['rel'] != null) Padding(padding: const EdgeInsets.only(top: 6), child: Pill('${sel['rel']}', tone: sel['relTone'] as String?)),
            if (sel['answerable'] == true) ...[
              const SizedBox(height: 10),
              const Text('Vận ngày này có đúng với bạn không?', style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 6),
              Wrap(spacing: 6, children: [
                for (final (a, l) in answers)
                  ChoiceChip(label: Text(l), selected: sel['answer'] == a, onSelected: (on) => _answer('${sel['iso']}', on ? a : null)),
              ]),
            ],
          ]),
          kGap,
        ],
        if (stats != null)
          SectionCard(title: 'Thống kê', children: [
            Wrap(spacing: 8, runSpacing: 8, children: [
              Pill('Đã trả lời ${stats['answered'] ?? 0}'),
              Pill('Đúng ${stats['dung'] ?? 0}', tone: 'good'),
              Pill('Một phần ${stats['motPhan'] ?? 0}', tone: 'mid'),
              Pill('Chưa đúng ${stats['chua'] ?? 0}', tone: 'bad'),
              if (stats['accuracy'] != null) Pill('Độ khớp ${stats['accuracy']}%'),
              Pill('${stats['goodDays'] ?? 0} ngày tốt', tone: 'good'),
              Pill('${stats['carefulDays'] ?? 0} ngày cẩn trọng', tone: 'bad'),
            ]),
            if ((d['need'] as num? ?? 0) > 0) Padding(padding: const EdgeInsets.only(top: 8), child: MutedText('Trả lời thêm ${d['need']} ngày để có nhận xét riêng cho bạn.', size: 12)),
          ]),
        kGap,
        if (maps(d['insights']).isNotEmpty) ...[
          SectionCard(title: 'Nhận xét', children: [
            for (final i in maps(d['insights']))
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${i['label']}${i['pct'] != null ? ' · ${i['pct']}% đúng' : ''}', style: const TextStyle(fontWeight: FontWeight.w800)),
                  Text('${i['text'] ?? ''}', style: const TextStyle(height: 1.4)),
                ]),
              ),
          ]),
          kGap,
        ],
        if (maps(d['nextGood']).isNotEmpty || maps(d['nextBad']).isNotEmpty) ...[
          SectionCard(title: '${d['nextTitle'] ?? 'Tháng sau'}', children: [
            for (final x in maps(d['nextGood'])) ListTile(dense: true, contentPadding: EdgeInsets.zero, leading: Pill('${x['label']}', tone: 'good'), title: Text('${x['note'] ?? ''}')),
            for (final x in maps(d['nextBad'])) ListTile(dense: true, contentPadding: EdgeInsets.zero, leading: Pill('${x['label']}', tone: 'bad'), title: Text('${x['note'] ?? ''}')),
          ]),
          kGap,
        ],
        if (maps(d['tools']).isNotEmpty)
          SectionCard(title: 'Công cụ đã dùng (${d['toolCount'] ?? maps(d['tools']).length})', children: [
            for (final t in maps(d['tools']))
              ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                leading: ToolIcon('${t['icon']}', size: 26),
                title: Text('${t['title']}'),
                trailing: Text('${t['count']} lần'),
                onTap: () => openTool(context, '${t['id']}'),
              ),
          ]),
      ]),
    );
  }
}
