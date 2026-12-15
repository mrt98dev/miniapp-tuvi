// SINH TỰ ĐỘNG từ backend/src/tools/congiap/engine.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> HANH_COLOR = <String, dynamic>{
  'Kim': <dynamic>['trắng', 'bạc', 'ghi xám'],
  'Mộc': <dynamic>['xanh lá', 'xanh rêu'],
  'Thủy': <dynamic>['đen', 'xanh dương'],
  'Hỏa': <dynamic>['đỏ', 'hồng', 'tím'],
  'Thổ': <dynamic>['vàng', 'nâu đất', 'cam đất'],
};

const Map<String, dynamic> HANH_DIRECTION = <String, dynamic>{
  'Mộc': 'Đông',
  'Hỏa': 'Nam',
  'Kim': 'Tây',
  'Thủy': 'Bắc',
  'Thổ': 'Đông Bắc / Tây Nam',
};

const Map<String, dynamic> HANH_NUMBER = <String, dynamic>{
  'Thủy': <dynamic>[1, 6],
  'Hỏa': <dynamic>[2, 7],
  'Mộc': <dynamic>[3, 8],
  'Kim': <dynamic>[4, 9],
  'Thổ': <dynamic>[5, 0],
};

const List<dynamic> HY_THAN = <dynamic>[
  'Đông Bắc',
  'Tây Bắc',
  'Tây Nam',
  'chính Nam',
  'Đông Nam',
  'Đông Bắc',
  'Tây Bắc',
  'Tây Nam',
  'chính Nam',
  'Đông Nam',
];

const Map<String, dynamic> LEVEL_TEXT = <String, dynamic>{'good': 'Thuận lợi', 'mid': 'Bình ổn', 'bad': 'Cần thận trọng'};

const List<dynamic> ZODIAC_EMOJI = <dynamic>['🐭', '🐮', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷'];
