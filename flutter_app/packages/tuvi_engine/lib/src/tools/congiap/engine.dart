// Port của backend/src/tools/congiap/engine.ts.
// Tử vi theo con giáp — chấm điểm theo quan hệ địa chi & ngũ hành giữa kỳ xem (ngày/tuần/tháng/năm) và tuổi.
// Hoàn toàn xác định: cùng đầu vào luôn cho cùng kết quả. Hàm băm chỉ dùng để chọn câu chữ giữa các mẫu tương đương.
// Ky: 'ngay' | 'tuan' | 'thang' | 'nam'. Lv: 'good' | 'mid' | 'bad'.
import '../../engine/birth.dart';
import '../../engine/constants.dart';
import '../../gen/tools_congiap_engine.g.dart' as g;
import '../../js.dart';
import '../vanhan/engine.dart' show chiRelation;

final List<String> ZODIAC_EMOJI = List.unmodifiable(g.ZODIAC_EMOJI.cast<String>());

List<int> exampleYears(int cg, [int from = 1960, int to = 2020]) => [
      for (var y = from; y <= to; y++)
        if (chiOfYear(y) == cg) y,
    ];

/// Giờ hoàng đạo theo chi ngày: Thanh Long khởi tại chi (8 + 2·chi ngày) mod 12; sáu thần tốt ở vị trí 0,1,4,5,7,10.
List<int> gioHoangDao(int dayChi) {
  final start = mod12(8 + 2 * dayChi);
  return [0, 1, 4, 5, 7, 10].map((o) => mod12(start + o)).toList()..sort();
}

/// Hướng Hỷ Thần theo can ngày.
final List<String> HY_THAN = List.unmodifiable(g.HY_THAN.cast<String>());

final Map<String, List<String>> HANH_COLOR = {
  for (final e in g.HANH_COLOR.entries) e.key: List.unmodifiable((e.value as List).cast<String>()),
};

/// Số theo Hà Đồ.
final Map<String, List<int>> HANH_NUMBER = {
  for (final e in g.HANH_NUMBER.entries) e.key: List.unmodifiable((e.value as List).cast<int>()),
};
final Map<String, String> HANH_DIRECTION = g.HANH_DIRECTION.cast<String, String>();

String motherOf(String h) => SINH.keys.firstWhere((k) => SINH[k] == h);

int hash(String s) {
  var h = 2166136261;
  for (final c in s.codeUnits) {
    h ^= c;
    h = imul(h, 16777619);
  }
  return u32(h);
}

T _pick<T>(List<T> arr, String key) => arr[hash(key) % arr.length];

class Pillar {
  final int can, chi;
  const Pillar(this.can, this.chi);
  Map<String, dynamic> toJson() => {'can': can, 'chi': chi};
}

String pillarName(Pillar p) => '${CAN[p.can]} ${CHI[p.chi]}';

Pillar monthPillar(int lunarMonth, int lunarYear) =>
    Pillar((canOfYear(lunarYear) * 2 + 2 + (lunarMonth - 1)) % 10, mod12(lunarMonth + 1));
Pillar yearPillar(int y) => Pillar(canOfYear(y), chiOfYear(y));
Pillar dayPillar(int jd) {
  final d = dayCanChi(jd);
  return Pillar(d.can, d.chi);
}

/// ElemRel: 'sinhVao' | 'dong' | 'khacRa' | 'sinhRa' | 'khacVao'.
String elemRel(String period, String me) {
  if (period == me) return 'dong';
  if (SINH[period] == me) return 'sinhVao';
  if (KHAC[period] == me) return 'khacVao';
  if (SINH[me] == period) return 'sinhRa';
  return 'khacRa';
}

const Map<String, String> _elemText = {
  'sinhVao': 'hành của kỳ sinh cho hành tuổi — được nâng đỡ, dễ gặp người giúp',
  'dong': 'cùng hành — khí thế vững, hợp làm việc theo sở trường',
  'khacRa': 'hành tuổi khắc hành kỳ — mình chủ động nắm việc, có cơ hội về tiền nhưng tốn sức',
  'sinhRa': 'hành tuổi sinh cho hành kỳ — dễ phải cho đi, hao sức hao của',
  'khacVao': 'hành của kỳ khắc hành tuổi — áp lực từ bên ngoài, nên đi chậm mà chắc',
};

