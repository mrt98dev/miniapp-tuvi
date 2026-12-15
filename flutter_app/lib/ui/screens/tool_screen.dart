// Màn hình công cụ dùng chung: nhập liệu (theo ToolSpec) → engine tính trên máy → hiển thị kết quả → AI luận giải.
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_state.dart';
import '../../core/birth_input.dart';
import '../../core/catalog.dart';
import '../../core/profiles.dart';
import '../../core/tool_specs.dart';
import '../../core/tools_api.dart';
import '../../services/ads.dart';
import '../../services/analytics.dart';
import '../theme.dart';
import '../widgets/ai_chat.dart';
import '../widgets/common.dart';
import '../widgets/forms.dart';
import '../widgets/result_view.dart';
import 'chart_view.dart';
import 'custom_views.dart';

/// Mở công cụ theo id (danh mục, gợi ý, liên kết).
void openTool(BuildContext context, String id, {Map<String, String>? query}) {
  final cat = context.read<AppState>().catalog;
  final t = cat.tool(id);
  if (t == null) return toast(context, 'Không tìm thấy công cụ.');
  if (!t.ready) return toast(context, '${t.title}: sắp có.');
  Navigator.push(context, MaterialPageRoute(settings: RouteSettings(name: 'tool/$id'), builder: (_) => ToolScreen(tool: t, initialQuery: query)));
}

class ToolScreen extends StatefulWidget {
  final ToolDef tool;
  final Map<String, String>? initialQuery;
  const ToolScreen({super.key, required this.tool, this.initialQuery});
  @override
  State<ToolScreen> createState() => _ToolScreenState();
}

class _ToolScreenState extends State<ToolScreen> {
  late final ToolSpec spec = specFor(widget.tool.id);
  String get key => spec.key ?? widget.tool.id;

  /// null = đang ở form nhập liệu.
  Map<String, String>? _q;
  BirthInput? _birth;
  dynamic _data;
  String? _error;
  bool _loading = false, _preparing = false;
  int _seq = 0;
  final _scroll = ScrollController();

  @override
  void initState() {
    super.initState();
    context.read<AppState>().recordUsage(widget.tool.id);
    if (widget.initialQuery != null) {
      _birth = BirthInput.fromQuery(widget.initialQuery!);
      _setQuery({...spec.fixed, ...widget.initialQuery!});
    } else if (spec.kind == InputKind.auto) {
      _setQuery({...spec.fixed, for (final f in spec.fields) if (f.initial != null) f.param: f.initial!});
    }
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  /// countAd: lượt xem kết quả mới (tính vào tần suất quảng cáo); thao tác trong kết quả thì không.
  void _setQuery(Map<String, String> q, {bool scrollTop = true, bool countAd = true}) {
    _q = q;
    _load(countAd: countAd);
    if (scrollTop && _scroll.hasClients) _scroll.jumpTo(0);
  }

  Future<void> _load({bool countAd = false}) async {
    final q = _q;
    if (q == null) return;
    final my = ++_seq;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final extra = widget.tool.id == 'dem-nguoc' ? <String, dynamic>{'custom': []} : null;
      final d = await ToolsApi.fetch(key, q, extra: extra);
      if (!mounted || my != _seq) return;
      setState(() {
        _data = d;
        _loading = false;
      });
      if (d is Map && d['historyLabel'] is String) ChartHistory.save(encodeQuery(q), d['historyLabel'] as String);
      Analytics.log('tool_result', {'tool': widget.tool.id});
      if (countAd) Ads.onToolResult();
    } catch (e) {
      if (!mounted || my != _seq) return;
      setState(() {
        _error = '$e';
        _loading = false;
      });
    }
  }

  /// Đổi một vài tham số (giá trị rỗng = xóa).
  void _patch(Map<String, String> patch) {
    final q = {...?_q};
    patch.forEach((k, v) => v.isEmpty ? q.remove(k) : q[k] = v);
    _setQuery(q, scrollTop: false, countAd: false);
  }

