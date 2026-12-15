// Cách nhập liệu của từng công cụ (tương ứng các component trong app/src/tools/*): công cụ cần ngày sinh,
// cần hai người, ô nhập tự do, chạy ngay, hay cần bước chuẩn bị (lấy seed, rút bài, gieo đồng xu).
// Phép tính chạy trên máy (tuvi_engine) qua route cục bộ POST /api/tool/<key> {q, extra}.

enum InputKind {
  /// Form ngày sinh một người (ToolShell + PersonForm).
  birth,

  /// Hai người, tham số có tiền tố a/b: an, ad, ag, agio… (tinhduyen/shared.tsx).
  pairPrefixed,

  /// Hai người, mỗi người mã hóa riêng: a=<encodeInput>&b=<encodeInput> (xemtuoi/PairForm.tsx).
  pairNested,

  /// Các ô nhập tự do (tên, số điện thoại, biển số, câu hỏi…).
  fields,

  /// Không cần nhập, chạy ngay (có thể có ô lọc).
  auto,
}

/// Giờ sinh: bắt buộc / lá số (không rõ thì gợi ý Đoán giờ sinh) / không bắt buộc / không hỏi.
enum HourMode { required, chart, optional, none }

enum FieldType { text, number, select, multiline }

class FieldSpec {
  final String param, label;
  final FieldType type;
  final String? hint, initial;
  final bool required;
  final List<(String, String)> options; // (value, label)
  const FieldSpec(this.param, this.label, {this.type = FieldType.text, this.hint, this.initial, this.required = false, this.options = const []});
}

/// Bước chuẩn bị chạy trước khi tính kết quả (seed, rút bài, gieo đồng xu).
enum Prep {
  none,

  /// `<id>.seed` → s (xin xăm, bói Kiều, bói bài tây).
  seed,

  /// `tarot.draw` n → c.
  tarotDraw,

  /// `kinh-dich.toss` n=6 → l.
  coinToss,

  /// Mai hoa theo thời gian: t = giờ máy.
  nowTime,
}

/// Ảnh gửi kèm cho AI (công cụ xem qua ảnh).
enum ImageMode { none, required, optional }

class ToolSpec {
  final InputKind kind;

  /// Mã handler trong tuvi_engine (mặc định = id công cụ).
  final String? key;
  final HourMode hour;
  final bool askGender, askName;

  /// Hiện nút ‹ năm › đổi tham số `xem`.
  final bool yearNav;

  /// Hiện nút ‹ tháng › đổi tham số này (dạng YYYY-M).
  final String? monthParam;
  final List<FieldSpec> fields;
  final Map<String, String> fixed;
  final Prep prep;
  final ImageMode image;
  final String? imageHint;

  /// Pair: nhãn hai người và giới tính cố định (nếu có).
  final (String, String) pairLabels;
  final (String?, String?) pairGenders;
  final bool secondOptional;

  final bool ai;
  final List<String> aiSuggest;

  /// Bấm một mục trong kết quả để mở chi tiết: trả về (key, q) hoặc null.
  final (String, Map<String, String>)? Function(Map<String, dynamic> item)? itemTap;

  const ToolSpec({
    this.kind = InputKind.birth,
    this.key,
    this.hour = HourMode.required,
    this.askGender = true,
    this.askName = true,
    this.yearNav = false,
    this.monthParam,
    this.fields = const [],
    this.fixed = const {},
    this.prep = Prep.none,
    this.image = ImageMode.none,
    this.imageHint,
    this.pairLabels = ('Người thứ nhất', 'Người thứ hai'),
    this.pairGenders = (null, null),
    this.secondOptional = false,
    this.ai = true,
    this.aiSuggest = const [],
    this.itemTap,
  });
}

