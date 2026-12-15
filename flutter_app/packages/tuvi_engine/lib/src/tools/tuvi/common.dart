// Port của backend/src/tools/tuvi/common.ts — phần dùng chung cho các công cụ dựng trên lá số Tử Vi.
import '../../data/interpret.dart';
import '../../engine/analysis.dart';
import '../../engine/birth.dart';
import '../../engine/chart.dart';
import '../../engine/constants.dart';
import '../../js.dart';
import '../types.dart';

export '../../engine/analysis.dart' show palaceScore, verdictOf;
export '../../engine/chart.dart' show brightnessLabel, tamPhuongTuChinh;

class TuViData {
  final Chart chart;
  final Reading reading;
  TuViData(this.chart, this.reading);
}

/// Lập lá số; lỗi dữ liệu nhập (ngày không tồn tại, thiếu giờ…) chuyển thành lỗi 400.
Chart safeBuild(BirthInput input) {
  try {
    return buildChart(input);
  } on JsError catch (e) {
    throw ToolInputError(e.message);
  }
}

TuViData computeTuVi(BirthInput input) {
  final chart = safeBuild(input);
  return TuViData(chart, analyze(chart));
}

Palace palaceByName(Chart chart, String name) => chart.palaces.firstWhere((p) => p.name == name);
bool hasStar(Palace p, String name) => [...p.chinhTinh, ...p.catTinh, ...p.hungTinh].any((s) => s.name == name);

/// Chính tinh của cung, vô chính diệu thì mượn cung xung chiếu.
List<Star> mainOf(Chart chart, Palace p) => p.chinhTinh.isNotEmpty ? p.chinhTinh : chart.palaces[mod12(p.index + 6)].chinhTinh;

class DecadeHoa {
  final String star;
  final Palace palace;
  DecadeHoa(this.star, this.palace);
}

/// Tứ hóa của đại hạn đi qua cung p (theo can cung). Khóa 'Hóa Lộc'…
Map<String, DecadeHoa> decadeHoa(Chart chart, Palace p) {
  final res = <String, DecadeHoa>{};
  final row = TU_HOA[p.canIndex];
  for (var k = 0; k < row.length; k++) {
    res[HOA_NAMES[k]] = DecadeHoa(row[k], chart.palaces[chart.starIndex[row[k]]!]);
  }
  return res;
}

/// Cung tiểu hạn của một năm âm lịch.
Palace tieuHanPalaceOf(Chart chart, int year) => chart.palaces.firstWhere((p) => p.tieuHanChi == CHI[chiOfYear(year)]);

class YearMark {
  final int year;
  final String canChi;
  final int age;
  final List<String> reasons;
  YearMark(this.year, this.canChi, this.age, this.reasons);
  Map<String, dynamic> toJson() => {'year': year, 'canChi': canChi, 'age': age, 'reasons': reasons};
}

/// Những năm có tín hiệu tình duyên.
List<YearMark> loveYears(Chart chart, [int fromAge = 16, int toAge = 45]) {
  final out = <YearMark>[];
  for (var age = fromAge; age <= toAge; age++) {
    final year = chart.lunar.year + age - 1;
    final th = tieuHanPalaceOf(chart, year);
    final tt = chart.palaces[chiOfYear(year)];
    final reasons = <String>[];
    for (final (p, label) in [(th, 'tiểu hạn'), (tt, 'Lưu Thái Tuế')]) {
      for (final s in const ['Hồng Loan', 'Thiên Hỷ', 'Đào Hoa']) {
        if (hasStar(p, s)) reasons.add('$label gặp $s');
      }
      if (p.name == 'Phu Thê') reasons.add('$label vào cung Phu Thê');
    }
    if (reasons.isNotEmpty) out.add(YearMark(year, canChiOfYear(year), age, reasons.toSet().toList()));
  }
  return out;
}

class DecadeScore {
  final Palace decade;
  final Palace target;
  final int score;
  final String verdict;
  DecadeScore(this.decade, this.target, this.score, this.verdict);
}

