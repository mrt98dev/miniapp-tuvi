// Port của backend/src/tools/tuvi/api.ts — lá số 12 cung, tử vi trọn đời, giai đoạn cuộc đời, đoán giờ sinh,
// xem theo chủ đề.
import 'dart:math' as math;

import '../../data/interpret.dart';
import '../../engine/analysis.dart';
import '../../engine/chart.dart';
import '../../engine/constants.dart';
import '../../js.dart';
import '../types.dart';
import 'chude.dart';
import 'common.dart';

/* ---------------- Lá số 12 cung ---------------- */

final Set<String> _KEY_STARS = {...LUC_CAT, ...LUC_SAT, 'Thiên Mã'};
const Map<String, String> _MENH_VCD = {
  'meaning':
      'Mệnh vô chính diệu là Mệnh không có chính tinh tọa thủ. Người có Mệnh này thường linh hoạt, dễ thích nghi, chịu ảnh hưởng nhiều của môi trường, người xung quanh và các phụ tinh trong cung; tính cách định hình rõ dần theo trải nghiệm.',
  'advice':
      'Nên chọn môi trường và người đồng hành tốt, đặt mục tiêu rõ ràng để không bị cuốn theo hoàn cảnh. Chính tinh mượn từ cung xung chiếu chỉ để tham khảo, cần xét thêm phụ tinh và tam phương tứ chính.',
};

List<String> _keywords(String name) => (mainStarInfo(name)?['keywords'] as List?)?.cast<String>() ?? const [];

Map<String, dynamic> _laSo(BirthInput input) {
  final data = computeTuVi(input);
  final chart = data.chart, reading = data.reading;
  final P = chart.palaces;
  final palaces = P.map((p) {
    final r = reading.palaces.firstWhere((x) => x.palace.index == p.index);
    return <String, dynamic>{
      'index': p.index,
      'tp': tamPhuongTuChinh(p.index),
      'ask': palaceAsk(p.name),
      'main': r.mainStars.map((n) {
        Star? st;
        for (final x in P[chart.starIndex[n]!].chinhTinh) {
          if (x.name == n) {
            st = x;
            break;
          }
        }
        final info = mainStarInfo(n);
        return {
          'name': n,
          'hanViet': info?['hanViet'] ?? '',
          'element': info?['element'] ?? '',
          'brightness': brightnessLabel(st?.brightness),
          'hoa': st?.hoa,
          'keywords': info != null ? _keywords(n).join(' · ') : '',
        };
      }).toList(),
      'key': [...p.catTinh, ...p.hungTinh]
          .where((s) => _KEY_STARS.contains(s.name))
          .map((s) => {'name': s.name, 'hung': s.kind == 'hung', 'hoa': s.hoa != null && s.hoa!.isNotEmpty ? s.hoa!.replaceFirst('Hóa ', '') : null})
          .toList(),
      'minor': [...p.catTinh, ...p.hungTinh].where((s) => s.kind != 'hoa' && !_KEY_STARS.contains(s.name)).map((s) => s.name).toList(),
      'profiles': p.index == chart.menhIndex
          ? [
              for (final n in r.mainStars)
                if (mainStarInfo(n) != null)
                  {
                    'name': n,
                    'borrowed': r.borrowed,
                    'nature': mainStarInfo(n)!['nature'],
                    'bright': mainStarInfo(n)!['bright'],
                    'dark': mainStarInfo(n)!['dark'],
                  },
            ]
          : [],
      'vcdNote': p.index == chart.menhIndex && p.chinhTinh.isEmpty ? _MENH_VCD : null,
      'aux': [...p.catTinh, ...p.hungTinh].where((s) => s.kind != 'hoa').map((s) {
        final info = auxStarInfo(s.name);
        return {
          'name': s.name,
          'hung': s.kind == 'hung',
          'brightness': brightnessLabel(s.brightness),
          'group': info?['group'],
          'meaning': info?['meaning'],
        };
      }).toList(),
    };
  }).toList();
  final c = chart;
  return {
    'chart': chart,
    'reading': reading,
    'palaces': palaces,
    'historyLabel': '${c.name} — ${c.solar.day}/${c.solar.month}/${c.solar.year} giờ ${CHI[c.hourChi]} (${c.canChi.year}, ${c.amDuong})',
  };
}

