// So kết quả engine Dart với kết quả mẫu của backend TypeScript (tool/parity/fixtures/*.json).
//
//   dart run tool/parity.dart              # mọi nhóm
//   dart run tool/parity.dart tarot bazi   # chỉ vài nhóm
//   dart run tool/parity.dart -v tarot     # in thêm chi tiết
//
// Tạo/cập nhật kết quả mẫu: xem tool/parity/gen_fixtures.mts.
import 'dart:convert';
import 'dart:io';

import 'package:tuvi_engine/src/js.dart';
import 'package:tuvi_engine/src/lib/profile.dart';
import 'package:tuvi_engine/src/tools/run.dart';

/// Trùng với FIXED_MS trong gen_fixtures.mts: 2026-12-07 09:30 giờ Việt Nam.
final fixedMs = DateTime.utc(2026, 12, 7, 2, 30).millisecondsSinceEpoch;

void main(List<String> args) {
  final verbose = args.contains('-v');
  final only = args.where((a) => !a.startsWith('-')).toSet();
  Clock.fix(fixedMs);
  final dir = Directory.fromUri(Platform.script.resolve('parity/'));
  final profiles = sanitizeProfiles(jsonDecode(File('${dir.path}cases/_profiles.json').readAsStringSync()));

  var pass = 0, fail = 0;
  final failedKeys = <String, int>{};
  final files = Directory('${dir.path}fixtures').listSync().whereType<File>().where((f) => f.path.endsWith('.json')).toList()
    ..sort((a, b) => a.path.compareTo(b.path));
  for (final f in files) {
    final group = f.uri.pathSegments.last.replaceAll('.json', '');
    if (only.isNotEmpty && !only.contains(group)) continue;
    final cases = (jsonDecode(f.readAsStringSync()) as List).cast<Map<String, dynamic>>();
    var gPass = 0;
    for (final c in cases) {
      final key = c['key'] as String;
      final label = '$key?${c['q'] ?? ''}${c['extra'] != null ? ' extra=${jsonEncode(c['extra'])}' : ''}${c['profile'] != null ? ' p${c['profile']}' : ''}';
      final pi = c['profile'];
      final profile = pi is int && pi < profiles.length ? profiles[pi] : null;
      final list = c['noProfiles'] == true ? <Profile>[] : profiles;
      final extra = (c['extra'] as Map?)?.cast<String, dynamic>() ?? const <String, dynamic>{};
      ToolReq mk() {
        Rng.seed(42);
        return makeReq('${c['q'] ?? ''}', profile, list, extra);
      }

      final diffs = <String>[];
      Object? data;
      String? error;
      try {
        data = jsonDecode(jsonEncode(runTool(key, mk())));
      } on ToolInputError catch (e) {
        error = e.message;
      } catch (e, st) {
        error = 'CRASH: ${e is JsError ? e.message : e}';
        if (verbose) stderr.writeln(st.toString().split('\n').take(6).join('\n'));
      }
      if (error != c['error']) diffs.add('error: TS=${c['error']} | Dart=$error');
      if (c['error'] == null && error == null) _cmp(c['data'], data, r'$', diffs);

      String ctx;
      try {
        ctx = toolContext(key, mk());
      } catch (e) {
        ctx = 'CRASH: ${e is JsError ? e.message : e}';
      }
      if (ctx != c['context']) {
        final a = '${c['context']}'.split('\n'), b = ctx.split('\n');
        var i = 0;
        while (i < a.length && i < b.length && a[i] == b[i]) {
          i++;
        }
        diffs.add('context dòng ${i + 1}: TS=${i < a.length ? a[i] : '<hết>'} | Dart=${i < b.length ? b[i] : '<hết>'}');
      }

      if (diffs.isEmpty) {
        pass++;
        gPass++;
      } else {
        fail++;
        failedKeys[key] = (failedKeys[key] ?? 0) + 1;
        stdout.writeln('✗ [$group] $label');
        for (final d in diffs.take(verbose ? 40 : 6)) {
          stdout.writeln('    $d');
        }
        if (diffs.length > (verbose ? 40 : 6)) stdout.writeln('    … ${diffs.length - (verbose ? 40 : 6)} khác biệt nữa');
      }
    }
    stdout.writeln('[$group] $gPass/${cases.length} khớp');
  }
  stdout.writeln('\nTổng: $pass khớp, $fail lệch.');
  if (failedKeys.isNotEmpty) stdout.writeln('Lệch theo công cụ: $failedKeys');
  exit(fail == 0 ? 0 : 1);
}

bool _numEq(num a, num b) => a == b || (a - b).abs() <= 1e-9 * (a.abs() > 1 ? a.abs() : 1);

void _cmp(Object? a, Object? b, String path, List<String> out) {
  if (out.length > 60) return;
  if (a is num && b is num) {
    if (!_numEq(a, b)) out.add('$path: TS=$a | Dart=$b');
    return;
  }
  if (a is Map && b is Map) {
    for (final k in {...a.keys, ...b.keys}) {
      final av = a[k], bv = b[k];
      if (av == null && bv == null) continue; // thiếu khóa ≈ null
      _cmp(av, bv, '$path.$k', out);
    }
    return;
  }
  if (a is List && b is List) {
    if (a.length != b.length) out.add('$path: độ dài TS=${a.length} | Dart=${b.length}');
    for (var i = 0; i < a.length && i < b.length; i++) {
      _cmp(a[i], b[i], '$path[$i]', out);
    }
    return;
  }
  if (a != b) {
    String s(Object? v) {
      final t = jsonEncode(v);
      return t.length > 160 ? '${t.substring(0, 160)}…' : t;
    }

    out.add('$path: TS=${s(a)} | Dart=${s(b)}');
  }
}
