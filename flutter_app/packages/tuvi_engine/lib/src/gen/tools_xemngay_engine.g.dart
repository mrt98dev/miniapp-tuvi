// SINH TỰ ĐỘNG từ backend/src/tools/xemngay/engine.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> LEVEL_LABEL = <String, dynamic>{'good': 'Ngày tốt', 'mid': 'Bình thường', 'bad': 'Ngày xấu'};

const List<dynamic> PURPOSES = <dynamic>[
  <String, dynamic>{'id': 'moi-viec', 'label': 'Mọi việc'},
  <String, dynamic>{'id': 'cuoi-hoi', 'label': 'Cưới hỏi'},
  <String, dynamic>{'id': 'khai-truong', 'label': 'Khai trương'},
  <String, dynamic>{'id': 'xuat-hanh', 'label': 'Xuất hành'},
  <String, dynamic>{'id': 'nhap-trach', 'label': 'Nhập trạch'},
  <String, dynamic>{'id': 'dong-tho', 'label': 'Động thổ'},
  <String, dynamic>{'id': 'mua-xe', 'label': 'Mua xe'},
];

const List<dynamic> SAO_28 = <dynamic>[
  <dynamic>['Giác', 'Giác Mộc Giao', true],
  <dynamic>['Cang', 'Cang Kim Long', false],
  <dynamic>['Đê', 'Đê Thổ Lạc', false],
  <dynamic>['Phòng', 'Phòng Nhật Thố', true],
  <dynamic>['Tâm', 'Tâm Nguyệt Hồ', false],
  <dynamic>['Vĩ', 'Vĩ Hỏa Hổ', true],
  <dynamic>['Cơ', 'Cơ Thủy Báo', true],
  <dynamic>['Đẩu', 'Đẩu Mộc Giải', true],
  <dynamic>['Ngưu', 'Ngưu Kim Ngưu', false],
  <dynamic>['Nữ', 'Nữ Thổ Bức', false],
  <dynamic>['Hư', 'Hư Nhật Thử', false],
  <dynamic>['Nguy', 'Nguy Nguyệt Yến', false],
  <dynamic>['Thất', 'Thất Hỏa Trư', true],
  <dynamic>['Bích', 'Bích Thủy Du', true],
  <dynamic>['Khuê', 'Khuê Mộc Lang', false],
  <dynamic>['Lâu', 'Lâu Kim Cẩu', true],
  <dynamic>['Vị', 'Vị Thổ Trĩ', true],
  <dynamic>['Mão', 'Mão Nhật Kê', false],
  <dynamic>['Tất', 'Tất Nguyệt Ô', true],
  <dynamic>['Chủy', 'Chủy Hỏa Hầu', false],
  <dynamic>['Sâm', 'Sâm Thủy Viên', true],
  <dynamic>['Tỉnh', 'Tỉnh Mộc Hãn', true],
  <dynamic>['Quỷ', 'Quỷ Kim Dương', false],
  <dynamic>['Liễu', 'Liễu Thổ Chương', false],
  <dynamic>['Tinh', 'Tinh Nhật Mã', false],
  <dynamic>['Trương', 'Trương Nguyệt Lộc', true],
  <dynamic>['Dực', 'Dực Hỏa Xà', false],
  <dynamic>['Chẩn', 'Chẩn Thủy Dẫn', true],
];

const List<dynamic> TAI_THAN = <dynamic>[
  'Đông Nam',
  'Đông Nam',
  'Đông',
  'Đông',
  'Bắc',
  'Nam',
  'Tây Nam',
  'Tây Nam',
  'Tây',
  'Tây Bắc',
];

const List<dynamic> THAN = <dynamic>[
  'Thanh Long',
  'Minh Đường',
  'Thiên Hình',
  'Chu Tước',
  'Kim Quỹ',
  'Thiên Đức',
  'Bạch Hổ',
  'Ngọc Đường',
  'Thiên Lao',
  'Huyền Vũ',
  'Tư Mệnh',
  'Câu Trận',
];

const List<dynamic> TIET_KHI = <dynamic>[
  'Xuân phân',
  'Thanh minh',
  'Cốc vũ',
  'Lập hạ',
  'Tiểu mãn',
  'Mang chủng',
  'Hạ chí',
  'Tiểu thử',
  'Đại thử',
  'Lập thu',
  'Xử thử',
  'Bạch lộ',
  'Thu phân',
  'Hàn lộ',
  'Sương giáng',
  'Lập đông',
  'Tiểu tuyết',
  'Đại tuyết',
  'Đông chí',
  'Tiểu hàn',
  'Đại hàn',
  'Lập xuân',
  'Vũ thủy',
  'Kinh trập',
];

const List<dynamic> TRUC = <dynamic>[
  'Kiến',
  'Trừ',
  'Mãn',
  'Bình',
  'Định',
  'Chấp',
  'Phá',
  'Nguy',
  'Thành',
  'Thu',
  'Khai',
  'Bế',
];

const List<dynamic> WEEKDAY = <dynamic>['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
