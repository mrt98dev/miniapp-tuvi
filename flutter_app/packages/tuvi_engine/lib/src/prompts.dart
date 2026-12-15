// Port của backend/src/prompts.ts: prompt mặc định (chung + theo công cụ/nhóm) và cách dựng system prompt.
import 'gen/prompts.g.dart';
import 'js.dart';

export 'gen/prompts.g.dart';

class PromptVars {
  final String toolName, context, today;
  const PromptVars({required this.toolName, required this.context, required this.today});
  String operator [](String k) => k == 'toolName' ? toolName : (k == 'context' ? context : today);
}

String render(String template, PromptVars vars) =>
    template.replaceAllMapped(RegExp(r'\{\{\s*(toolName|context|today)\s*\}\}'), (m) => vars[m.group(1)!]);

/// Chọn prompt theo thứ tự: công cụ → nhóm → mặc định.
({String key, String template}) resolveScope(Map<String, dynamic> scopes, String tool, String? group) {
  for (final key in ['tool:$tool', group != null && group.isNotEmpty ? 'group:$group' : '', 'default']) {
    final t = scopes[key];
    if (key.isNotEmpty && t is String && t.trim().isNotEmpty) return (key: key, template: t);
  }
  return (key: 'default', template: DEFAULT_SCOPES['default'] as String);
}

({String scope, String system}) buildSystem(String global, Map<String, dynamic> scopes, String tool, String? group, PromptVars vars) {
  final scope = resolveScope(scopes, tool, group);
  return (scope: scope.key, system: '${render(global, vars)}\n\n${render(scope.template, vars)}');
}

const _weekday = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/// toLocaleDateString('vi-VN', {weekday:'long', day:'numeric', month:'numeric', year:'numeric'}): "Thứ Hai, 7/12/2026".
String todayVN([int? nowMs]) {
  final t = DateTime.fromMillisecondsSinceEpoch((nowMs ?? Clock.nowMs()) + 7 * 3600000, isUtc: true);
  return '${_weekday[jsDay(t)]}, ${t.day}/${t.month}/${t.year}';
}