/// Vector đặc trưng (để có thể lấy trung bình cho cả tuần). Thứ tự khóa như interface Feat của TS.
typedef Feat = Map<String, double>;

Feat _features(int cg, Pillar p) {
  final r = chiRelation(p.chi, cg);
  final e = elemRel(napAm(p.can, p.chi).hanh, CHI_HANH[cg]);
  double b(bool x) => x ? 1 : 0;
  return {
    'tamHop': b(r.tamHop), 'lucHop': b(r.lucHop), 'trung': b(r.trung), 'xung': b(r.xung),
    'hinh': r.hinh ? (r.trung ? 0.5 : 1) : 0, 'hai': b(r.hai), 'pha': b(r.pha),
    'sinhVao': b(e == 'sinhVao'), 'dong': b(e == 'dong'), 'khacRa': b(e == 'khacRa'), 'sinhRa': b(e == 'sinhRa'),
    'khacVao': b(e == 'khacVao'),
  };
}

int _clamp(double v) => jsRound(v < 12 ? 12 : (v > 96 ? 96 : v));

class _Scores {
  final int overall, cong, tai, tinh, khoe;
  _Scores(this.overall, this.cong, this.tai, this.tinh, this.khoe);
}

_Scores _scores(Feat f, String ky) {
  final tamHop = f['tamHop']!, lucHop = f['lucHop']!, trung = f['trung']!, xung = f['xung']!, hinh = f['hinh']!;
  final hai = f['hai']!, pha = f['pha']!, sinhVao = f['sinhVao']!, dong = f['dong']!, khacRa = f['khacRa']!;
  final sinhRa = f['sinhRa']!, khacVao = f['khacVao']!;
  final chiPts = 16 * tamHop + 14 * lucHop + (ky == 'nam' ? -6 : 3) * trung - 18 * xung - 10 * hinh - 8 * hai - 6 * pha;
  final elemPts = 10 * sinhVao + 5 * dong + 3 * khacRa - 4 * sinhRa - 10 * khacVao;
  final base = 58 + chiPts + elemPts;
  return _Scores(
    _clamp(base),
    _clamp(base + 6 * sinhVao + 4 * dong - 6 * khacVao + 4 * tamHop - 4 * xung),
    _clamp(base + 8 * khacRa - 6 * sinhRa + 3 * lucHop - 5 * pha + 2 * sinhVao),
    _clamp(base + 8 * lucHop + 4 * tamHop - 8 * hai - 4 * hinh - 2 * xung),
    _clamp(base + 4 * sinhVao - 5 * khacVao - 6 * xung - 4 * hinh + 2 * dong),
  );
}

/// 'good' | 'mid' | 'bad'.
String levelOf(num v) => v >= 66 ? 'good' : (v >= 51 ? 'mid' : 'bad');
final Map<String, String> LEVEL_TEXT = g.LEVEL_TEXT.cast<String, String>();

const Map<String, String> _kyWord = {'ngay': 'hôm nay', 'tuan': 'tuần này', 'thang': 'tháng này', 'nam': 'năm nay'};

