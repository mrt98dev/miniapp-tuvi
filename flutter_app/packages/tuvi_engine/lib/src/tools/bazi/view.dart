// Port của backend/src/tools/bazi/view.ts — dựng dữ liệu hiển thị (đã tính sẵn) cho các khối giao diện Bát tự.
// Các hàm dựng khối trả Map<String, dynamic> cùng khóa, cùng thứ tự như object TS.
// ignore_for_file: constant_identifier_names
import 'dart:math' as math;

import '../../js.dart';
import 'data.dart';
import 'engine.dart';
import 'helpers.dart';

/// Kết quả nowVN(): {day, month, year, hour, minute, weekday} (weekday 0 = CN … 6 = T7, như getUTCDay()).
class VNNow {
  final int day, month, year, hour, minute, weekday;
  const VNNow(this.day, this.month, this.year, this.hour, this.minute, this.weekday);
  Map<String, dynamic> toJson() =>
      {'day': day, 'month': month, 'year': year, 'hour': hour, 'minute': minute, 'weekday': weekday};
}

/// Giờ Việt Nam (UTC+7) hiện tại (theo Clock).
VNNow nowVN() {
  final d = Clock.nowVN();
  return VNNow(d.day, d.month, d.year, d.hour, d.minute, jsDay(d));
}

// ---------------------------------------------------------------- tứ trụ
Map<String, dynamic> pillarTable(BaziChart chart) => {
      'hasHour': chart.hasHour,
      'pillars': [
        for (final p in chart.pillars)
          <String, dynamic>{
            'key': p.key,
            'label': p.label,
            'can': p.can,
            'chi': p.chi,
            'canName': p.canName,
            'chiName': p.chiName,
            'canHanh': p.canHanh,
            'chiHanh': p.chiHanh,
            'canYinYang': p.can % 2 == 0 ? 'dương' : 'âm',
            'napAm': p.napAm.toJson(),
            'hidden': [
              for (final h in p.hidden) {'can': h.can, 'name': h.name, 'hanh': h.hanh, 'role': h.role, 'tenGod': h.tenGod},
            ],
            'canTenGod': p.canTenGod,
            'truongSinh': p.truongSinh,
            'truongSinhInfo': TRUONG_SINH_INFO[p.truongSinh] ?? '',
            'thanSat': p.thanSat,
          },
      ],
    };

// ---------------------------------------------------------------- ngũ hành
Map<String, dynamic> elements(BaziChart chart) {
  final max = [for (final h in HANH_LIST) chart.tallyPct[h]!, 1].reduce(math.max);
  return {
    'bars': [
      for (final h in HANH_LIST) {'h': h, 'pct': chart.tallyPct[h], 'width': (chart.tallyPct[h]! / max) * 100},
    ],
    'top': stableSort(HANH_LIST, (String a, String b) => cmpNum(chart.tally[b]! - chart.tally[a]!))[0],
    'missing': [for (final h in HANH_LIST) if (chart.tally[h]! < 0.35) h],
  };
}

// ---------------------------------------------------------------- nhật chủ & vượng suy
Map<String, dynamic> dayMaster(BaziChart chart) {
  final d = chart.dayMaster;
  final info = CAN_INFO[d.can] as Map;
  return {'name': d.name, 'hanh': d.hanh, 'yinYang': d.yang ? 'dương' : 'âm', 'image': info['image'], 'text': info['text']};
}

Map<String, dynamic> strength(BaziChart chart) {
  final s = chart.strength;
  return {
    'score': s.score,
    'level': s.level,
    'tone': s.score >= 54
        ? 'good'
        : s.score >= 46
            ? 'mid'
            : 'bad',
    'dacLenh': s.dacLenh,
    'dacDia': s.dacDia,
    'dacThe': s.dacThe,
    'info': STRENGTH_INFO[s.level],
    'monthChiName': chart.pillars[1].chiName,
    'dmHanh': chart.dayMaster.hanh,
    'seasonState': s.seasonState,
    'seasonInfo': SEASON_INFO[s.seasonState],
    'roots': s.roots,
    'helpers': s.helpers,
    'supportPct': jsRound(s.supportRatio * 100),
  };
}

// ---------------------------------------------------------------- dụng / hỷ / kỵ thần
const List<String> ROLE_ORDER = ['dụng', 'hỷ', 'nhàn', 'cừu', 'kỵ'];

/// {role, label, tone, hanh, group}.
Map<String, dynamic> roleView(BaziChart chart, String r) {
  final h = roleHanh(chart, r);
  return {'role': r, 'label': ROLE_LABEL[r], 'tone': ROLE_TONE[r], 'hanh': h, 'group': groupNameOf(chart, h)};
}

/// `roles` chọn và sắp các vai trò hiển thị (mặc định đủ 5).
Map<String, dynamic> gods(BaziChart chart, [List<String> roles = ROLE_ORDER]) {
  final g = chart.gods;
  return {
    'roles': [for (final r in roles) roleView(chart, r)],
    'method': g.method,
    'dieuHauNote': g.dieuHauNote,
    'dung': g.dung,
    'hy': g.hy,
    'ky': g.ky,
  };
}