const _tuvi = ToolSpec(hour: HourMode.chart, aiSuggest: ['Sự nghiệp của tôi thế nào?', 'Tình duyên, hôn nhân ra sao?', 'Năm nay tôi cần lưu ý gì?']);
const _bazi = ToolSpec(hour: HourMode.optional);
const _tsh = ToolSpec(hour: HourMode.none, askGender: false, askName: true);
const _vanhan = ToolSpec(hour: HourMode.none, askName: false, yearNav: true);

const _zodiac = [
  ('0', 'Bạch Dương'), ('1', 'Kim Ngưu'), ('2', 'Song Tử'), ('3', 'Cự Giải'), ('4', 'Sư Tử'), ('5', 'Xử Nữ'),
  ('6', 'Thiên Bình'), ('7', 'Bọ Cạp'), ('8', 'Nhân Mã'), ('9', 'Ma Kết'), ('10', 'Bảo Bình'), ('11', 'Song Ngư'),
];
const _conGiapOpts = [
  ('', 'Theo hồ sơ của bạn'),
  ('0', 'Tý · Chuột'), ('1', 'Sửu · Trâu'), ('2', 'Dần · Hổ'), ('3', 'Mão · Mèo'), ('4', 'Thìn · Rồng'), ('5', 'Tỵ · Rắn'),
  ('6', 'Ngọ · Ngựa'), ('7', 'Mùi · Dê'), ('8', 'Thân · Khỉ'), ('9', 'Dậu · Gà'), ('10', 'Tuất · Chó'), ('11', 'Hợi · Lợn'),
];
const _conGiap = ToolSpec(kind: InputKind.auto, fields: [FieldSpec('cg', 'Con giáp', type: FieldType.select, options: _conGiapOpts)]);
const _xemNgay = ToolSpec(kind: InputKind.auto);
const _question = FieldSpec('q', 'Câu hỏi của bạn', hint: 'Không bắt buộc — nghĩ thầm cũng được');
const _tarotSpread = ToolSpec(
  kind: InputKind.fields,
  prep: Prep.tarotDraw,
  fields: [
    FieldSpec('q', 'Câu hỏi của bạn', hint: 'Không bắt buộc'),
    FieldSpec('n', 'Số lá', type: FieldType.select, initial: '3', options: [('1', '1 lá'), ('3', '3 lá'), ('5', '5 lá')]),
  ],
);
const _yearField = FieldSpec('nam', 'Năm sinh âm lịch', type: FieldType.number, hint: 'Không bắt buộc, vd. 1995');

const kTuviTopics = [
  'cung-menh', 'cung-than', 'cung-phu-the', 'cung-tai-bach', 'cung-quan-loc', 'cung-dien-trach', 'cung-tu-tuc',
  'cung-phuc-duc', 'dai-van', 'tieu-van', 'tai-van', 'tinh-duyen', 'cong-danh', 'gia-dao-con-cai', 'suc-khoe',
];
const kBaziTopics = ['dung-than', 'hy-ky-than', 'vuong-suy-ngu-hanh', 'thien-can-dia-chi'];
const kTshTopics = ['con-so-chu-dao', 'bieu-do-ngay-sinh', 'nam-ca-nhan', 'thang-ca-nhan', 'ngay-ca-nhan', 'dinh-cao-cuoc-doi', 'thu-thach-cuoc-doi'];