String _laSoContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final chart = r['chart'] as Chart, reading = r['reading'] as Reading;
  final pats = reading.patterns.map((p) => '${p.name} (${p.detail})').join('; ');
  return [
    ...chartContextLines(chart),
    'Tổng quan: ${reading.overview.join(' ')}',
    'Cách cục: ${pats.isNotEmpty ? pats : 'không có'}',
    'Điểm 12 cung: ${reading.palaces.map((x) => '${x.palace.name} ${x.score}/100 ${x.verdict}').join('; ')}',
    reading.currentDaiHan != null ? 'Đại hạn hiện tại: ${reading.currentDaiHan!.join(' ')}' : '',
    'Vận năm ${chart.view.year} (${chart.view.canChi}): ${reading.yearly.join(' ')}',
  ].where((s) => s.isNotEmpty).join('\n');
}

/* ---------------- Tử vi trọn đời ---------------- */

({List<String> strengths, List<String> cautions}) _strengthsAndCautions(Chart chart) {
  final ids = tamPhuongTuChinh(chart.menhIndex);
  final strengths = <String>[];
  final cautions = <String>[];
  for (final i in [ids[0], ids[2], ids[3], ids[1]]) {
    for (final s in [...chart.palaces[i].catTinh, ...chart.palaces[i].hungTinh]) {
      final info = auxStarInfo(s.name);
      if (info == null) continue;
      if (LUC_CAT.contains(s.name) || const ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Thiên Mã'].contains(s.name)) {
        strengths.add('${s.name}: ${info['meaning']}');
      }
      if (LUC_SAT.contains(s.name) || s.name == 'Hóa Kỵ') cautions.add('${s.name}: ${info['meaning']}');
    }
  }
  return (strengths: strengths.toSet().take(6).toList(), cautions: cautions.toSet().take(6).toList());
}

String _bestRanges(Chart chart, String name, [int n = 2]) => stableSort(
      stableSort(decadesFor(chart, name), (DecadeScore a, DecadeScore b) => b.score - a.score).take(n),
      (DecadeScore a, DecadeScore b) => a.decade.daiHan.from - b.decade.daiHan.from,
    ).map((d) => '${d.decade.daiHan.from}–${d.decade.daiHan.to} tuổi').join(' và ');

Map<String, dynamic> _sc(int score) => {'score': score, 'verdict': verdictOf(score)};

