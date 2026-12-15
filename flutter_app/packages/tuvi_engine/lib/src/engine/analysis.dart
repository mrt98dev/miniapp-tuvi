// Port của backend/src/engine/analysis.ts — luận giải lá số: chấm điểm cung, nhận diện cách cục, vận hạn.
// ignore_for_file: constant_identifier_names
import '../data/interpret.dart';
import '../js.dart';
import 'chart.dart';
import 'constants.dart';

export 'constants.dart' show CUNG_CHUC, CHI, HOA_NAMES;

class Pattern {
  final String name;

  /// 'good' | 'bad' | 'mixed'
  final String tone;
  final String detail;
  const Pattern(this.name, this.tone, this.detail);
  Map<String, dynamic> toJson() => {'name': name, 'tone': tone, 'detail': detail};
}

class NotableStar {
  final String name;

  /// 'cat' | 'hung' | 'trung'
  final String kind;
  final String meaning;
  const NotableStar(this.name, this.kind, this.meaning);
  Map<String, dynamic> toJson() => {'name': name, 'kind': kind, 'meaning': meaning};
}

class PalaceReading {
  final Palace palace;

  /// 0–100
  final int score;
  final String verdict;
  final String intro;
  final List<String> mainStars;
  final bool borrowed;
  final List<NotableStar> notableStars;
  final List<String> hoa;
  final String? tuanTriet;
  final String tamPhuong;

  PalaceReading({
    required this.palace,
    required this.score,
    required this.verdict,
    required this.intro,
    required this.mainStars,
    required this.borrowed,
    required this.notableStars,
    required this.hoa,
    required this.tuanTriet,
    required this.tamPhuong,
  });

  Map<String, dynamic> toJson() => {
        'palace': palace,
        'score': score,
        'verdict': verdict,
        'intro': intro,
        'mainStars': mainStars,
        'borrowed': borrowed,
        'notableStars': notableStars,
        'hoa': hoa,
        'tuanTriet': tuanTriet,
        'tamPhuong': tamPhuong,
      };
}

class DaiHanReading {
  final Palace palace;
  final int score;
  final String verdict;
  final bool isCurrent;
  const DaiHanReading(this.palace, this.score, this.verdict, this.isCurrent);
  Map<String, dynamic> toJson() => {'palace': palace, 'score': score, 'verdict': verdict, 'isCurrent': isCurrent};
}

class MonthReading {
  final int month;
  final String palace;
  final int score;
  final String verdict;
  const MonthReading(this.month, this.palace, this.score, this.verdict);
  Map<String, dynamic> toJson() => {'month': month, 'palace': palace, 'score': score, 'verdict': verdict};
}

class Reading {
  final List<String> overview;
  final List<Pattern> patterns;
  final List<PalaceReading> palaces;
  final List<DaiHanReading> daiHan;
  final List<String>? currentDaiHan;
  final List<String> yearly;
  final List<MonthReading> monthly;
  final String disclaimer;

  Reading({
    required this.overview,
    required this.patterns,
    required this.palaces,
    required this.daiHan,
    required this.currentDaiHan,
    required this.yearly,
    required this.monthly,
    required this.disclaimer,
  });

  Map<String, dynamic> toJson() => {
        'overview': overview,
        'patterns': patterns,
        'palaces': palaces,
        'daiHan': daiHan,
        'currentDaiHan': currentDaiHan,
        'yearly': yearly,
        'monthly': monthly,
        'disclaimer': disclaimer,
      };
}

// Ngưỡng hiệu chỉnh theo phân vị điểm trên 36.000 cung ngẫu nhiên (p10=43, p50=60, p90=79).
const int VERDICT_GOOD = 66;
const int VERDICT_MID = 51;

String verdictOf(num s) =>
    s >= 77 ? 'Rất tốt' : (s >= VERDICT_GOOD ? 'Tốt' : (s >= VERDICT_MID ? 'Trung bình' : (s >= 43 ? 'Kém' : 'Cần thận trọng')));

