// SINH TỰ ĐỘNG từ backend/src/onboard.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const num MAX_TOPICS = 3;

const List<dynamic> RELATIONSHIPS = <dynamic>[
  <String, dynamic>{'key': 'doc-than', 'label': 'Độc thân'},
  <String, dynamic>{'key': 'dang-yeu', 'label': 'Đang có người thương'},
  <String, dynamic>{'key': 'da-ket-hon', 'label': 'Đã lập gia đình'},
  <String, dynamic>{'key': 'khong-noi', 'label': 'Không muốn nói'},
];

const List<dynamic> TOPICS = <dynamic>[
  <String, dynamic>{'key': 'tinh-duyen', 'label': 'Tình duyên'},
  <String, dynamic>{'key': 'cong-viec', 'label': 'Công việc'},
  <String, dynamic>{'key': 'tien-bac', 'label': 'Tiền bạc'},
  <String, dynamic>{'key': 'tinh-than', 'label': 'Tinh thần'},
  <String, dynamic>{'key': 'gia-dao', 'label': 'Gia đạo'},
  <String, dynamic>{'key': 'hoc-hanh', 'label': 'Học hành'},
];
