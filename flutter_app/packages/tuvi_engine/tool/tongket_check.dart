// So Tổng kết tháng / công cụ gợi ý / phản hồi với bản TS (tool/parity/tongket.json, sinh bởi tool/tongket_check.mts).
import 'dart:convert';
import 'dart:io';

import 'package:tuvi_engine/src/js.dart';
import 'package:tuvi_engine/src/lib/profile.dart';
import 'package:tuvi_engine/src/tongket.dart' as t;

void main() {
  final dir = Platform.script.resolve('parity/');
  final profiles = sanitizeProfiles(jsonDecode(File.fromUri(dir.resolve('cases/_profiles.json')).readAsStringSync()));
  final cases = (jsonDecode(File.fromUri(dir.resolve('tongket.json')).readAsStringSync()) as List).cast<Map<String, dynamic>>();
  var ok = 0;
  var d = <String, dynamic>{};
  for (final c in cases) {
    Clock.fix((c['now'] as num).toInt());
    final kind = c['kind'] as String;
    if (kind == 'init') {
      d = Map<String, dynamic>.from(jsonDecode(jsonEncode(c['d'])) as Map);
      ok++;
      continue;
    }
    Object? res;
    try {
      switch (kind) {
        case 'tongKet':
          final pi = c['profile'];
          res = t.tongKet(Map<String, dynamic>.from(jsonDecode(jsonEncode(c['d'])) as Map), pi == null ? null : profiles[pi as int], c['m'] as String?);
        case 'home':
          res = t.homeTools(d);
        case 'usage':
          res = t.recordUsage(d, c['a']);
        case 'setHome':
          t.setHomeTools(d, c['a']);
          res = t.homeTools(d);
        case 'fb':
          t.setFeedback(d, c['a'], c['b']);
          res = t.todayState(d);
        default:
          res = t.todayState(d);
      }
    } on JsError catch (e) {
      res = {'error': e.message};
    }
    final a = jsonEncode(c['res']), b = jsonEncode(res);
    final dOk = kind == 'tongKet' || jsonEncode(c['d']) == jsonEncode(d);
    if (a == b && dOk) {
      ok++;
      continue;
    }
    stdout.writeln('✗ $kind ${c['profile'] ?? ''} ${c['m'] ?? c['a'] ?? ''} @${c['now']}${dOk ? '' : ' (dữ liệu khác)'}');
    var i = 0;
    while (i < a.length && i < b.length && a[i] == b[i]) {
      i++;
    }
    final from = i > 80 ? i - 80 : 0;
    stdout.writeln('    TS  =…${a.substring(from, (i + 80).clamp(0, a.length))}\n    Dart=…${b.substring(from, (i + 80).clamp(0, b.length))}');
    if (!dOk) stdout.writeln('    d TS=${jsonEncode(c['d'])}\n    d Dart=${jsonEncode(d)}');
  }
  stdout.writeln('tongket: $ok/${cases.length} khớp');
  exit(ok == cases.length ? 0 : 1);
}