List<Star> _allStars(Palace p) => [...p.chinhTinh, ...p.catTinh, ...p.hungTinh];
bool _has(Palace p, String name) => _allStars(p).any((s) => s.name == name);

const Map<String, double> _BRIGHT_PTS = {'M': 2.2, 'V': 1.8, 'Đ': 1.1, 'B': 0.2, 'H': -1.6};
const _CAT_MINOR = [
  'Thiên Mã', 'Ân Quang', 'Thiên Quý', 'Tam Thai', 'Bát Tọa', 'Thiên Quan', 'Thiên Phúc', 'Long Trì', 'Phượng Các',
  'Thiên Đức', 'Nguyệt Đức', 'Giải Thần',
];
const _HUNG_MINOR = ['Thiên Hình', 'Kiếp Sát', 'Thiên Không', 'Đại Hao', 'Tiểu Hao', 'Tang Môn', 'Bạch Hổ'];

/// Điểm thô của riêng một cung.
double _rawPalaceScore(Palace p) {
  double s = 0;
  for (final st in p.chinhTinh) {
    s += _BRIGHT_PTS[st.brightness ?? 'B']!;
  }
  for (final st in p.catTinh) {
    if (LUC_CAT.contains(st.name)) {
      s += 1;
    } else if (st.name == 'Hóa Lộc' || st.name == 'Hóa Quyền' || st.name == 'Hóa Khoa') {
      s += 1.4;
    } else if (_CAT_MINOR.contains(st.name)) {
      s += 0.35;
    }
  }
  for (final st in p.hungTinh) {
    if (LUC_SAT.contains(st.name)) {
      s -= st.brightness == 'Đ' ? 0.5 : 1.3;
    } else if (st.name == 'Hóa Kỵ') {
      s -= 1.6;
    } else if (_HUNG_MINOR.contains(st.name)) {
      s -= 0.35;
    }
  }
  // Tuần/Triệt: làm giảm cả cái tốt lẫn cái xấu; chính tinh hãm gặp Tuần Triệt lại bớt xấu.
  if (p.tuan || p.triet) s *= s > 0 ? 0.65 : 0.55;
  return s;
}

/// Điểm 0–100 của một cung, xét tam phương tứ chính.
int palaceScore(Chart chart, int idx) {
  final t = tamPhuongTuChinh(idx);
  final ban = t[0], xung = t[1], h1 = t[2], h2 = t[3];
  final P = chart.palaces;
  var s = _rawPalaceScore(P[ban]) + 0.55 * _rawPalaceScore(P[xung]) + 0.35 * (_rawPalaceScore(P[h1]) + _rawPalaceScore(P[h2]));
  if (P[ban].chinhTinh.isEmpty) s -= 0.8; // vô chính diệu
  final r = jsRound(50 + s * 4.2);
  return r < 5 ? 5 : (r > 95 ? 95 : r);
}

String _starListText(List<Star> stars) =>
    stars.map((s) => '${s.name}${s.brightness != null && s.brightness!.isNotEmpty ? ' (${brightnessLabel(s.brightness)})' : ''}').join(', ');

String _topicText(String palaceName, String starName) {
  final info = mainStarInfo(starName);
  if (info == null) return '';
  switch (palaceName) {
    case 'Quan Lộc':
      return '${info['career']}';
    case 'Tài Bạch':
      return '${info['wealth']}';
    case 'Phu Thê':
      return '${info['love']}';
    case 'Tật Ách':
      return '${info['health']}';
    default:
      return '${info['nature']}';
  }
}