  Future<void> _submitFields(Map<String, String> values) async {
    setState(() => _preparing = true);
    try {
      final base = {...spec.fixed, ...values};
      final prep = await ToolsApi.prepare(widget.tool.id, spec.prep, base);
      if (!mounted) return;
      setState(() => _preparing = false);
      _setQuery({...base, ...prep});
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _preparing = false;
        _error = '$e';
      });
    }
  }

  void _edit() => setState(() {
        _q = null;
        _data = null;
        _error = null;
      });

  @override
  Widget build(BuildContext context) {
    final t = widget.tool;
    return Scaffold(
      appBar: AppBar(
        title: Text(t.title),
        actions: [IconButton(icon: const Icon(Icons.home_outlined), tooltip: 'Trang chủ', onPressed: () => Navigator.popUntil(context, (r) => r.isFirst))],
      ),
      body: ListView(
        controller: _scroll,
        padding: const EdgeInsets.fromLTRB(14, 6, 14, 32),
        children: _q == null ? _form(context) : _result(context),
      ),
      bottomNavigationBar: const BannerAdBox(),
    );
  }

  Widget _intro() => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Row(children: [
          ToolIcon(widget.tool.icon, size: 40),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(widget.tool.title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              MutedText(widget.tool.desc),
            ]),
          ),
        ]),
      );

  List<Widget> _form(BuildContext context) {
    final initial = _birth ?? BirthInput.loadLast() ?? Profiles.active?.toBirthInput();
    return [
      _intro(),
      switch (spec.kind) {
        InputKind.birth => BirthForm(
            initial: initial,
            spec: spec,
            submitLabel: widget.tool.id == 'la-so-tu-vi' ? 'Lập lá số' : 'Xem kết quả',
            onGuessHour: () => openTool(context, 'doan-gio-sinh'),
            onSubmit: (i) {
              i.saveLast();
              _birth = i;
              _setQuery({...spec.fixed, ...i.toQuery()});
            },
          ),
        InputKind.pairNested || InputKind.pairPrefixed => PairForm(spec: spec, onSubmit: (q) => _setQuery({...spec.fixed, ...q})),
        _ => _preparing
            ? const StatusView(loading: true)
            : FieldsForm(
                fields: spec.fields,
                submitLabel: switch (spec.prep) {
                  Prep.seed => 'Gieo quẻ',
                  Prep.tarotDraw => 'Rút bài',
                  Prep.coinToss => 'Gieo 6 hào',
                  _ => 'Xem kết quả',
                },
                onSubmit: _submitFields,
              ),
      },
      if (_error != null) ...[kGap, StatusView(error: _error)],
    ];
  }

  List<Widget> _result(BuildContext context) {
    final d = _data;
    final q = _q!;
    final out = <Widget>[];

    // Thanh tóm tắt đầu vào + nút sửa / làm lại.
    if (spec.kind != InputKind.auto) {
      final label = switch (spec.kind) {
        InputKind.birth => _birth?.summary() ?? 'Thông tin của bạn',
        InputKind.pairNested || InputKind.pairPrefixed => 'Hai người',
        _ => [for (final f in spec.fields) if ((q[f.param] ?? '').isNotEmpty && f.type != FieldType.select) q[f.param]].join(' · ').ifEmpty(widget.tool.title),
      };
      out.add(Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.fromLTRB(12, 4, 4, 4),
        decoration: BoxDecoration(color: context.pal.surface2, borderRadius: BorderRadius.circular(12)),
        child: Row(children: [
          Expanded(child: Text(label, style: const TextStyle(fontSize: 13.5), maxLines: 2, overflow: TextOverflow.ellipsis)),
          TextButton(onPressed: _edit, child: Text(spec.prep == Prep.none ? 'Sửa' : 'Làm lại')),
        ]),
      ));
    } else if (spec.fields.isNotEmpty) {
      out.add(FieldsForm(
        key: ValueKey('filters-${q['tim'] ?? ''}'),
        fields: spec.fields,
        initial: q,
        compact: true,
        submitLabel: 'Tìm',
        onSubmit: (v) => _patch(v),
      ));
      out.add(kGap);
    }

    if (d == null) {
      out.add(StatusView(loading: _loading, error: _error, onRetry: _load));
      return out;
    }
    if (_loading) out.add(const LinearProgressIndicator(minHeight: 2));
    if (_error != null) out.add(StatusView(error: _error, onRetry: _load));

    final m = d is Map ? Map<String, dynamic>.from(d) : <String, dynamic>{};
    out.addAll(_navRows(context, m, q));
    out.add(_body(context, d, m, q));
    out.add(kGap);

    if (spec.ai) {
      out.add(AiReading(
        key: ValueKey(encodeQuery(q)),
        toolId: widget.tool.id,
        toolName: widget.tool.title,
        dataKey: key == widget.tool.id ? null : key,
        query: encodeQuery(q),
        suggestions: spec.aiSuggest,
        imageRequired: spec.image == ImageMode.required,
        imageOptional: spec.image == ImageMode.optional,
        imageHint: spec.imageHint,
      ));
      out.add(kGap);
    }
    out.add(_Related(widget.tool.id));
    return out;
  }

  /// Điều hướng năm / tháng / ngày (nút ‹ ›).
  List<Widget> _navRows(BuildContext context, Map<String, dynamic> m, Map<String, String> q) {
    final rows = <Widget>[];
    Widget navRow(String title, VoidCallback prev, VoidCallback next, {String? sub}) => Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: SectionCard(padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 6), children: [
            Row(children: [
              IconButton(onPressed: prev, icon: const Icon(Icons.chevron_left)),
              Expanded(
                child: Column(children: [
                  Text(title, textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800, color: context.pal.brand)),
                  if (sub != null && sub.isNotEmpty) MutedText(sub, size: 12, align: TextAlign.center),
                ]),
              ),
              IconButton(onPressed: next, icon: const Icon(Icons.chevron_right)),
            ]),
          ]),
        );

    if (spec.yearNav && widget.tool.id != 'la-so-tu-vi') {
      final y = int.tryParse(q['xem'] ?? '') ?? ((m['viewYear'] ?? m['year'] ?? (m['van'] is Map ? m['van']['year'] : null) ?? DateTime.now().year) as num).toInt();
      rows.add(navRow('Năm $y', () => _patch({'xem': '${y - 1}'}), () => _patch({'xem': '${y + 1}'})));
    }
    final mp = spec.monthParam;
    if (mp != null) {
      final now = DateTime.now();
      final cur = (q[mp] ?? '${now.year}-${now.month}').split('-').map(int.parse).toList();
      String fmt(int y, int mo) => mo < 1 ? '${y - 1}-12' : (mo > 12 ? '${y + 1}-1' : '$y-$mo');
      rows.add(navRow('Tháng ${cur[1]}/${cur[0]}', () => _patch({mp: fmt(cur[0], cur[1] - 1)}), () => _patch({mp: fmt(cur[0], cur[1] + 1)})));
    }
    // Con giáp: engine trả sẵn tham số ngày/tháng/năm trước – sau.
    final nav = m['nav'];
    if (nav is Map && nav['prev'] is Map && nav['next'] is Map) {
      Map<String, String> s(Map x) => {for (final e in x.entries) '${e.key}': '${e.value}'};
      rows.add(navRow(
        '${nav['title'] ?? ''}'.ifEmpty(nav['kind'] == 'day' ? 'Theo ngày' : 'Kỳ xem'),
        () => _patch(s(nav['prev'])),
        () => _patch(s(nav['next'])),
        sub: nav['sub'] as String?,
      ));
    }
    return rows;
  }

  Widget _body(BuildContext context, dynamic d, Map<String, dynamic> m, Map<String, String> q) {
    final id = widget.tool.id;
    if (id == 'la-so-tu-vi' && m['chart'] is Map) {
      return ChartView(key: ValueKey(q['xem']), data: m, onPatch: _patch);
    }
    if (id.startsWith('xem-ngay') && m['month'] is Map) return XemNgayView(data: m, onPatch: _patch);
    if (id == 'doan-gio-sinh') {
      return DoanGioView(
        data: m,
        onPatch: _patch,
        onOpenChart: (h) {
          final b = _birth;
          if (b == null) return;
          final i = BirthInput.decode(b.encode())!..hourChi = h;
          openTool(context, 'la-so-tu-vi', query: i.toQuery());
        },
      );
    }
    final tap = spec.itemTap;
    return ResultView(
      d,
      onItemTap: tap == null
          ? null
          : (item) {
              final target = tap(item);
              if (target == null) return;
              Navigator.push(context, MaterialPageRoute(builder: (_) => _DetailScreen(title: '${item['title'] ?? widget.tool.title}', dataKey: target.$1, query: target.$2)));
            },
    );
  }
}