const Map<String, Map<String, List<String>>> _advice = {
  'cong': {
    'good': [
      'Công việc {k} có đà tốt, ý tưởng được lắng nghe. Hợp để trình bày đề xuất hoặc nhận thêm trách nhiệm.',
      'Tiến độ thuận, phối hợp nhóm suôn sẻ. Tranh thủ giải quyết các việc tồn đọng quan trọng.',
    ],
    'mid': [
      'Công việc {k} ổn định, không có bước nhảy lớn. Làm chắc phần việc của mình và ghi chép rõ ràng.',
      'Nhịp làm việc đều; ưu tiên những việc trong tầm tay, tránh ôm đồm thêm việc mới.',
    ],
    'bad': [
      'Công việc {k} dễ vướng trục trặc hoặc hiểu lầm. Kiểm tra kỹ trước khi gửi, hạn chế quyết định vội.',
      'Áp lực tăng, dễ bị góp ý. Giữ bình tĩnh, tập trung vào việc cốt lõi và hỏi lại khi chưa rõ.',
    ],
  },
  'tai': {
    'good': [
      'Tài lộc {k} khá, có thể có khoản thu ngoài dự tính. Hợp chốt giao dịch đã chuẩn bị kỹ.',
      'Dòng tiền thuận; nên trích một phần để tiết kiệm thay vì tiêu hết.',
    ],
    'mid': [
      'Thu chi {k} cân bằng. Lên danh sách chi tiêu và bám theo là đủ an toàn.',
      'Tiền bạc không biến động nhiều; chưa phải lúc mạo hiểm, hãy giữ kế hoạch sẵn có.',
    ],
    'bad': [
      'Tài chính {k} dễ hao hụt vì khoản phát sinh. Tránh cho vay, tránh đầu tư theo lời rủ rê.',
      'Dễ chi tiêu cảm tính. Hoãn các khoản mua sắm lớn, kiểm tra kỹ hóa đơn và giấy tờ.',
    ],
  },
  'tinh': {
    'good': [
      'Tình cảm {k} ấm áp; người độc thân dễ có dịp gặp gỡ, người có đôi nên dành thời gian riêng cho nhau.',
      'Quan hệ hài hòa, dễ được thấu hiểu. Một lời hỏi thăm chân thành sẽ có giá trị.',
    ],
    'mid': [
      'Tình cảm {k} bình lặng. Chủ động lắng nghe nhiều hơn để tránh hiểu lầm nhỏ.',
      'Không có biến động lớn; những cử chỉ quan tâm nhỏ giúp giữ lửa.',
    ],
    'bad': [
      'Tình cảm {k} dễ nảy sinh bất đồng vì lời nói. Nói chậm, nói rõ, tránh nhắc chuyện cũ.',
      'Cảm xúc dễ dao động; nên lùi một bước khi tranh luận và hẹn nói chuyện lúc cả hai bình tâm.',
    ],
  },
  'khoe': {
    'good': [
      'Sức khỏe {k} tốt, tinh thần phấn chấn. Hợp bắt đầu một thói quen vận động mới.',
      'Thể trạng ổn; duy trì giấc ngủ đều để giữ năng lượng lâu dài.',
    ],
    'mid': [
      'Sức khỏe {k} ở mức bình thường. Uống đủ nước, nghỉ ngắn giữa giờ làm việc.',
      'Không có vấn đề lớn nhưng dễ mệt nếu thức khuya; ưu tiên ngủ sớm.',
    ],
    'bad': [
      'Sức khỏe {k} dễ xuống, nhất là khi căng thẳng. Giảm cường độ, đi lại cẩn thận.',
      'Cơ thể cần nghỉ ngơi; tránh rượu bia, chú ý an toàn khi lái xe và làm việc nặng.',
    ],
  },
};

const Map<String, List<String>> _nenByLv = {
  'good': ['Gặp gỡ đối tác, khách hàng', 'Khởi động việc đã chuẩn bị kỹ', 'Đề xuất ý tưởng mới', 'Ký kết, thỏa thuận', 'Học kỹ năng mới', 'Thăm hỏi người thân'],
  'mid': ['Hoàn thành việc tồn đọng', 'Sắp xếp lại kế hoạch', 'Dọn dẹp nhà cửa, bàn làm việc', 'Rà soát chi tiêu', 'Vận động nhẹ nhàng', 'Đọc sách, nghỉ ngơi'],
  'bad': ['Làm việc chậm mà chắc', 'Kiểm tra lại giấy tờ', 'Dành thời gian cho gia đình', 'Nghỉ ngơi đủ giấc', 'Lắng nghe trước khi phản hồi', 'Giữ khoản dự phòng'],
};
const Map<String, List<String>> _tranhByLv = {
  'good': ['Chủ quan, hứa quá khả năng', 'Chi tiêu phô trương', 'Bỏ qua chi tiết nhỏ'],
  'mid': ['Đầu tư theo phong trào', 'Tranh luận không cần thiết', 'Thức khuya liên tục'],
  'bad': ['Quyết định tài chính lớn', 'Cho vay, đứng ra bảo lãnh', 'Tranh cãi, nóng giận', 'Đi đường xa vội vàng', 'Ký giấy tờ chưa đọc kỹ'],
};