Map<String, dynamic> _tronDoi(BirthInput input) {
  final data = computeTuVi(input);
  final chart = data.chart, reading = data.reading;
  final menh = readByName(chart, 'Mệnh');
  final ql = readByName(chart, 'Quan Lộc');
  final tai = readByName(chart, 'Tài Bạch');
  final pt = readByName(chart, 'Phu Thê');
  final ta = readByName(chart, 'Tật Ách');
  final phuc = readByName(chart, 'Phúc Đức');
  final sc = _strengthsAndCautions(chart);
  final love = loveYears(chart, 18, 40);
  final totalScore = jsRound((menh.score * 3 + ql.score + tai.score + pt.score + phuc.score + ta.score) / 8);
  final familyScore =
      jsRound((readByName(chart, 'Tử Tức').score + readByName(chart, 'Phụ Mẫu').score + readByName(chart, 'Điền Trạch').score) / 3);
  final weakest = stableSort([menh, ql, tai, pt, ta, phuc], (PalaceReading a, PalaceReading b) => a.score - b.score)[0].palace.name;

  String brightText(Star s) {
    final info = mainStarInfo(s.name);
    final t = s.brightness == 'H' ? (info?['dark']) : (info?['bright']);
    return '${info?['nature'] ?? ''} ${t ?? ''}';
  }

  return {
    'notes': chart.notes,
    'name': chart.name,
    'total': _sc(totalScore),
    'canChiYear': chart.canChi.year,
    'amDuong': chart.amDuong,
    'banMenh': chart.banMenh.name,
    'cuc': chart.cuc.ten,
    'overview': reading.overview,
    'patterns': reading.patterns,
    'menh': {
      ..._sc(menh.score),
      'borrowed': menh.borrowed,
      'stars': mainOf(chart, menh.palace).map((s) => {'name': s.name, 'label': brightnessLabel(s.brightness), 'text': brightText(s)}).toList(),
      'thanCu': chart.thanCu,
      'thanAsk': palaceAsk(chart.thanCu),
      'strengths': sc.strengths,
      'cautions': sc.cautions,
    },
    'career': {..._sc(ql.score), 'stars': starTexts(mainOf(chart, ql.palace), 'Quan Lộc'), 'hoa': ql.hoa, 'best': _bestRanges(chart, 'Quan Lộc')},
    'wealth': {
      ..._sc(tai.score),
      'stars': starTexts(mainOf(chart, tai.palace), 'Tài Bạch'),
      'hoa': tai.hoa,
      'locTon': chart.palaces[chart.starIndex['Lộc Tồn']!].name,
      'hoaLoc': chart.palaces[chart.tuHoa['Hóa Lộc']!.index].name,
      'best': _bestRanges(chart, 'Tài Bạch'),
    },
    'love': {
      ..._sc(pt.score),
      'stars': starTexts(mainOf(chart, pt.palace), 'Phu Thê'),
      'hoa': pt.hoa,
      'tuanTriet': pt.tuanTriet,
      'years': love.isNotEmpty ? love.take(8).map((y) => '${y.year} (${y.age} tuổi)').join(', ') : null,
    },
    'family': {
      ..._sc(familyScore),
      'rows': const ['Phụ Mẫu', 'Huynh Đệ', 'Tử Tức', 'Điền Trạch'].map((n) {
        final r = readByName(chart, n);
        return {
          'name': n,
          'starLine': starLine(r.palace),
          'verdict': r.verdict,
          'text': mainOf(chart, r.palace).take(1).map((s) => natureOf(s.name)).join(' '),
        };
      }).toList(),
    },
    'health': {..._sc(ta.score), 'stars': starTexts(mainOf(chart, ta.palace), 'Tật Ách')},
    'phuc': {
      ..._sc(phuc.score),
      'stars': mainOf(chart, phuc.palace).map((s) => {'name': s.name, 'text': natureOf(s.name)}).toList(),
      'meaning': palaceInfo('Phúc Đức')?['meaning'] ?? '',
    },
    'decades': stableSort<Palace>(chart.palaces, (a, b) => a.daiHan.from - b.daiHan.from).where((p) => p.daiHan.from <= 95).map((p) {
      final dh = decadeHoa(chart, p);
      final lp = dh['Hóa Lộc']!.palace.name;
      final kp = dh['Hóa Kỵ']!.palace.name;
      return {
        'index': p.index,
        'from': p.daiHan.from,
        'to': p.daiHan.to,
        'name': p.name,
        'starLine': starLine(p),
        'isCurrent': p.isCurrentDaiHan,
        ..._sc(palaceScore(chart, p.index)),
        'ask': palaceAsk(p.name),
        'stars': mainOf(chart, p).map((s) => {'name': s.name, 'text': natureOf(s.name)}).toList(),
        'loc': {'palace': lp, 'star': dh['Hóa Lộc']!.star, 'text': sihuaInPalace('Hóa Lộc', lp) ?? ''},
        'ky': {'palace': kp, 'star': dh['Hóa Kỵ']!.star, 'text': sihuaInPalace('Hóa Kỵ', kp) ?? ''},
      };
    }).toList(),
    'advice': [
      'Phát huy thế mạnh của Mệnh (${menh.mainStars.isNotEmpty ? menh.mainStars.join(', ') : 'vô chính diệu'}): ${mainOf(chart, menh.palace).expand((s) => _keywords(s.name).take(2)).join(', ').toLowerCase()}.',
      'Đầu tư công sức vào lĩnh vực của cung Thân (${chart.thanCu}) — đó là nơi tạo dấu ấn cuộc đời.',
      'Tận dụng các giai đoạn thuận: sự nghiệp ${_bestRanges(chart, 'Quan Lộc', 1)}, tài chính ${_bestRanges(chart, 'Tài Bạch', 1)}.',
      'Cung yếu nhất là $weakest: nên chủ động chuẩn bị, học hỏi và tìm người hỗ trợ ở mảng này.',
    ],
    'disclaimer': DISCLAIMER,
    'chartLines': chartContextLines(chart),
  };
}

