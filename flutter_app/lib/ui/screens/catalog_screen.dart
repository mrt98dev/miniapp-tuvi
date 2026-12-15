import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/app_state.dart';
import '../../core/catalog.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'tool_screen.dart';

/// Tất cả công cụ theo nhóm, có ô tìm kiếm.
class CatalogScreen extends StatefulWidget {
  const CatalogScreen({super.key});
  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen> {
  String _q = '';

  static String _fold(String s) {
    const from = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
    const to = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
    final b = StringBuffer();
    for (final ch in s.toLowerCase().split('')) {
      final i = from.indexOf(ch);
      b.write(i >= 0 ? to[i] : ch);
    }
    return b.toString();
  }

  @override
  Widget build(BuildContext context) {
    final cat = context.watch<AppState>().catalog;
    final q = _fold(_q.trim());
    final tools = cat.listed.where((t) => q.isEmpty || _fold('${t.title} ${t.desc}').contains(q)).toList();
    return ListView(padding: const EdgeInsets.fromLTRB(14, 8, 14, 24), children: [
      TextField(
        decoration: const InputDecoration(prefixIcon: Icon(Icons.search), hintText: 'Tìm công cụ…'),
        onChanged: (v) => setState(() => _q = v),
      ),
      kGap,
      for (final g in cat.groups)
        if (tools.any((t) => t.group == g.id)) ...[
          Padding(
            padding: const EdgeInsets.fromLTRB(2, 6, 2, 8),
            child: Row(children: [
              ToolIcon(g.icon, size: 24),
              const SizedBox(width: 8),
              Expanded(child: Text(g.title, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: context.pal.brand))),
              MutedText('${tools.where((t) => t.group == g.id).length}', size: 12),
            ]),
          ),
          ToolGrid(tools: tools.where((t) => t.group == g.id).toList()),
          kGap,
        ],
    ]);
  }
}

class ToolGrid extends StatelessWidget {
  final List<ToolDef> tools;
  const ToolGrid({super.key, required this.tools});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return GridView.count(
      crossAxisCount: 3,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 8,
      crossAxisSpacing: 8,
      childAspectRatio: .95,
      children: [
        for (final t in tools)
          InkWell(
            borderRadius: BorderRadius.circular(14),
            onTap: () => openTool(context, t.id),
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line.withOpacity(.6))),
              child: Stack(children: [
                Center(
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    ToolIcon(t.icon, size: 34),
                    const SizedBox(height: 6),
                    Text(t.title, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: t.ready ? p.ink : p.ink2)),
                  ]),
                ),
                if (t.hot) Positioned(right: 0, top: 0, child: Text('HOT', style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: p.bad))),
                if (!t.ready) Positioned(right: 0, top: 0, child: MutedText('Sắp có', size: 9)),
              ]),
            ),
          ),
      ],
    );
  }
}