class Aspect {
  /// 'cong' | 'tai' | 'tinh' | 'khoe'
  final String key;
  final String name;
  final int score;
  final String text;
  const Aspect(this.key, this.name, this.score, this.text);
  Map<String, dynamic> toJson() => {'key': key, 'name': name, 'score': score, 'text': text};
}

/// Nhãn quan hệ {label, tone: 'good' | 'bad' | 'mid'}.
class RelLabel {
  final String label;
  final String tone;
  const RelLabel(this.label, this.tone);
  Map<String, dynamic> toJson() => {'label': label, 'tone': tone};
}

class Reading {
  final int cg;
  final String ky;
  final int score;
  final String level;
  final List<RelLabel> relations;
  final String elemNote;
  final List<Aspect> aspects;
  final List<String> colors;
  final List<String> avoidColors;
  final List<int> numbers;
  final String direction;
  final List<String> nen;
  final List<String> tranh;
  const Reading({
    required this.cg,
    required this.ky,
    required this.score,
    required this.level,
    required this.relations,
    required this.elemNote,
    required this.aspects,
    required this.colors,
    required this.avoidColors,
    required this.numbers,
    required this.direction,
    required this.nen,
    required this.tranh,
  });
  Map<String, dynamic> toJson() => {
        'cg': cg,
        'ky': ky,
        'score': score,
        'level': level,
        'relations': [for (final r in relations) r.toJson()],
        'elemNote': elemNote,
        'aspects': [for (final a in aspects) a.toJson()],
        'colors': colors,
        'avoidColors': avoidColors,
        'numbers': numbers,
        'direction': direction,
        'nen': nen,
        'tranh': tranh,
      };
}

List<RelLabel> relationLabels(int cg, int chi, String ky) {
  final r = chiRelation(chi, cg);
  final out = <RelLabel>[];
  final tg = CHI[chi];
  if (r.tamHop) out.add(RelLabel('Tam hợp ($tg)', 'good'));
  if (r.lucHop) out.add(RelLabel('Lục hợp ($tg)', 'good'));
  if (r.trung) out.add(RelLabel(ky == 'nam' ? 'Năm tuổi (trùng chi)' : 'Trùng chi ($tg)', ky == 'nam' ? 'bad' : 'mid'));
  if (r.xung) out.add(RelLabel('Lục xung ($tg)', 'bad'));
  if (r.hinh) out.add(RelLabel(r.trung ? 'Tự hình' : 'Tương hình ($tg)', 'bad'));
  if (r.hai) out.add(RelLabel('Tương hại ($tg)', 'bad'));
  if (r.pha) out.add(RelLabel('Tương phá ($tg)', 'bad'));
  if (out.isEmpty) out.add(RelLabel('Bình hòa ($tg)', 'mid'));
  return out;
}

List<String> _take(List<String> pool, int n, String s) {
  final start = hash(s) % pool.length;
  // giữ mục đầu tiên (mục ưu tiên theo quan hệ nổi bật) rồi lấy vòng tròn từ vị trí băm
  final out = [pool[0]];
  for (var i = 0; i < pool.length && out.length < n; i++) {
    final it = pool[(start + i) % pool.length];
    if (!out.contains(it)) out.add(it);
  }
  return out;
}

