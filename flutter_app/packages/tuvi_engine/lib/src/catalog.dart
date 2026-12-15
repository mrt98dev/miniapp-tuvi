// Port của backend/src/catalog.ts: danh mục 10 nhóm / 55 công cụ (dữ liệu sinh sẵn) + tra cứu.
import 'gen/catalog.g.dart';

export 'gen/catalog.g.dart';

Map<String, dynamic>? findTool(String id) {
  for (final t in TOOLS) {
    if ((t as Map)['id'] == id) return t.cast<String, dynamic>();
  }
  return null;
}

/// Danh sách rút gọn (id, nhóm, tên) — dùng để chọn prompt AI theo công cụ/nhóm.
Map<String, dynamic> adminToolsMeta() => {
      'groups': [for (final g in GROUPS) {'id': (g as Map)['id'], 'title': g['title']}],
      'tools': [
        {'id': 'hoi-ai', 'group': '', 'title': 'Hỏi AI (trang chủ)'},
        for (final t in TOOLS) {'id': (t as Map)['id'], 'group': t['group'], 'title': t['title']},
      ],
    };