String _tronDoiContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  Map<String, dynamic> m(String k) => r[k] as Map<String, dynamic>;
  String st(Object? xs) => (xs as List).cast<Map<String, dynamic>>().map((s) => '${s['name']}: ${s['text']}').join(' ');
  final pats = (r['patterns'] as List).cast<Pattern>().map((p) => '${p.name} (${p.detail})').join('; ');
  final menh = m('menh'), career = m('career'), wealth = m('wealth'), love = m('love'), family = m('family');
  final strengths = (menh['strengths'] as List).cast<String>(), cautions = (menh['cautions'] as List).cast<String>();
  return [
    ...(r['chartLines'] as List).cast<String>(),
    'Điểm tổng: ${m('total')['score']}/100 (${m('total')['verdict']}).',
    'Tổng quan: ${(r['overview'] as List).join(' ')}',
    'Cách cục: ${pats.isNotEmpty ? pats : 'không có'}',
    'Tính cách (Mệnh ${menh['score']}): ${st(menh['stars'])}',
    strengths.isNotEmpty ? 'Điểm mạnh: ${strengths.join('; ')}' : '',
    cautions.isNotEmpty ? 'Cần rèn luyện: ${cautions.join('; ')}' : '',
    'Sự nghiệp (${career['score']}): ${st(career['stars'])} Giai đoạn thăng hoa: ${career['best']}.',
    'Tài lộc (${wealth['score']}): ${st(wealth['stars'])} Giai đoạn dồi dào: ${wealth['best']}.',
    'Tình duyên (${love['score']}): ${st(love['stars'])}${love['years'] != null && '${love['years']}'.isNotEmpty ? ' Năm có tin vui: ${love['years']}.' : ''}',
    'Gia đạo (${family['score']}): ${(family['rows'] as List).cast<Map<String, dynamic>>().map((x) => '${x['name']} ${x['verdict']}').join('; ')}',
    'Sức khỏe (${m('health')['score']}): ${st(m('health')['stars'])}',
    'Phúc đức (${m('phuc')['score']}).',
    'Đại hạn: ${(r['decades'] as List).cast<Map<String, dynamic>>().map((d) => '${d['from']}–${d['to']} ${d['name']} ${d['score']}${d['isCurrent'] == true ? ' (hiện tại)' : ''}').join('; ')}',
  ].where((s) => s.isNotEmpty).join('\n');
}

/* ---------------- Giai đoạn cuộc đời ---------------- */

const _PHASES = [
  (key: 'tien', title: 'Tiền vận', range: [0, 29], desc: 'tuổi trẻ, học hành, lập thân'),
  (key: 'trung', title: 'Trung vận', range: [30, 54], desc: 'lập nghiệp, gia đình, tích lũy'),
  (key: 'hau', title: 'Hậu vận', range: [55, 90], desc: 'thành quả, an hưởng, truyền lại'),
];

String _toneOf(int s) => s >= VERDICT_GOOD ? 'good' : (s >= VERDICT_MID ? 'mid' : 'bad');

