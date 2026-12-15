// So system prompt dựng bởi LocalBackend.aiPrompt với bản TS (tool/parity/ai.json, sinh bởi tool/ai_check.mts).
import 'dart:convert';
import 'dart:io';

import 'package:tuvi_engine/tuvi_engine.dart';

void main() {
  Clock.fix(DateTime.utc(2026, 12, 7, 2, 30).millisecondsSinceEpoch);
  final dir = Platform.script.resolve('parity/');
  final profiles = jsonDecode(File.fromUri(dir.resolve('cases/_profiles.json')).readAsStringSync()) as List;
  final cases = jsonDecode(File.fromUri(dir.resolve('ai.json')).readAsStringSync()) as List;
  var ok = 0;
  for (final c in cases.cast<Map<String, dynamic>>()) {
    final data = LocalBackend.newUserData()
      ..['profiles'] = profiles
      ..['activeProfileId'] = c['active'] == null ? null : (profiles[c['active'] as int] as Map)['id']
      ..['prefs'] = c['prefs'];
    final p = LocalBackend(data).aiPrompt({
      'tool': c['tool'],
      'q': c['q'] ?? '',
      'withFamily': c['withFamily'] == true,
      'messages': [
        {'role': 'user', 'content': 'Xin chào'},
      ],
    });
    if (p.system == c['system'] && p.scope == c['scope']) {
      ok++;
      continue;
    }
    final a = '${c['system']}'.split('\n'), b = p.system.split('\n');
    var i = 0;
    while (i < a.length && i < b.length && a[i] == b[i]) {
      i++;
    }
    stdout.writeln('✗ ${c['tool']} ${c['q'] ?? ''} scope TS=${c['scope']} Dart=${p.scope}\n'
        '    dòng ${i + 1}: TS=${i < a.length ? a[i] : '<hết>'}\n             Dart=${i < b.length ? b[i] : '<hết>'}');
  }
  stdout.writeln('ai: $ok/${cases.length} khớp');
  exit(ok == cases.length ? 0 : 1);
}
