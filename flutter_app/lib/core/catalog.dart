// Danh mục công cụ (route cục bộ GET /api/catalog, dữ liệu đóng gói trong tuvi_engine).
import 'api.dart';

class ToolGroup {
  final String id, title, icon, desc;
  ToolGroup.fromJson(Map<String, dynamic> j)
      : id = '${j['id']}',
        title = '${j['title']}',
        icon = '${j['icon'] ?? ''}',
        desc = '${j['desc'] ?? ''}';
}

class ToolDef {
  final String id, group, title, desc, icon;
  final String? short, href;
  final bool ready, ai, hot, hidden;
  ToolDef.fromJson(Map<String, dynamic> j)
      : id = '${j['id']}',
        group = '${j['group']}',
        title = '${j['title']}',
        desc = '${j['desc'] ?? ''}',
        icon = '${j['icon'] ?? ''}',
        short = j['short'] as String?,
        href = j['href'] as String?,
        ready = j['ready'] == true,
        ai = j['ai'] == true,
        hot = j['hot'] == true,
        hidden = j['hidden'] == true;

  String get shortTitle => short ?? title;
}

class RelatedTool {
  final String id, hook;
  RelatedTool(this.id, this.hook);
}

class Catalog {
  final List<ToolGroup> groups = [];
  final List<ToolDef> tools = [];
  final List<String> homeDefault = [];
  final Map<String, List<RelatedTool>> related = {};

  bool get loaded => tools.isNotEmpty;

  Future<void> load() async {
    if (loaded) return;
    final r = await Api.call<Map<String, dynamic>>('/api/catalog');
    groups
      ..clear()
      ..addAll([for (final g in r['groups'] as List) ToolGroup.fromJson(Map<String, dynamic>.from(g))]);
    tools
      ..clear()
      ..addAll([for (final t in r['tools'] as List) ToolDef.fromJson(Map<String, dynamic>.from(t))]);
    homeDefault
      ..clear()
      ..addAll([for (final x in r['homeDefault'] as List? ?? []) '$x']);
    related.clear();
    final rel = r['related'];
    if (rel is Map) {
      rel.forEach((k, v) {
        related['$k'] = [for (final x in (v as List).whereType<Map>()) RelatedTool('${x['id']}', '${x['hook'] ?? ''}')];
      });
    }
  }

  /// Công cụ hiện trong danh mục (bỏ các công cụ con đã gộp vào công cụ khác).
  List<ToolDef> get listed => tools.where((t) => !t.hidden).toList();
  ToolDef? tool(String id) => tools.where((t) => t.id == id).firstOrNull;
  ToolGroup? group(String id) => groups.where((g) => g.id == id).firstOrNull;
}