Map<String, dynamic> _giaiDoan(BirthInput input) {
  final chart = computeTuVi(input).chart;
  final age = chart.view.age;
  final rows = stableSort<Palace>(chart.palaces, (a, b) => a.daiHan.from - b.daiHan.from)
      .where((p) => p.daiHan.from <= 90)
      .map((p) => (p: p, score: palaceScore(chart, p.index)))
      .toList();

  final phases = <Map<String, dynamic>>[];
  for (final ph in _PHASES) {
    final pr = rows.where((r) => r.p.daiHan.from <= ph.range[1] && r.p.daiHan.to >= ph.range[0]).toList();
    if (pr.isEmpty) continue;
    final avg = jsRound(pr.fold<int>(0, (a, r) => a + r.score) / pr.length);
    final best = stableSort(pr, (a, b) => b.score - a.score)[0];
    final worst = stableSort(pr, (a, b) => a.score - b.score)[0];
    final stars = pr.expand((r) => mainOf(chart, r.p).map((s) => s.name));
    final kw = stars.expand((s) => _keywords(s).take(1)).toSet().take(4).toList();
    final toneText = avg >= VERDICT_GOOD
        ? 'Đây là quãng đời thuận lợi, nên mạnh dạn nắm cơ hội.'
        : avg >= VERDICT_MID
            ? 'Thuận nghịch đan xen; kết quả phụ thuộc nhiều vào sự chuẩn bị và lựa chọn.'
            : 'Quãng đời nhiều thử thách; tập trung xây nền tảng, giữ sức khỏe và các mối quan hệ tin cậy.';
    final bp = best.p;
    final wp = worst.p;
    final kwText = kw.join(', ').toLowerCase();
    phases.add({
      'key': ph.key,
      'title': ph.title,
      'from': ph.range[0],
      'to': ph.range[1],
      'desc': ph.desc,
      'isNow': age >= ph.range[0] && age <= ph.range[1],
      ..._sc(avg),
      'summary':
          'Các đại hạn trong giai đoạn này đi qua cung ${pr.map((r) => r.p.name).join(', ')} — năng lượng chủ đạo: ${kwText.isNotEmpty ? kwText : 'linh hoạt theo hoàn cảnh'}. $toneText',
      'best': {
        'from': bp.daiHan.from,
        'to': bp.daiHan.to,
        'name': bp.name,
        'starLine': starLine(bp),
        'ask': palaceAsk(bp.name),
        'locPalace': decadeHoa(chart, bp)['Hóa Lộc']!.palace.name,
      },
      'worst': wp.index != bp.index
          ? {'from': wp.daiHan.from, 'to': wp.daiHan.to, 'name': wp.name, 'kyPalace': decadeHoa(chart, wp)['Hóa Kỵ']!.palace.name}
          : null,
    });
  }

  return {
    'cucSo': chart.cuc.so,
    'cucTen': chart.cuc.ten,
    'isThuan': chart.isThuan,
    'age': age,
    'viewYear': chart.view.year,
    'rows': rows
        .map((x) => {
              'index': x.p.index,
              'from': x.p.daiHan.from,
              'to': x.p.daiHan.to,
              'name': x.p.name,
              'shortName': x.p.name.split(' ')[0],
              'starLine': starLine(x.p),
              'isCurrent': x.p.isCurrentDaiHan,
              'inAge': age >= x.p.daiHan.from && age <= x.p.daiHan.to,
              'score': x.score,
              'verdict': verdictOf(x.score),
              'tone': _toneOf(x.score),
            })
        .toList(),
    'phases': phases,
    'disclaimer': DISCLAIMER,
    'chartLines': chartContextLines(chart),
  };
}

String _giaiDoanContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  return [
    ...(r['chartLines'] as List).cast<String>(),
    'Tuổi hiện tại: ${r['age']} (năm ${r['viewYear']}).',
    ...(r['phases'] as List).cast<Map<String, dynamic>>().map((ph) {
      final best = ph['best'] as Map<String, dynamic>;
      final worst = ph['worst'] as Map<String, dynamic>?;
      return '${ph['title']} (${ph['from']}–${ph['to']} tuổi): ${ph['score']}/100 (${ph['verdict']}). ${ph['summary']} Đỉnh cao ${best['from']}–${best['to']} (cung ${best['name']}).' +
          (worst != null ? ' Cần vững vàng ${worst['from']}–${worst['to']} (cung ${worst['name']}).' : '');
    }),
    'Đại hạn: ${(r['rows'] as List).cast<Map<String, dynamic>>().map((d) => '${d['from']}–${d['to']} ${d['name']} ${d['score']}').join('; ')}',
  ].join('\n');
}

/* ---------------- Đoán giờ sinh ---------------- */

/// Nhãn tính cách của 14 chính tinh — dùng để so với câu trả lời.
const Map<String, List<String>> _TAGS = {
  'Tử Vi': ['lead', 'stable', 'principle'],
  'Thiên Cơ': ['think', 'change', 'skill'],
  'Thái Dương': ['extro', 'generous', 'lead'],
  'Vũ Khúc': ['money', 'decisive', 'reserved'],
  'Thiên Đồng': ['easy', 'gentle', 'enjoy'],
  'Liêm Trinh': ['principle', 'intense', 'decisive'],
  'Thiên Phủ': ['stable', 'money', 'careful'],
  'Thái Âm': ['reserved', 'gentle', 'art'],
  'Tham Lang': ['extro', 'enjoy', 'change'],
  'Cự Môn': ['talk', 'intense', 'think'],
  'Thiên Tướng': ['help', 'careful', 'principle'],
  'Thiên Lương': ['help', 'mature', 'principle'],
  'Thất Sát': ['bold', 'decisive', 'independent'],
  'Phá Quân': ['bold', 'change', 'independent'],
};