const Set<String> _IMPORTANT_AUX = {
  'Thiên Mã', 'Thiên Hình', 'Thiên Riêu', 'Hồng Loan', 'Thiên Hỷ', 'Đào Hoa', 'Hoa Cái', 'Thiên Khốc', 'Thiên Hư',
  'Cô Thần', 'Quả Tú', 'Kiếp Sát', 'Thiên Không', 'Ân Quang', 'Thiên Quý', 'Tam Thai', 'Bát Tọa', 'Long Trì',
  'Phượng Các', 'Thiên Quan', 'Thiên Phúc', 'Đại Hao', 'Tiểu Hao', 'Tang Môn', 'Bạch Hổ', 'Thái Tuế', 'Thiên Đức',
  'Nguyệt Đức', 'Giải Thần', 'Quốc Ấn', 'Thiên Y', 'Lưu Hà', 'Phá Toái',
};

PalaceReading readPalace(Chart chart, Palace p) {
  final P = chart.palaces;
  var main = p.chinhTinh;
  var borrowed = false;
  if (main.isEmpty) {
    main = P[mod12(p.index + 6)].chinhTinh;
    borrowed = true;
  }
  final score = palaceScore(chart, p.index);
  final parts = <String>[];
  final pi = palaceInfo(p.name);
  if (pi != null) parts.add('${pi['meaning']}');
  if (borrowed) {
    final lst = _starListText(main);
    parts.add(
      'Cung ${p.name} vô chính diệu (không có chính tinh), mượn sao cung xung chiếu ${P[mod12(p.index + 6)].name}: ${lst.isNotEmpty ? lst : 'cũng trống'}. Vô chính diệu thường linh hoạt, chịu ảnh hưởng mạnh của phụ tinh và hoàn cảnh.',
    );
  } else {
    parts.add('Chính tinh: ${_starListText(main)}.');
  }
  for (final s in main) {
    final info = mainStarInfo(s.name);
    if (info == null) continue;
    if (p.name == 'Mệnh') {
      final bright = s.brightness != null && s.brightness!.isNotEmpty && s.brightness != 'H';
      parts.add('${s.name} — ${info['nature']} ${bright ? info['bright'] : info['dark']}');
    } else {
      parts.add('${s.name}: ${_topicText(p.name, s.name)}');
    }
  }

  final notable = [
    for (final s in [...p.catTinh, ...p.hungTinh])
      if (s.kind != 'hoa' &&
          auxStarInfo(s.name) != null &&
          (LUC_CAT.contains(s.name) || LUC_SAT.contains(s.name) || _IMPORTANT_AUX.contains(s.name)))
        NotableStar(s.name, auxStarInfo(s.name)!['kind'] as String, auxStarInfo(s.name)!['meaning'] as String),
  ];

  final hoa = <String>[];
  for (final h in HOA_NAMES) {
    final t = chart.tuHoa[h]!;
    if (t.index == p.index) hoa.add('$h (${t.star}): ${sihuaInPalace(h, p.name) ?? ''}');
  }

  String? tuanTriet;
  if (p.tuan && p.triet) {
    tuanTriet = 'Cung gặp cả Tuần lẫn Triệt: mọi tác động (tốt lẫn xấu) đều bị kìm hãm mạnh, thường thành tựu muộn, cần kiên nhẫn.';
  } else if (p.triet) {
    tuanTriet = 'Cung gặp Triệt (Triệt Lộ Không Vong): giai đoạn đầu đời hay gặp trắc trở ở lĩnh vực này, càng về sau (sau ~30 tuổi) càng nhẹ.';
  } else if (p.tuan) {
    tuanTriet = 'Cung gặp Tuần (Tuần Trung Không Vong): ảnh hưởng âm thầm, kéo dài, khiến việc của cung này chậm mà chắc; sao xấu bị giảm bớt.';
  }

  final t = tamPhuongTuChinh(p.index);
  final xung = t[1], h1 = t[2], h2 = t[3];
  String names(Palace q) {
    final s = q.chinhTinh.map((x) => x.name).join(', ');
    return s.isNotEmpty ? s : 'trống';
  }

  final tamPhuong =
      'Tam phương tứ chính: xung chiếu ${P[xung].name} (${names(P[xung])}), tam hợp ${P[h1].name} (${names(P[h1])}) và ${P[h2].name} (${names(P[h2])}).';

  return PalaceReading(
    palace: p,
    score: score,
    verdict: verdictOf(score),
    intro: parts.join(' '),
    mainStars: main.map((s) => s.name).toList(),
    borrowed: borrowed,
    notableStars: notable,
    hoa: hoa,
    tuanTriet: tuanTriet,
    tamPhuong: tamPhuong,
  );
}