extension on String {
  String ifEmpty(String other) => isEmpty ? other : this;
}

/// Gợi ý "Xem thêm cho bạn" (chọn sẵn trong danh mục).
class _Related extends StatelessWidget {
  final String id;
  const _Related(this.id);
  @override
  Widget build(BuildContext context) {
    final cat = context.read<AppState>().catalog;
    final list = cat.related[id] ?? const [];
    final tools = [for (final r in list) (r, cat.tool(r.id))].where((x) => x.$2 != null && x.$2!.ready).toList();
    if (tools.isEmpty) return const SizedBox.shrink();
    return SectionCard(title: 'Xem thêm cho bạn', children: [
      for (final (r, t) in tools)
        ListTile(
          contentPadding: EdgeInsets.zero,
          leading: ToolIcon(t!.icon, size: 30),
          title: Text(t.title, style: const TextStyle(fontWeight: FontWeight.w700)),
          subtitle: Text(r.hook),
          trailing: const Icon(Icons.chevron_right),
          onTap: () => openTool(context, t.id),
        ),
    ]);
  }
}

/// Màn chi tiết của một mục (vd. bài văn khấn).
class _DetailScreen extends StatelessWidget {
  final String title, dataKey;
  final Map<String, String> query;
  const _DetailScreen({required this.title, required this.dataKey, required this.query});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(title)),
        bottomNavigationBar: const BannerAdBox(),
        body: FutureBuilder(
          future: ToolsApi.fetch(dataKey, query),
          builder: (context, s) => ListView(padding: const EdgeInsets.all(14), children: [
            if (s.hasData) ResultView(s.data) else StatusView(loading: !s.hasError, error: s.hasError ? '${s.error}' : null),
          ]),
        ),
      );
}
