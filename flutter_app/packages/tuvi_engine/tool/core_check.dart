// So lõi engine Dart (lịch âm, can chi, resolveBirth, buildChart + analyze, greeting) với kết quả mẫu TS
// trong tool/parity/core.json (sinh bởi tool/core_check.mts).
//
//   dart run tool/core_check.dart [-v]
import 'dart:convert';
import 'dart:io';

import 'package:tuvi_engine/src/engine/analysis.dart';
import 'package:tuvi_engine/src/engine/birth.dart';
import 'package:tuvi_engine/src/engine/chart.dart';
import 'package:tuvi_engine/src/engine/constants.dart';
import 'package:tuvi_engine/src/engine/lunar.dart';
import 'package:tuvi_engine/src/js.dart';
import 'package:tuvi_engine/src/lib/greeting.dart';

final fixedMs = DateTime.utc(2026, 12, 7, 2, 30).millisecondsSinceEpoch;

int fnv(String s) {
  var h = 0x811c9dc5;
  for (final c in s.codeUnits) {
    h ^= c;
    h = u32(imul(h, 0x01000193));
  }
  return u32(h);
}

void main(List<String> args) {
  final verbose = args.contains('-v');
  Clock.fix(fixedMs);
  final data = jsonDecode(File.fromUri(Platform.script.resolve('parity/core.json')).readAsStringSync()) as Map<String, dynamic>;
  final results = <String, List<int>>{};
  void check(String group, bool ok, String Function() msg) {
    final r = results.putIfAbsent(group, () => [0, 0]);
    if (ok) {
      r[0]++;
    } else {
      r[1]++;
      if (r[1] <= (verbose ? 20 : 3)) stdout.writeln('✗ [$group] ${msg()}');
    }
  }

  bool numEq(num a, num b) => a == b || (a - b).abs() <= 1e-9 * (a.abs() > 1 ? a.abs() : 1);
  String enc(Object? v) => jsonEncode(v);

  // 1) dương → âm
  for (final r in (data['s2l'] as List).cast<List>()) {
    final l = solarToLunar(r[0] as int, r[1] as int, r[2] as int);
    final got = [r[0], r[1], r[2], l.day, l.month, l.year, l.leap ? 1 : 0, l.jd];
    check('solarToLunar', enc(got) == enc(r), () => 'TS=$r Dart=$got');
  }

  // 2) âm → dương + độ dài tháng
  for (final r in (data['l2s'] as List).cast<List>()) {
    final s = lunarToSolar(r[0] as int, r[1] as int, r[2] as int, r[3] == 1);
    final len = lunarMonthLength(r[1] as int, r[2] as int, r[3] == 1);
    final got = [r[0], r[1], r[2], r[3], s, len];
    check('lunarToSolar', enc(got) == enc(r), () => 'TS=$r Dart=$got');
  }

  // 3) kinh độ mặt trời
  for (final r in (data['sun'] as List).cast<List>()) {
    final jd = jdFromDateTime(r[0] as int, r[1] as int, r[2] as int, r[3] as int, r[4] as int);
    final sl = sunLongitudeDeg(jd);
    check('sunLongitude', numEq(jd, r[5] as num) && numEq(sl, r[6] as num), () => 'TS=$r Dart=[$jd, $sl]');
  }

  // 4) can chi, nạp âm
  for (final r in (data['misc'] as List).cast<List>()) {
    switch (r[0]) {
      case 'year':
        final y = r[1] as int;
        final got = ['year', y, canOfYear(y), chiOfYear(y), canChiOfYear(y)];
        check('canChi', enc(got) == enc(r), () => 'TS=$r Dart=$got');
      case 'hour':
        final got = ['hour', r[1], hourToChi(r[1] as int)];
        check('canChi', enc(got) == enc(r), () => 'TS=$r Dart=$got');
      case 'napAm':
        List got;
        try {
          got = ['napAm', r[1], r[2], napAm(r[1] as int, r[2] as int), giapTyIndex(r[1] as int, r[2] as int)];
        } on JsError catch (e) {
          got = ['napAm', r[1], r[2], 'ERR ${e.message}'];
        }
        check('napAm', enc(got) == enc(r), () => 'TS=$r Dart=$got');
    }
  }

  // 5) resolveBirth
  for (final r in (data['resolved'] as List).cast<List>()) {
    final input = BirthInput.fromJson(r[0])!;
    Object? got;
    try {
      got = jsonDecode(enc(resolveBirth(input)));
    } on JsError catch (e) {
      got = 'ERR ${e.message}';
    }
    check('resolveBirth', enc(got) == enc(r[1]) && hasHour(input) == r[2], () => 'input=${enc(r[0])}\n   TS=${enc(r[1])}\n Dart=${enc(got)}');
  }

  // 6) buildChart + analyze (so băm JSON — gồm cả thứ tự khóa)
  for (final r in (data['charts'] as List).cast<List>()) {
    final input = BirthInput.fromJson(r[0])!;
    try {
      final c = buildChart(input);
      final s = enc(c);
      final a = enc(analyze(c));
      if (r[1] is String) {
        check('buildChart', false, () => 'input=${enc(r[0])} TS lỗi ${r[1]}, Dart không lỗi');
        continue;
      }
      check('buildChart', fnv(s) == r[1], () {
        if (r[3] != null) return 'input=${enc(r[0])}\n   TS=${enc(r[3]).substring(0, 400)}\n Dart=${s.substring(0, 400)}';
        return 'input=${enc(r[0])} (băm lệch)';
      });
      check('analyze', fnv(a) == r[2], () => 'input=${enc(r[0])} (băm lệch)');
    } on JsError catch (e) {
      check('buildChart', r[1] == 'ERR ${e.message}', () => 'input=${enc(r[0])} TS=${r[1]} Dart=ERR ${e.message}');
    }
  }
  check('currentLunarYear', currentLunarYear() == data['currentLunarYear'], () => 'TS=${data['currentLunarYear']} Dart=${currentLunarYear()}');

  // 7) greeting
  for (final r in (data['greets'] as List).cast<List>()) {
    final got = greeting(r[0] as int);
    check('greeting', enc(got) == enc(r[1]), () => 'ms=${r[0]} TS=${enc(r[1])} Dart=${enc(got)}');
  }

  var fail = 0;
  for (final e in results.entries) {
    stdout.writeln('[${e.key}] ${e.value[0]}/${e.value[0] + e.value[1]} khớp');
    fail += e.value[1];
  }
  stdout.writeln(fail == 0 ? '\nTất cả khớp.' : '\n$fail lệch.');
  exit(fail == 0 ? 0 : 1);
}