const _QUESTIONS = <(String, List<(String, List<String>)>)>[
  ('Bạn thấy mình là người…', [('Sôi nổi, hướng ngoại', ['extro', 'enjoy']), ('Trầm tĩnh, hướng nội', ['reserved', 'careful']), ('Ôn hòa, dễ gần', ['easy', 'gentle'])]),
  ('Khi làm việc nhóm, bạn thường…', [('Đứng ra dẫn dắt, quyết định', ['lead', 'decisive']), ('Phân tích, lên kế hoạch', ['think', 'skill']), ('Hỗ trợ, kết nối mọi người', ['help', 'gentle'])]),
  ('Với thay đổi (việc làm, chỗ ở)…', [('Thích mới lạ, hay thay đổi', ['change', 'bold']), ('Ưa ổn định, ngại xáo trộn', ['stable', 'careful'])]),
  ('Chuyện tiền bạc…', [('Giỏi tính toán, biết giữ tiền', ['money', 'careful']), ('Rộng rãi, chi tiêu thoáng', ['generous', 'enjoy'])]),
  ('Cách bạn nói chuyện…', [('Thẳng thắn, thích tranh luận', ['talk', 'intense']), ('Mềm mỏng, khéo léo', ['gentle', 'help'])]),
  ('Lúc rảnh rỗi bạn thích…', [('Gặp gỡ bạn bè, nhiều thú vui', ['extro', 'enjoy']), ('Yên tĩnh, đọc sách, nghệ thuật', ['reserved', 'art', 'think'])]),
  ('Khi gặp khó khăn…', [('Tự xoay xở, ít nhờ ai', ['independent', 'bold']), ('Tìm người tin cậy để bàn bạc', ['help', 'mature'])]),
  ('Nguyên tắc sống…', [('Coi trọng kỷ luật, lẽ phải', ['principle', 'mature']), ('Linh hoạt, tùy cơ ứng biến', ['change', 'skill'])]),
];

const _WINDOWS = <(String, List<int>?)>[
  ('Không rõ', null),
  ('Đêm (23h–5h)', [0, 1, 2]),
  ('Sáng (5h–11h)', [3, 4, 5]),
  ('Trưa chiều (11h–17h)', [6, 7, 8]),
  ('Tối (17h–23h)', [9, 10, 11]),
];

const _MIN_ANSWERS = 4;

({List<String> stars, bool borrowed}) _mainStarsAt(Chart chart, int idx) {
  final p = chart.palaces[idx];
  return p.chinhTinh.isNotEmpty
      ? (stars: p.chinhTinh.map((s) => s.name).toList(), borrowed: false)
      : (stars: chart.palaces[mod12(idx + 6)].chinhTinh.map((s) => s.name).toList(), borrowed: true);
}

/// Đọc câu trả lời: ans=0,,1,… (trống = chưa trả lời).
List<int?> _parseAnswers(Q q) {
  final raw = (q.get('ans') ?? '').split(',');
  return [
    for (var i = 0; i < _QUESTIONS.length; i++)
      () {
        final v = i < raw.length ? raw[i].trim() : null;
        if (v == null || v.isEmpty) return null;
        final n = jsNumber(v);
        if (!(n.isFinite && n == n.truncateToDouble()) || n < 0 || n >= _QUESTIONS[i].$2.length) {
          throw ToolInputError('Câu trả lời không hợp lệ.');
        }
        return n.toInt();
      }(),
  ];
}