/// Đánh giá con giáp `cg` trong một kỳ gồm một hoặc nhiều trụ (tuần = 7 trụ ngày). `key` dùng chọn mẫu câu.
Reading evaluate(int cg, String ky, List<Pillar> pillars, String key) {
  final fs = pillars.map((p) => _features(cg, p)).toList();
  final avg = <String, double>{
    for (final k in fs[0].keys) k: fs.fold<double>(0, (s, f) => s + f[k]!) / fs.length,
  };
  final sc = _scores(avg, ky);
  final level = levelOf(sc.overall);
  final me = CHI_HANH[cg];
  final main = pillars.length == 1 ? pillars[0] : null;
  final seed = '$key|$cg|$ky';
  final word = _kyWord[ky]!;
  final aspects = [
    for (final (k, name, s) in [
      ('cong', 'Công việc', sc.cong),
      ('tai', 'Tài lộc', sc.tai),
      ('tinh', 'Tình cảm', sc.tinh),
      ('khoe', 'Sức khỏe', sc.khoe),
    ])
      Aspect(k, name, s, _pick(_advice[k]![levelOf(s)]!, seed + k).replaceFirst('{k}', word)),
  ];

  String elemNote;
  if (main != null) {
    final na = napAm(main.can, main.chi);
    elemNote = 'Nạp âm ${pillarName(main)} là ${na.name} (${na.hanh}), tuổi ${CHI[cg]} thuộc $me: ${_elemText[elemRel(na.hanh, me)]}.';
  } else {
    final good = fs.where((f) => f['sinhVao'] != 0 || f['dong'] != 0).length;
    final bad = fs.where((f) => f['khacVao'] != 0).length;
    elemNote =
        'Trong ${fs.length} ngày, có $good ngày hành ngày sinh trợ hoặc cùng hành với tuổi ($me) và $bad ngày hành ngày khắc tuổi.';
  }

  // Nên / tránh: lấy theo mức chung + điều chỉnh theo quan hệ nổi bật
  final nenPool = [..._nenByLv[level]!];
  final tranhPool = [..._tranhByLv[level]!];
  if (avg['tamHop']! + avg['lucHop']! > 0.4) nenPool.insert(0, 'Hợp tác, làm việc nhóm');
  if (avg['xung']! > 0.2) tranhPool.insert(0, 'Thay đổi lớn, di chuyển xa');
  if (avg['hai']! + avg['hinh']! > 0.3) tranhPool.insert(0, 'Can thiệp chuyện người khác');
  if (avg['khacRa']! > 0.4) nenPool.add('Thu hồi công nợ, đàm phán giá');

  final mother = motherOf(me);
  final khacMe = KHAC.keys.firstWhere((k) => KHAC[k] == me);
  final direction = ky == 'ngay' && main != null
      ? '${HY_THAN[main.can]} (hướng Hỷ Thần của ngày)'
      : '${HANH_DIRECTION[mother]} (hướng hành $mother sinh trợ tuổi)';

  return Reading(
    cg: cg,
    ky: ky,
    score: sc.overall,
    level: level,
    relations: main != null ? relationLabels(cg, main.chi, ky) : [],
    elemNote: elemNote,
    aspects: aspects,
    colors: [...HANH_COLOR[mother]!, ...HANH_COLOR[me]!.take(1)],
    avoidColors: HANH_COLOR[khacMe]!.take(2).toList(),
    numbers: [...HANH_NUMBER[mother]!, ...HANH_NUMBER[me]!],
    direction: direction,
    nen: _take(nenPool, 4, '${seed}nen'),
    tranh: _take(tranhPool, 3, '${seed}tranh'),
  );
}

/// Điểm nhanh cho một ngày (dùng cho hàng điểm trong tuần).
int dayScore(int cg, int jd) => _scores(_features(cg, dayPillar(jd)), 'ngay').overall;

/// Giờ hoàng đạo hợp tuổi (tam hợp / lục hợp với tuổi).
List<int> hopTuoiHours(int cg, List<int> hours) => hours.where((h) {
      final r = chiRelation(h, cg);
      return r.tamHop || r.lucHop;
    }).toList();