/// Nhận diện các cách cục phổ biến quanh cung Mệnh.
List<Pattern> detectPatterns(Chart chart) {
  final P = chart.palaces;
  final m = chart.menhIndex;
  final menh = P[m];
  final tp = tamPhuongTuChinh(m).map((i) => P[i]).toList();
  bool inTP(String name) => tp.any((p) => _has(p, name));
  final neighbors = [P[mod12(m - 1)], P[mod12(m + 1)]];
  bool giap(String a, String b) =>
      (_has(neighbors[0], a) && _has(neighbors[1], b)) || (_has(neighbors[0], b) && _has(neighbors[1], a));
  final main = menh.chinhTinh.map((s) => s.name).toList();
  int at(String name) => chart.starIndex[name]!;
  bool bright(String name) {
    Star? s;
    for (final x in P[at(name)].chinhTinh) {
      if (x.name == name) {
        s = x;
        break;
      }
    }
    final b = s?.brightness;
    return b != null && b.isNotEmpty && const ['M', 'V', 'Đ'].contains(b);
  }

  final out = <Pattern>[];
  void add(bool cond, String name, String tone, String detail) {
    if (cond) out.add(Pattern(name, tone, detail));
  }

  add(main.isNotEmpty && main.every((n) => const ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].contains(n)), 'Tử Phủ Vũ Tướng', 'good',
      'Mệnh thuộc bộ Tử Phủ Vũ Tướng: thiên về ổn định, tổ chức, quản lý; hợp môi trường có trật tự, chức danh rõ ràng.');
  add(main.any((n) => const ['Thất Sát', 'Phá Quân', 'Tham Lang'].contains(n)), 'Sát Phá Tham', 'mixed',
      'Mệnh thuộc bộ Sát Phá Tham: năng động, dám thay đổi, đời nhiều biến chuyển lớn; thành công nhờ dấn thân, cần kiểm soát tính nóng vội.');
  add(main.isNotEmpty && main.every((n) => const ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].contains(n)), 'Cơ Nguyệt Đồng Lương', 'good',
      'Mệnh thuộc bộ Cơ Nguyệt Đồng Lương: ôn hòa, chu đáo, giỏi tính toán, hợp công việc chuyên môn, hành chính, giáo dục, nghiên cứu.');
  add(main.contains('Cự Môn') && main.contains('Thái Dương'), 'Cự Nhật đồng cung', bright('Thái Dương') ? 'good' : 'mixed',
      'Cự Môn gặp Thái Dương ở Mệnh: giỏi ăn nói, lập luận; hợp nghề dùng lời nói (luật, giảng dạy, truyền thông). Thái Dương sáng thì danh tiếng tốt.');
  add(main.contains('Tử Vi') && main.contains('Thiên Phủ'), 'Tử Phủ đồng cung', 'good',
      'Tử Vi – Thiên Phủ đồng cung tại Dần/Thân: hai sao đế – khố hội tụ, chủ người có tầm nhìn, giữ được của, dễ được trọng dụng.');
  add(main.contains('Thất Sát') && const [0, 2, 6, 8].contains(m), 'Thất Sát triều đẩu', 'good',
      'Thất Sát miếu địa tại Mệnh: ý chí mạnh, dám nghĩ dám làm, có khí chất lãnh đạo, dễ lập nghiệp lớn khi gặp thời.');
  add(inTP('Thái Dương') && inTP('Thái Âm') && bright('Thái Dương') && bright('Thái Âm'), 'Nhật Nguyệt tịnh minh', 'good',
      'Thái Dương và Thái Âm đều sáng sủa chiếu về Mệnh: trí tuệ minh mẫn, được người trên kẻ dưới giúp đỡ, công danh hanh thông.');
  add((main.contains('Thái Dương') && !bright('Thái Dương')) || (main.contains('Thái Âm') && !bright('Thái Âm')), 'Nhật/Nguyệt hãm địa', 'bad',
      'Thái Dương hoặc Thái Âm hãm tại Mệnh: dễ vất vả, ít được nâng đỡ; nên tự lực, kiên trì và chú ý sức khỏe mắt, tuần hoàn.');
  add(main.contains('Thái Dương') && main.contains('Thái Âm'), 'Nhật Nguyệt đồng lâm', 'mixed',
      'Thái Dương – Thái Âm đồng cung Sửu/Mùi: tính cách hai mặt cương nhu, đa tài nhưng hay do dự; cần chọn hướng đi rõ ràng.');
  add(giap('Tả Phù', 'Hữu Bật'), 'Tả Hữu giáp Mệnh', 'good', 'Tả Phù, Hữu Bật kẹp hai bên Mệnh: luôn có người phò trợ, được bạn bè, đồng nghiệp giúp đỡ đúng lúc.');
  add(giap('Văn Xương', 'Văn Khúc'), 'Xương Khúc giáp Mệnh', 'good', 'Văn Xương, Văn Khúc kẹp Mệnh: thông minh, học hành thuận lợi, có năng khiếu văn chương nghệ thuật.');
  add(giap('Thiên Khôi', 'Thiên Việt'), 'Khôi Việt giáp Mệnh', 'good', 'Thiên Khôi, Thiên Việt kẹp Mệnh: hay gặp quý nhân, có cơ hội được tiến cử.');
  add(giap('Kình Dương', 'Đà La'), 'Kình Đà giáp Mệnh', 'bad', 'Kình Dương, Đà La kẹp Mệnh: dễ bị áp lực, cạnh tranh, thị phi bủa vây; nên giữ chữ tín và mềm mỏng.');
  add(giap('Địa Không', 'Địa Kiếp'), 'Không Kiếp giáp Mệnh', 'bad', 'Địa Không, Địa Kiếp kẹp Mệnh: tài lộc dễ hao hụt bất ngờ; tránh đầu cơ mạo hiểm.');
  add(giap('Hỏa Tinh', 'Linh Tinh'), 'Hỏa Linh giáp Mệnh', 'bad', 'Hỏa Tinh, Linh Tinh kẹp Mệnh: tính nóng nảy, dễ gặp việc gấp gáp; nên rèn sự bình tĩnh.');
  add(inTP('Văn Xương') && inTP('Văn Khúc') && !giap('Văn Xương', 'Văn Khúc'), 'Xương Khúc hội Mệnh', 'good', 'Văn Xương – Văn Khúc hội chiếu Mệnh: học vấn tốt, khéo ăn nói, có duyên với thi cử, chữ nghĩa.');
  add(inTP('Tả Phù') && inTP('Hữu Bật') && !giap('Tả Phù', 'Hữu Bật'), 'Tả Hữu hội Mệnh', 'good', 'Tả Phù – Hữu Bật hội chiếu Mệnh: có tài tổ chức, được nhiều người ủng hộ.');
  add(inTP('Thiên Khôi') && inTP('Thiên Việt') && !giap('Thiên Khôi', 'Thiên Việt'), 'Khôi Việt hội Mệnh (Thiên Ất quý nhân)', 'good', 'Thiên Khôi – Thiên Việt hội Mệnh: gặp nhiều quý nhân, có cơ hội thăng tiến.');
  add(inTP('Hóa Lộc') && inTP('Hóa Quyền') && inTP('Hóa Khoa'), 'Khoa Quyền Lộc hội Mệnh (Tam hóa)', 'good', 'Ba sao Hóa Lộc, Hóa Quyền, Hóa Khoa đều chiếu Mệnh: tài, quyền, danh cùng hội; một trong những cách đẹp nhất.');
  add(inTP('Lộc Tồn') && inTP('Hóa Lộc'), 'Song Lộc', 'good', 'Lộc Tồn và Hóa Lộc cùng chiếu Mệnh: nguồn tài lộc dồi dào, có khả năng tích lũy.');
  add((inTP('Lộc Tồn') || inTP('Hóa Lộc')) && inTP('Thiên Mã'), 'Lộc Mã giao trì', 'good', 'Lộc gặp Thiên Mã trong tam phương Mệnh: tiền tài đến từ di chuyển, giao thương, làm ăn xa.');
  add(_has(menh, 'Địa Không') || _has(menh, 'Địa Kiếp'), 'Không Kiếp thủ Mệnh', 'mixed', 'Địa Không/Địa Kiếp tại Mệnh: tư duy khác người, dám mạo hiểm; thăng trầm lớn về tiền bạc, hợp nghề sáng tạo, kỹ thuật.');
  add(main.contains('Tham Lang') && (_has(menh, 'Hỏa Tinh') || _has(menh, 'Linh Tinh')), 'Hỏa Tham / Linh Tham', 'good', 'Tham Lang gặp Hỏa/Linh tại Mệnh: dễ phát đạt bất ngờ (hoạnh phát), nhất là trong kinh doanh.');
  add(_has(menh, 'Hóa Kỵ'), 'Hóa Kỵ thủ Mệnh', 'bad', 'Hóa Kỵ tại Mệnh: hay suy nghĩ, dễ vướng thị phi hoặc tự làm khó mình; nên học cách buông bỏ và giao tiếp thẳng thắn.');
  add(inTP('Đào Hoa') && inTP('Hồng Loan') && inTP('Thiên Hỷ'), 'Đào Hồng Hỷ hội Mệnh', 'mixed', 'Đào Hoa, Hồng Loan, Thiên Hỷ cùng chiếu Mệnh: duyên dáng, được yêu mến, đường tình cảm phong phú.');
  add(inTP('Long Trì') && inTP('Phượng Các') && inTP('Bạch Hổ') && inTP('Hoa Cái'), 'Tứ Linh (Long Phượng Hổ Cái)', 'good', 'Long Trì, Phượng Các, Bạch Hổ, Hoa Cái hội Mệnh: có khí chất, danh giá, dễ được tôn trọng.');
  add(menh.chinhTinh.isEmpty, 'Mệnh vô chính diệu', 'mixed', 'Mệnh không có chính tinh: tính cách linh hoạt, dễ thích nghi nhưng hay thay đổi; vận mệnh phụ thuộc nhiều vào cung xung chiếu và phụ tinh.');
  add(menh.tuan || menh.triet, 'Mệnh gặp Tuần/Triệt', 'mixed', 'Cung Mệnh gặp Tuần hoặc Triệt: tuổi trẻ nhiều trắc trở, càng về sau càng vững; tự lập là chính.');
  return out;
}