Map<String, dynamic> _doanGioSinh(ToolReq req) {
  final input = needInput(req);
  final answers = _parseAnswers(req.q);
  final winRaw = req.q.get('win');
  final winN = winRaw == null || winRaw == '' ? 0.0 : jsNumber(winRaw);
  if (!(winN.isFinite && winN == winN.truncateToDouble()) || winN < 0 || winN >= _WINDOWS.length) {
    throw ToolInputError('Khoảng giờ không hợp lệ.');
  }
  final win = winN.toInt();
  final answered = answers.where((a) => a != null).length;
  final chosen = [
    for (var i = 0; i < answers.length; i++)
      if (answers[i] != null) _QUESTIONS[i].$2[answers[i]!].$2,
  ];
  final allowedSet = _WINDOWS[win].$2;

  final hours = <Map<String, dynamic>>[];
  for (var h = 0; h < CHI.length; h++) {
    final bi = input.copy()
      ..hour = null
      ..minute = null
      ..hourChi = h;
    final c = safeBuild(bi);
    final m = _mainStarsAt(c, c.menhIndex);
    final t = c.thanIndex != c.menhIndex ? _mainStarsAt(c, c.thanIndex) : (stars: <String>[], borrowed: false);
    double score = 0;
    var max = 0;
    for (final tags in chosen) {
      double best = 0;
      for (final s in m.stars) {
        best = math.max(best, tags.where((x) => _TAGS[s]?.contains(x) ?? false).length * (m.borrowed ? 0.7 : 1.0));
      }
      double bt = 0;
      for (final s in t.stars) {
        bt = math.max(bt, tags.where((x) => _TAGS[s]?.contains(x) ?? false).length * 0.4);
      }
      score += math.min(best + bt, tags.length.toDouble());
      max += tags.length;
    }
    hours.add({
      'h': h,
      'chi': CHI[h],
      'range': GIO_RANGES[h],
      'menhChi': CHI[c.menhIndex],
      'thanCu': c.thanCu,
      'stars': m.stars,
      'borrowed': m.borrowed,
      'keywords': m.stars.map((s) => mainStarInfo(s) != null ? _keywords(s).take(3).join(', ') : '').join(' · '),
      'pct': max != 0 ? jsRound((score / max) * 100) : 0,
      'allowed': allowedSet == null || allowedSet.contains(h),
    });
  }

  int b2i(Object? b) => b == true ? 1 : 0;
  final ranked = stableSort(hours, (a, b) {
    final x = b2i(b['allowed']) - b2i(a['allowed']);
    if (x != 0) return x;
    final y = (b['pct'] as int) - (a['pct'] as int);
    if (y != 0) return y;
    return (a['h'] as int) - (b['h'] as int);
  });
  return {
    'questions': _QUESTIONS.map((x) => {'q': x.$1, 'opts': x.$2.map((o) => o.$1).toList()}).toList(),
    'windows': _WINDOWS.map((w) => w.$1).toList(),
    'answers': answers,
    'win': win,
    'answered': answered,
    'minAnswers': _MIN_ANSWERS,
    'hours': hours,
    'top': answered >= _MIN_ANSWERS ? ranked.where((r) => r['allowed'] == true).take(3).toList() : [],
    'disclaimer': DISCLAIMER,
  };
}

String _doanGioSinhContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final questions = (r['questions'] as List).cast<Map<String, dynamic>>();
  final answers = (r['answers'] as List).cast<int?>();
  final answered = r['answered'] as int, minAnswers = r['minAnswers'] as int;
  final lines = [
    'Đoán giờ sinh theo tính cách (so chính tinh cung Mệnh của 12 canh giờ).',
    'Khoảng giờ nhớ được: ${(r['windows'] as List)[r['win'] as int]}. Đã trả lời $answered/${questions.length} câu.',
    for (var i = 0; i < questions.length; i++)
      if (answers[i] != null) '- ${questions[i]['q']} ${(questions[i]['opts'] as List)[answers[i]!]}',
    '12 canh giờ: ${(r['hours'] as List).cast<Map<String, dynamic>>().map((h) {
      final st = (h['stars'] as List).join(', ');
      return '${h['chi']}: Mệnh ${h['menhChi']} ${st.isNotEmpty ? st : 'vô chính diệu'}${answered >= minAnswers ? ' (khớp ${h['pct']}%)' : ''}';
    }).join('; ')}',
  ];
  final top = (r['top'] as List).cast<Map<String, dynamic>>();
  if (top.isNotEmpty) lines.add('Giờ khả dĩ nhất: ${top.map((t) => '${t['chi']} (${t['range']}) ${t['pct']}%').join(', ')}');
  return lines.join('\n');
}

/* ---------------- Đăng ký ---------------- */

ToolHandler _chuDeHandler(String topic) => ToolHandler(
      (req) => chuDe(topic, needInput(req)),
      context: (r, _) => chuDeContext(r as Map<String, dynamic>),
    );

final Map<String, ToolHandler> handlers = {
  'la-so-tu-vi': ToolHandler((req) => _laSo(needInput(req)), context: _laSoContext),
  'tu-vi-tron-doi': ToolHandler((req) => _tronDoi(needInput(req)), context: _tronDoiContext),
  'giai-doan-cuoc-doi': ToolHandler((req) => _giaiDoan(needInput(req)), context: _giaiDoanContext),
  'doan-gio-sinh': ToolHandler(_doanGioSinh, context: _doanGioSinhContext),
  for (final t in CHU_DE_TOPICS) t: _chuDeHandler(t),
};