/// {h, ...HANH_INFO[h]}.
Map<String, dynamic> hanhApply(String h) => {'h': h, ...(HANH_INFO[h] as Map<String, dynamic>)};

// ---------------------------------------------------------------- quan hệ, thần sát, thập thần
Map<String, dynamic> relations(BaziChart chart) => {
      'items': [
        for (final r in chart.relations) {'kind': r.kind, 'text': r.text, 'tone': r.tone},
      ],
      'kinds': [
        for (final k in {for (final r in chart.relations) r.kind}) {'kind': k, 'info': RELATION_INFO[k]},
      ],
    };

Map<String, dynamic> thanSat(BaziChart chart) => {
      'hits': [
        for (final s in chart.thanSat)
          if (s.hits.isNotEmpty)
            {
              'name': s.name,
              'where': s.hits.map((k) => 'trụ ${PILLAR_LABEL[k]!.toLowerCase()}').join(', '),
              'info': THAN_SAT_INFO[s.name] ?? '',
            },
      ],
      'khongVong': chart.khongVong.map((c) => CHI[c]).join(', '),
    };

List<Map<String, dynamic>> groupLegend(BaziChart chart) {
  final g = groupHanh(chart.dayMaster.hanh);
  return [
    for (final k in g.keys) {'group': k, 'hanh': g[k], 'info': GROUP_INFO[k]},
  ];
}

// ---------------------------------------------------------------- vận (đại vận, lưu niên, ngày/tháng)
/// PeriodView: {name, canName, chiName, canHanh, stemGod, stemRoleLabel, branchGod, branchRoleLabel, stemRoleTone,
/// theme, advice, relations, score, verdict}.
Map<String, dynamic> periodView(PeriodReading r) {
  final parts = r.name.split(' ');
  return {
    'name': r.name,
    'canName': parts[0],
    'chiName': parts.length > 1 ? parts[1] : null,
    'canHanh': HANH_LIST[r.can ~/ 2],
    'stemGod': r.stemGod,
    'stemRoleLabel': ROLE_LABEL[r.stemRole],
    'branchGod': r.branchGod,
    'branchRoleLabel': ROLE_LABEL[r.branchRole],
    'stemRoleTone': ROLE_TONE[r.stemRole],
    'theme': TEN_GOD_PERIOD[r.stemGod],
    'advice': PERIOD_ADVICE[r.stemRole],
    'relations': [
      for (final x in r.relations) {'text': x.text, 'tone': x.tone},
    ],
    'score': r.score,
    'verdict': verdictLabel(r.score),
  };
}

Map<String, dynamic> daiVan(BaziChart chart) {
  final dv = chart.daiVan;
  final t = dv.termLocal;
  return {
    'gender': chart.gender == 'nam' ? 'Nam' : 'Nữ',
    'yearCanName': chart.pillars[0].canName,
    'yearYinYang': chart.pillars[0].can % 2 == 0 ? 'dương' : 'âm',
    'forward': dv.forward,
    'termName': dv.termName,
    'termDate': '${t.day}/${t.month}/${t.year}',
    'days': toFixed(dv.days, 1),
    'startYears': dv.startYears,
    'startMonths': dv.startMonths,
    'startYear': dv.startYear,
    'hasHour': chart.hasHour,
    'pillars': [
      for (final p in dv.pillars)
        {
          'index': p.index,
          'name': p.name,
          'fromYear': p.fromYear,
          'toYear': p.toYear,
          'ageFrom': p.ageFrom,
          'tenGod': p.tenGod,
          'info': TEN_GOD_INFO[p.tenGod],
        },
    ],
  };
}

/// Đại vận đang đi trong năm `year`: {year, index, name, tenGod, info, branchGod} hoặc null.
Map<String, dynamic>? daiVanCur(BaziChart chart, int year) {
  final c = currentDaiVan(chart, year);
  return c != null
      ? {'year': year, 'index': c.index, 'name': c.name, 'tenGod': c.tenGod, 'info': TEN_GOD_INFO[c.tenGod], 'branchGod': c.branchGod}
      : null;
}

/// {year, name, age, period: PeriodView, daiVan: {name, verdict} | null}.
Map<String, dynamic> luuNienView(BaziChart chart, int year) {
  final ln = luuNien(chart, year);
  return {
    'year': year,
    'name': ln.name,
    'age': ln.age,
    'period': periodView(ln),
    'daiVan': ln.daiVan != null && ln.daiVanReading != null
        ? {'name': ln.daiVan!.name, 'verdict': verdictLabel(ln.daiVanReading!.score)}
        : null,
  };
}

/// Phần "Đại vận + lưu niên" phụ thuộc năm đang xem: {year, cur, luuNien}.
Map<String, dynamic> vanOfYear(BaziChart chart, int year) =>
    {'year': year, 'cur': daiVanCur(chart, year), 'luuNien': luuNienView(chart, year)};

PeriodReading? daiVanReading(BaziChart chart, int year) {
  final dv = currentDaiVan(chart, year);
  return dv != null ? evaluatePeriod(chart, dv.can, dv.chi) : null;
}
