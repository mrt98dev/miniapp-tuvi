// SINH TỰ ĐỘNG từ backend/src/tools/bazi/engine.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const List<dynamic> CAN = <dynamic>['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];

const List<dynamic> CHI = <dynamic>['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const List<dynamic> CHI_HANH_BZ = <dynamic>['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

const List<dynamic> HANH_LIST = <dynamic>['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];

const Map<String, dynamic> PILLAR_LABEL = <String, dynamic>{'year': 'Năm', 'month': 'Tháng', 'day': 'Ngày', 'hour': 'Giờ'};

const Map<String, dynamic> RELATION_TONE = <String, dynamic>{
  'Lục hợp': 'good',
  'Tam hợp': 'good',
  'Bán hợp': 'good',
  'Thiên can ngũ hợp': 'good',
  'Lục xung': 'bad',
  'Thiên can tương xung': 'bad',
  'Tương hình': 'bad',
  'Tự hình': 'mid',
  'Tương hại': 'mid',
};

const List<dynamic> TANG_CAN = <dynamic>[
  <dynamic>[9],
  <dynamic>[5, 9, 7],
  <dynamic>[0, 2, 4],
  <dynamic>[1],
  <dynamic>[4, 1, 9],
  <dynamic>[2, 4, 6],
  <dynamic>[3, 5],
  <dynamic>[5, 3, 1],
  <dynamic>[6, 8, 4],
  <dynamic>[7],
  <dynamic>[4, 7, 3],
  <dynamic>[8, 0],
];

const List<dynamic> THAN_SAT_NAMES = <dynamic>['Thiên Ất Quý Nhân', 'Văn Xương', 'Đào Hoa', 'Dịch Mã', 'Hoa Cái', 'Không Vong'];

const List<dynamic> TIET_NAMES = <dynamic>[
  'Lập Xuân',
  'Kinh Trập',
  'Thanh Minh',
  'Lập Hạ',
  'Mang Chủng',
  'Tiểu Thử',
  'Lập Thu',
  'Bạch Lộ',
  'Hàn Lộ',
  'Lập Đông',
  'Đại Tuyết',
  'Tiểu Hàn',
];

const List<dynamic> TRUONG_SINH_12 = <dynamic>[
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
];

const num TZ = 7;