final Map<String, ToolSpec> kToolSpecs = {
  // ---- Tử vi ----
  'la-so-tu-vi': _tuvi,
  'tu-vi-tron-doi': _tuvi,
  'giai-doan-cuoc-doi': _tuvi,
  for (final t in kTuviTopics) t: _tuvi,
  'doan-gio-sinh': const ToolSpec(hour: HourMode.none, ai: false),
  'bat-tu': const ToolSpec(hour: HourMode.optional, yearNav: true),
  'van-khi': _bazi,
  for (final t in kBaziTopics) t: _bazi,
  'ngu-hanh-ban-menh': const ToolSpec(hour: HourMode.none),
  'can-xuong': const ToolSpec(hour: HourMode.required),
  'luan-van-menh': const ToolSpec(hour: HourMode.none),
  'than-so-hoc': _tsh,
  for (final t in kTshTopics) t: _tsh,
  'bieu-do-ten': _tsh,
  'tu-vi-hang-ngay': _conGiap,
  'tu-vi-tuan': _conGiap,
  'tu-vi-thang': _conGiap,
  'tu-vi-nam': _conGiap,

  // ---- Vận hạn ----
  'xem-van-han-nam': _vanhan,
  'han-tam-tai': _vanhan,
  'han-thai-tue': _vanhan,
  'han-kim-lau': _vanhan,
  'han-hoang-oc': _vanhan,

  // ---- Xem tuổi ----
  'xem-tuoi-xay-nha': _vanhan,
  'xem-tuoi-xong-dat': _vanhan,
  'xem-tuoi-sinh-con': const ToolSpec(kind: InputKind.pairNested, hour: HourMode.none, askName: false, pairLabels: ('Bố', 'Mẹ'), pairGenders: ('nam', 'nu')),
  'xem-tuoi-lam-an': const ToolSpec(kind: InputKind.pairNested, hour: HourMode.none, pairLabels: ('Bạn', 'Đối tác')),

  // ---- Xem ngày ----
  'xem-ngay': _xemNgay,
  'xem-ngay-cuoi-hoi': _xemNgay,
  'xem-ngay-khai-truong': _xemNgay,
  'xem-ngay-xuat-hanh': _xemNgay,
  'xem-ngay-nhap-trach': _xemNgay,
  'lich-van-trinh': const ToolSpec(hour: HourMode.none, askGender: false, askName: false, monthParam: 'th'),

  // ---- Tarot ----
  'tarot': const ToolSpec(kind: InputKind.auto),
  'tarot-tinh-yeu': _tarotSpread,
  'tarot-cong-viec': _tarotSpread,
  'tarot-tai-chinh': _tarotSpread,
  'tarot-ban-than': _tarotSpread,
  'tarot-moi-quan-he': _tarotSpread,
  'tarot-tuan-thang': _tarotSpread,

  // ---- Tình duyên ----
  'se-duyen': const ToolSpec(kind: InputKind.pairPrefixed, hour: HourMode.none),
  'xem-tuoi-ket-hon': const ToolSpec(kind: InputKind.pairPrefixed, hour: HourMode.none, secondOptional: true, pairLabels: ('Bạn', 'Người ấy (không bắt buộc)')),
  'bat-tu-hop-hon': const ToolSpec(kind: InputKind.pairPrefixed, hour: HourMode.optional),
  'boi-tinh-yeu-theo-ten': const ToolSpec(kind: InputKind.fields, fields: [
    FieldSpec('na', 'Tên của bạn', required: true),
    FieldSpec('nb', 'Tên người ấy', required: true),
  ]),
  'cung-hoang-dao-hop-nhau': const ToolSpec(kind: InputKind.fields, fields: [
    FieldSpec('za', 'Cung của bạn', type: FieldType.select, initial: '0', options: _zodiac),
    FieldSpec('zb', 'Cung người ấy', type: FieldType.select, initial: '4', options: _zodiac),
  ]),

  // ---- Gieo quẻ ----
  'kinh-dich': const ToolSpec(kind: InputKind.fields, prep: Prep.coinToss, fields: [_question]),
  'mai-hoa-dich-so': const ToolSpec(kind: InputKind.fields, prep: Prep.nowTime, fixed: {'m': 'tg'}, fields: [_question]),
  'gieo-que-dau-nam': ToolSpec(kind: InputKind.fields, fields: [
    FieldSpec('y', 'Năm', type: FieldType.number, initial: '${DateTime.now().month >= 11 ? DateTime.now().year + 1 : DateTime.now().year}', required: true),
    const FieldSpec('n', 'Họ tên người gieo', required: true),
  ]),
  'xin-xam': const ToolSpec(kind: InputKind.fields, prep: Prep.seed, fields: [
    _question,
    FieldSpec('v', 'Việc muốn hỏi', type: FieldType.select, options: [
      ('', 'Tổng quát'), ('gia-dao', 'Gia đạo'), ('cong-danh', 'Công danh'), ('tai-loc', 'Tài lộc'), ('hon-nhan', 'Hôn nhân'),
      ('benh-tat', 'Bệnh tật'), ('kien-tung', 'Kiện tụng'), ('xuat-hanh', 'Xuất hành'),
    ]),
  ]),
  'boi-bai-tay': const ToolSpec(kind: InputKind.fields, prep: Prep.seed, fields: [_question]),
  'boi-kieu': const ToolSpec(kind: InputKind.fields, prep: Prep.seed, fields: [_question]),

  // ---- Phong thủy ----
  'la-ban': const ToolSpec(hour: HourMode.none, askName: false),
  'thuoc-lo-ban': const ToolSpec(kind: InputKind.fields, fields: [
    FieldSpec('cm', 'Kích thước (cm)', type: FieldType.number, initial: '127', required: true),
    FieldSpec('t', 'Loại thước', type: FieldType.select, initial: '52.2', options: [
      ('52.2', 'Thước 52,2 cm — khối rỗng (cửa, cửa sổ)'),
      ('42.9', 'Thước 42,9 cm — khối đặc (bếp, bệ, giường)'),
      ('38.8', 'Thước 38,8 cm — âm phần (mộ, bàn thờ)'),
    ]),
  ]),
  'giai-ma-ten': const ToolSpec(kind: InputKind.fields, fields: [FieldSpec('ten', 'Họ và tên', required: true), _yearField]),
  'boi-so-dien-thoai': const ToolSpec(kind: InputKind.fields, fields: [FieldSpec('so', 'Số điện thoại', type: FieldType.number, required: true), _yearField]),
  'boi-bien-so-xe': const ToolSpec(kind: InputKind.fields, fields: [FieldSpec('bien', 'Biển số xe', hint: 'vd. 30A-123.45', required: true), _yearField]),

  // ---- Xem qua ảnh: kết quả là kiến thức, AI đọc ảnh ----
  'chi-tay': const ToolSpec(kind: InputKind.auto, image: ImageMode.required, fixed: {'hand': 'trai'}, imageHint: 'Chụp rõ lòng bàn tay trái, đủ sáng, các ngón khép tự nhiên.'),
  'nhan-tuong': const ToolSpec(kind: InputKind.auto, image: ImageMode.required, imageHint: 'Ảnh chính diện khuôn mặt, không đeo kính, đủ sáng.'),
  'xem-not-ruoi': const ToolSpec(kind: InputKind.auto, image: ImageMode.optional, imageHint: 'Ảnh vị trí nốt ruồi (không bắt buộc).'),
  'xem-chu-ky': const ToolSpec(kind: InputKind.auto, image: ImageMode.required, imageHint: 'Chụp chữ ký trên giấy trắng.'),

  // ---- Đời sống ----
  'giai-mong': const ToolSpec(kind: InputKind.auto, fields: [FieldSpec('tim', 'Bạn mơ thấy gì?', hint: 'vd. rắn, nước, răng rụng')]),
  'van-khan': ToolSpec(
    kind: InputKind.auto,
    fields: const [FieldSpec('tim', 'Tìm bài khấn', hint: 'vd. rằm, giỗ, nhập trạch')],
    ai: false,
    itemTap: (it) => it['id'] != null && it['title'] != null && it.containsKey('when') ? ('van-khan.bai', {'bai': '${it['id']}'}) : null,
  ),
  'dem-nguoc': const ToolSpec(kind: InputKind.auto, ai: false),
};

ToolSpec specFor(String id) => kToolSpecs[id] ?? const ToolSpec();