/// Các đại hạn (theo thứ tự tuổi) kèm điểm của cung chức palaceName khi đại hạn đi qua.
List<DecadeScore> decadesFor(Chart chart, String palaceName) {
  final offset = mod12(chart.menhIndex - palaceByName(chart, palaceName).index);
  return stableSort<Palace>(chart.palaces, (a, b) => a.daiHan.from - b.daiHan.from).map((dp) {
    final target = chart.palaces[mod12(dp.index - offset)];
    final sc = jsRound((palaceScore(chart, target.index) * 2 + palaceScore(chart, dp.index)) / 3);
    return DecadeScore(dp, target, sc, verdictOf(sc));
  }).toList();
}

String starLine(Palace p) =>
    p.chinhTinh.isNotEmpty ? p.chinhTinh.map((s) => s.name + (s.hoa != null ? ' (${s.hoa})' : '')).join(', ') : 'Vô chính diệu';

PalaceReading readByName(Chart chart, String name) => readPalace(chart, palaceByName(chart, name));

String topicText(String name, String palace) {
  final info = mainStarInfo(name);
  if (info == null) return '';
  final key = const {'Quan Lộc': 'career', 'Tài Bạch': 'wealth', 'Phu Thê': 'love', 'Tật Ách': 'health'}[palace] ?? 'nature';
  return info[key] as String;
}

String auxMeaning(String name) => auxStarInfo(name)?['meaning'] as String? ?? '';
String palaceAsk(String name) => palaceInfo(name)?['asks'] as String? ?? '';
String natureOf(String name) => mainStarInfo(name)?['nature'] as String? ?? '';

/* ---------- Dữ liệu hiển thị (JSON) ---------- */

/// Khối luận giải một cung (PalaceBlock ở client).
Map<String, dynamic> palaceBlock(PalaceReading r, [String? title]) {
  final p = r.palace;
  return {
    'title': title ?? 'Cung ${p.name}',
    'score': r.score,
    'verdict': r.verdict,
    'sub': '${p.can} ${p.chi}${p.isThan ? ' · Thân cư' : ''} · ${starLine(p)} · đại hạn ${p.daiHan.from}–${p.daiHan.to} tuổi',
    'intro': r.intro,
    'hoa': r.hoa,
    'tuanTriet': r.tuanTriet,
    'notableStars': r.notableStars,
    'tamPhuong': r.tamPhuong,
  };
}

/// Các dòng bảng đại hạn (DecadeTable ở client).
List<Map<String, dynamic>> decadeRows(Chart chart, String palaceName) => decadesFor(chart, palaceName)
    .map((d) => <String, dynamic>{
          'index': d.decade.index,
          'from': d.decade.daiHan.from,
          'to': d.decade.daiHan.to,
          'isCurrent': d.decade.isCurrentDaiHan,
          'label': '$palaceName tại ${d.target.chi}',
          'stars': starLine(d.target),
          'score': d.score,
          'verdict': d.verdict,
        })
    .toList();

/// Sao kèm lời giải theo chủ đề: [{name, text}].
List<Map<String, dynamic>> starTexts(List<Star> stars, String palace) =>
    stars.map((s) => <String, dynamic>{'name': s.name, 'text': topicText(s.name, palace)}).toList();

/// Bảng "sao X ở cung Y" kèm ý nghĩa: {title, rows}.
Map<String, dynamic> starsWhere(Chart chart, List<String> names, String title) => {
      'title': title,
      'rows': [
        for (final n in names)
          if (chart.starIndex[n] != null)
            () {
              final p = chart.palaces[chart.starIndex[n]!];
              return <String, dynamic>{'name': n, 'palace': p.name, 'chi': p.chi, 'meaning': auxMeaning(n)};
            }(),
      ],
    };

/// Tóm tắt lá số cho ngữ cảnh AI.
List<String> chartContextLines(Chart chart) => [
      'Lá số: ${chart.name}, ${chart.amDuong}, năm ${chart.canChi.year}, bản mệnh ${chart.banMenh.name}, ${chart.cuc.ten}, Mệnh tại ${CHI[chart.menhIndex]}, Thân cư ${chart.thanCu}.',
      'Chính tinh 12 cung: ${chart.palaces.map((p) {
        final s = p.chinhTinh.map((s) => s.name + (s.hoa != null ? ' ${s.hoa}' : '')).join(', ');
        return '${p.name}(${p.chi}): ${s.isNotEmpty ? s : 'vô chính diệu'}';
      }).join('; ')}.',
    ];