Reading analyze(Chart chart) {
  final P = chart.palaces;
  final menh = P[chart.menhIndex];
  final overview = <String>[];
  overview.add(
    '${chart.name} sinh năm ${chart.canChi.year} (${chart.amDuong}), bản mệnh ${chart.banMenh.name}, an ${chart.cuc.ten}. ${CUC_INFO[chart.cuc.ten] ?? ''}',
  );
  overview.add('Quan hệ Mệnh – Cục: ${MENH_CUC_RELATION[chart.menhCucRelation]}');
  overview.add('${AM_DUONG_RELATION[chart.amDuongMenh]}');
  overview.add(
    'Mệnh an tại ${menh.chi}${menh.chinhTinh.isNotEmpty ? ' có ${_starListText(menh.chinhTinh)}' : ' (vô chính diệu)'}; Thân cư ${chart.thanCu}. ${palaceInfo('Thân')?['meaning'] ?? ''}',
  );
  overview.add('Mệnh chủ ${chart.menhChu}, Thân chủ ${chart.thanChu}.');

  // Đọc 12 cung theo thứ tự quan trọng.
  const order = ['Mệnh', 'Quan Lộc', 'Tài Bạch', 'Phu Thê', 'Thiên Di', 'Phúc Đức', 'Tật Ách', 'Điền Trạch', 'Tử Tức', 'Phụ Mẫu', 'Huynh Đệ', 'Nô Bộc'];
  final palaces = order.map((n) => readPalace(chart, P.firstWhere((p) => p.name == n))).toList();

  // Đại hạn
  final daiHan = stableSort<Palace>(P, (a, b) => a.daiHan.from - b.daiHan.from).map((p) {
    final sc = palaceScore(chart, p.index);
    return DaiHanReading(p, sc, verdictOf(sc), p.isCurrentDaiHan);
  }).toList();

  final v = chart.view;
  List<String>? currentDaiHan;
  if (v.daiHanIndex != null) {
    final p = P[v.daiHanIndex!];
    final sc = palaceScore(chart, p.index);
    final main = p.chinhTinh.isNotEmpty ? p.chinhTinh : P[mod12(p.index + 6)].chinhTinh;
    final lst = _starListText(main);
    currentDaiHan = [
      'Đại hạn ${p.daiHan.from}–${p.daiHan.to} tuổi đi qua cung ${p.name} (${p.can} ${p.chi}) — đánh giá: ${verdictOf(sc)} ($sc/100).',
      'Câu hỏi trọng tâm của 10 năm này: “${palaceInfo(p.name)?['asks'] ?? p.name}” Sao chủ đạo${p.chinhTinh.isNotEmpty ? '' : ' (mượn cung xung chiếu)'}: ${lst.isNotEmpty ? lst : 'không có chính tinh'}.',
      ...main.map((s) => '${s.name}: ${mainStarInfo(s.name)?['nature'] ?? ''}'),
    ];
    final dhh = v.daiHanHoa;
    if (dhh != null) {
      final hoaLines = HOA_NAMES.map((h) {
        final t = dhh[h]!;
        return '${h.replaceFirst('Hóa ', 'Đại hạn hóa ')} ở ${t.star} (cung ${P[t.index].name})';
      });
      currentDaiHan.add('Tứ hóa đại hạn (can ${p.can}): ${hoaLines.join('; ')}.');
      final kyIdx = dhh['Hóa Kỵ']!.index;
      if (kyIdx == chart.tuHoa['Hóa Kỵ']!.index) {
        currentDaiHan.add('Lưu ý: Kỵ đại hạn trùng Kỵ gốc tại cung ${P[kyIdx].name} (song Kỵ) — việc thuộc cung này cần đặc biệt cẩn trọng trong 10 năm.');
      }
      final locIdx = dhh['Hóa Lộc']!.index;
      currentDaiHan.add('Nguồn thuận lợi của đại hạn nằm ở cung ${P[locIdx].name}; điểm vướng mắc nằm ở cung ${P[kyIdx].name}.');
    }
  }

  // Tiểu hạn / lưu niên
  final th = P[v.tieuHanIndex];
  final tt = P[v.luuThaiTueIndex];
  final thScore = palaceScore(chart, th.index);
  final yearly = <String>[
    'Năm ${v.year} (${v.canChi}), ${v.age} tuổi âm. Tiểu hạn tại cung ${th.name} (${th.chi}) — ${verdictOf(thScore)} ($thScore/100); Lưu Thái Tuế tại cung ${tt.name} (${tt.chi}).',
  ];
  final luuHoa = HOA_NAMES.map((h) => '${h.replaceFirst('Hóa', 'Lưu')} ở ${v.luuHoa[h]!.star} (cung ${P[v.luuHoa[h]!.index].name})');
  yearly.add('Tứ hóa lưu niên: ${luuHoa.join('; ')}.');
  bool luuAt(Palace p, String n) => p.luuTinh.any((s) => s.name == n);
  final warn = <String>[];
  if (luuAt(th, 'L. Kình Dương') || luuAt(th, 'L. Đà La')) warn.add('Lưu Kình/Đà nhập tiểu hạn: dễ va chạm, tranh chấp, nên cẩn thận khi đi lại, ký kết');
  if (luuAt(th, 'L. Tang Môn') || luuAt(th, 'L. Bạch Hổ')) warn.add('Lưu Tang Môn/Bạch Hổ chiếu tiểu hạn: lưu ý sức khỏe người thân, tránh mạo hiểm');
  if (v.luuHoa['Hóa Kỵ']!.index == chart.tuHoa['Hóa Kỵ']!.index) {
    warn.add('Lưu Kỵ trùng Kỵ gốc tại cung ${P[v.luuHoa['Hóa Kỵ']!.index].name} — năm này việc của cung ấy dễ trục trặc');
  }
  if (v.luuHoa['Hóa Kỵ']!.index == th.index) warn.add('Lưu Hóa Kỵ nhập tiểu hạn: nhiều lo nghĩ, nên làm chậm mà chắc');
  if (th.index == chart.menhIndex) warn.add('Tiểu hạn trùng cung Mệnh: năm bản lề, những thay đổi cá nhân có ảnh hưởng lâu dài');
  if (v.luuThaiTueIndex == chart.yearChi) warn.add('Năm tuổi (Lưu Thái Tuế về cung năm sinh): nên chủ động, giữ ổn định, tránh quyết định vội vàng');
  final good = <String>[];
  if (luuAt(th, 'L. Lộc Tồn') || v.luuHoa['Hóa Lộc']!.index == th.index) good.add('Lộc lưu niên nhập tiểu hạn: thuận lợi về tài chính, cơ hội kiếm tiền');
  if (luuAt(th, 'L. Thiên Mã')) good.add('Lưu Thiên Mã tại tiểu hạn: năm di chuyển, đổi chỗ làm hoặc đi xa có lợi');
  if (v.luuHoa['Hóa Khoa']!.index == th.index) good.add('Lưu Khoa nhập tiểu hạn: thuận thi cử, danh tiếng, giấy tờ');
  if (v.luuHoa['Hóa Quyền']!.index == th.index) good.add('Lưu Quyền nhập tiểu hạn: có cơ hội nắm quyền, được giao trọng trách');
  if (good.isNotEmpty) yearly.add('Điểm thuận: ${good.join('; ')}.');
  if (warn.isNotEmpty) yearly.add('Điểm cần lưu ý: ${warn.join('; ')}.');
  if (good.isEmpty && warn.isEmpty) yearly.add('Năm không có biến động lớn từ sao lưu; nên tập trung vào chủ đề của cung tiểu hạn.');

  final monthly = [
    for (var k = 0; k < v.nguyetHan.length; k++)
      () {
        final idx = v.nguyetHan[k];
        final sc = palaceScore(chart, idx);
        return MonthReading(k + 1, P[idx].name, sc, verdictOf(sc));
      }(),
  ];

  return Reading(
    overview: overview,
    patterns: detectPatterns(chart),
    palaces: palaces,
    daiHan: daiHan,
    currentDaiHan: currentDaiHan,
    yearly: yearly,
    monthly: monthly,
    disclaimer: DISCLAIMER,
  );
}
