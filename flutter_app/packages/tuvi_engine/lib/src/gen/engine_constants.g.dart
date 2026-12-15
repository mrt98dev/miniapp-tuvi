// SINH TỰ ĐỘNG từ backend/src/engine/constants.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> BRIGHTNESS_LABEL = <String, dynamic>{'M': 'Miếu', 'V': 'Vượng', 'Đ': 'Đắc', 'B': 'Bình', 'H': 'Hãm'};

const List<dynamic> CAN = <dynamic>['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];

const List<dynamic> CHI = <dynamic>['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const List<dynamic> CHINH_TINH = <dynamic>[
  'Tử Vi',
  'Thiên Cơ',
  'Thái Dương',
  'Vũ Khúc',
  'Thiên Đồng',
  'Liêm Trinh',
  'Thiên Phủ',
  'Thái Âm',
  'Tham Lang',
  'Cự Môn',
  'Thiên Tướng',
  'Thiên Lương',
  'Thất Sát',
  'Phá Quân',
];

const Map<String, dynamic> CHINH_TINH_BRIGHTNESS = <String, dynamic>{
  'Tử Vi': <dynamic>['B', 'Đ', 'M', 'B', 'V', 'M', 'M', 'Đ', 'M', 'B', 'V', 'B'],
  'Thiên Cơ': <dynamic>['Đ', 'Đ', 'H', 'M', 'M', 'V', 'Đ', 'Đ', 'V', 'M', 'M', 'H'],
  'Thái Dương': <dynamic>['H', 'Đ', 'V', 'M', 'V', 'V', 'M', 'Đ', 'B', 'H', 'H', 'H'],
  'Vũ Khúc': <dynamic>['V', 'M', 'V', 'Đ', 'M', 'H', 'V', 'M', 'V', 'Đ', 'M', 'H'],
  'Thiên Đồng': <dynamic>['V', 'H', 'M', 'Đ', 'H', 'Đ', 'H', 'H', 'M', 'H', 'H', 'Đ'],
  'Liêm Trinh': <dynamic>['V', 'Đ', 'V', 'H', 'M', 'H', 'V', 'Đ', 'V', 'H', 'M', 'H'],
  'Thiên Phủ': <dynamic>['M', 'B', 'M', 'B', 'V', 'Đ', 'M', 'Đ', 'M', 'B', 'V', 'Đ'],
  'Thái Âm': <dynamic>['V', 'Đ', 'H', 'H', 'H', 'H', 'H', 'Đ', 'V', 'M', 'M', 'M'],
  'Tham Lang': <dynamic>['H', 'M', 'Đ', 'H', 'V', 'H', 'H', 'M', 'Đ', 'H', 'V', 'H'],
  'Cự Môn': <dynamic>['V', 'H', 'V', 'M', 'H', 'H', 'V', 'H', 'Đ', 'M', 'H', 'Đ'],
  'Thiên Tướng': <dynamic>['V', 'Đ', 'M', 'H', 'V', 'Đ', 'V', 'Đ', 'M', 'H', 'V', 'Đ'],
  'Thiên Lương': <dynamic>['V', 'Đ', 'V', 'V', 'M', 'H', 'M', 'Đ', 'V', 'H', 'M', 'H'],
  'Thất Sát': <dynamic>['M', 'Đ', 'M', 'H', 'H', 'V', 'M', 'Đ', 'M', 'H', 'H', 'V'],
  'Phá Quân': <dynamic>['M', 'V', 'H', 'H', 'Đ', 'H', 'M', 'V', 'H', 'H', 'Đ', 'H'],
};

const List<dynamic> CHI_HANH = <dynamic>['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

const List<dynamic> CON_GIAP = <dynamic>['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];

const Map<String, dynamic> CUC_BY_HANH = <String, dynamic>{
  'Thủy': <String, dynamic>{'so': 2, 'ten': 'Thủy nhị cục'},
  'Mộc': <String, dynamic>{'so': 3, 'ten': 'Mộc tam cục'},
  'Kim': <String, dynamic>{'so': 4, 'ten': 'Kim tứ cục'},
  'Thổ': <String, dynamic>{'so': 5, 'ten': 'Thổ ngũ cục'},
  'Hỏa': <String, dynamic>{'so': 6, 'ten': 'Hỏa lục cục'},
};

const List<dynamic> CUNG_CHUC = <dynamic>[
  'Mệnh',
  'Huynh Đệ',
  'Phu Thê',
  'Tử Tức',
  'Tài Bạch',
  'Tật Ách',
  'Thiên Di',
  'Nô Bộc',
  'Quan Lộc',
  'Điền Trạch',
  'Phúc Đức',
  'Phụ Mẫu',
];

const List<dynamic> DAO_HOA_BY_GROUP = <dynamic>[9, 6, 3, 0];

const List<dynamic> GIO_RANGES = <dynamic>[
  '23:00–00:59',
  '01:00–02:59',
  '03:00–04:59',
  '05:00–06:59',
  '07:00–08:59',
  '09:00–10:59',
  '11:00–12:59',
  '13:00–14:59',
  '15:00–16:59',
  '17:00–18:59',
  '19:00–20:59',
  '21:00–22:59',
];

const List<dynamic> HOA_CAI_BY_GROUP = <dynamic>[4, 1, 10, 7];

const List<dynamic> HOA_NAMES = <dynamic>['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];

const List<dynamic> HOA_TINH_START = <dynamic>[2, 3, 1, 9];

const Map<String, dynamic> HUNG_TINH = <String, dynamic>{};

const Map<String, dynamic> KHAC = <String, dynamic>{'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim'};

const List<dynamic> KIEP_SAT_BY_GROUP = <dynamic>[5, 2, 11, 8];

const List<dynamic> LINH_TINH_START = <dynamic>[10, 10, 3, 10];

const List<dynamic> LOC_TON = <dynamic>[2, 3, 5, 6, 5, 6, 8, 9, 11, 0];

const List<dynamic> LUC_CAT = <dynamic>['Văn Xương', 'Văn Khúc', 'Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn'];

const List<dynamic> LUC_SAT = <dynamic>['Kình Dương', 'Đà La', 'Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh'];

const List<dynamic> LUU_HA = <dynamic>[9, 10, 7, 8, 5, 6, 4, 3, 11, 2];

const List<dynamic> MENH_CHU = <dynamic>[
  'Tham Lang',
  'Cự Môn',
  'Lộc Tồn',
  'Văn Khúc',
  'Liêm Trinh',
  'Vũ Khúc',
  'Phá Quân',
  'Vũ Khúc',
  'Liêm Trinh',
  'Văn Khúc',
  'Lộc Tồn',
  'Cự Môn',
];

const Map<String, dynamic> PHU_TINH_BRIGHTNESS = <String, dynamic>{
  'Kình Dương': <dynamic>['H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H'],
  'Đà La': <dynamic>['H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H'],
  'Hỏa Tinh': <dynamic>['H', 'H', 'Đ', 'Đ', 'Đ', 'Đ', 'Đ', 'H', 'H', 'H', 'H', 'H'],
  'Linh Tinh': <dynamic>['H', 'H', 'Đ', 'Đ', 'Đ', 'Đ', 'Đ', 'H', 'H', 'H', 'H', 'H'],
  'Địa Không': <dynamic>['H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ'],
  'Địa Kiếp': <dynamic>['H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ'],
};

const Map<String, dynamic> SINH = <String, dynamic>{'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim'};

const Map<String, dynamic> STAR_HANH = <String, dynamic>{
  'Tử Vi': 'Thổ',
  'Thiên Cơ': 'Mộc',
  'Thái Dương': 'Hỏa',
  'Vũ Khúc': 'Kim',
  'Thiên Đồng': 'Thủy',
  'Liêm Trinh': 'Hỏa',
  'Thiên Phủ': 'Thổ',
  'Thái Âm': 'Thủy',
  'Tham Lang': 'Thủy',
  'Cự Môn': 'Thủy',
  'Thiên Tướng': 'Thủy',
  'Thiên Lương': 'Mộc',
  'Thất Sát': 'Kim',
  'Phá Quân': 'Thủy',
  'Lộc Tồn': 'Thổ',
  'Kình Dương': 'Kim',
  'Đà La': 'Kim',
  'Thiên Khôi': 'Hỏa',
  'Thiên Việt': 'Hỏa',
  'Văn Xương': 'Kim',
  'Văn Khúc': 'Thủy',
  'Tả Phù': 'Thổ',
  'Hữu Bật': 'Thủy',
  'Địa Không': 'Hỏa',
  'Địa Kiếp': 'Hỏa',
  'Hỏa Tinh': 'Hỏa',
  'Linh Tinh': 'Hỏa',
  'Thiên Mã': 'Hỏa',
  'Thiên Hình': 'Hỏa',
  'Thiên Riêu': 'Thủy',
  'Thiên Y': 'Thủy',
  'Thai Phụ': 'Kim',
  'Phong Cáo': 'Thổ',
  'Tam Thai': 'Thủy',
  'Bát Tọa': 'Mộc',
  'Ân Quang': 'Mộc',
  'Thiên Quý': 'Thổ',
  'Long Trì': 'Thủy',
  'Phượng Các': 'Thổ',
  'Giải Thần': 'Mộc',
  'Hồng Loan': 'Thủy',
  'Thiên Hỷ': 'Thủy',
  'Thiên Khốc': 'Kim',
  'Thiên Hư': 'Thủy',
  'Cô Thần': 'Thổ',
  'Quả Tú': 'Thổ',
  'Đào Hoa': 'Mộc',
  'Hoa Cái': 'Kim',
  'Kiếp Sát': 'Hỏa',
  'Phá Toái': 'Hỏa',
  'Thiên Đức': 'Hỏa',
  'Nguyệt Đức': 'Hỏa',
  'Thiên Không': 'Hỏa',
  'Thiên Tài': 'Thổ',
  'Thiên Thọ': 'Thổ',
  'Thiên Thương': 'Thổ',
  'Thiên Sứ': 'Thủy',
  'Thiên La': 'Thổ',
  'Địa Võng': 'Thổ',
  'Thiên Quan': 'Hỏa',
  'Thiên Phúc': 'Thổ',
  'Lưu Hà': 'Thủy',
  'Thiên Trù': 'Thổ',
  'Văn Tinh': 'Hỏa',
  'Quốc Ấn': 'Thổ',
  'Đường Phù': 'Mộc',
  'Đẩu Quân': 'Hỏa',
  'Thiên Giải': 'Hỏa',
  'Địa Giải': 'Thổ',
  'Bác Sĩ': 'Thủy',
  'Lực Sĩ': 'Hỏa',
  'Thanh Long': 'Thủy',
  'Tiểu Hao': 'Hỏa',
  'Tướng Quân': 'Mộc',
  'Tấu Thư': 'Kim',
  'Phi Liêm': 'Hỏa',
  'Hỷ Thần': 'Hỏa',
  'Bệnh Phù': 'Thổ',
  'Đại Hao': 'Hỏa',
  'Phục Binh': 'Hỏa',
  'Quan Phủ': 'Hỏa',
  'Thái Tuế': 'Hỏa',
  'Thiếu Dương': 'Hỏa',
  'Tang Môn': 'Mộc',
  'Thiếu Âm': 'Thủy',
  'Quan Phù': 'Hỏa',
  'Tử Phù': 'Kim',
  'Tuế Phá': 'Hỏa',
  'Long Đức': 'Thủy',
  'Bạch Hổ': 'Kim',
  'Phúc Đức': 'Thổ',
  'Điếu Khách': 'Hỏa',
  'Trực Phù': 'Kim',
  'Hóa Lộc': 'Mộc',
  'Hóa Quyền': 'Mộc',
  'Hóa Khoa': 'Thủy',
  'Hóa Kỵ': 'Thủy',
};

const List<dynamic> THAN_CHU = <dynamic>[
  'Linh Tinh',
  'Thiên Tướng',
  'Thiên Lương',
  'Thiên Đồng',
  'Văn Xương',
  'Thiên Cơ',
  'Hỏa Tinh',
  'Thiên Tướng',
  'Thiên Lương',
  'Thiên Đồng',
  'Văn Xương',
  'Thiên Cơ',
];

const List<dynamic> THIEN_KHOI = <dynamic>[1, 0, 11, 11, 1, 0, 1, 6, 3, 3];

const List<dynamic> THIEN_MA_BY_GROUP = <dynamic>[2, 11, 8, 5];

const List<dynamic> THIEN_PHUC = <dynamic>[9, 8, 0, 11, 3, 2, 6, 5, 6, 5];

const List<dynamic> THIEN_QUAN = <dynamic>[7, 4, 5, 2, 3, 9, 11, 9, 10, 6];

const List<dynamic> THIEN_TRU = <dynamic>[5, 6, 0, 5, 6, 8, 2, 6, 9, 10];

const List<dynamic> THIEN_VIET = <dynamic>[7, 8, 9, 9, 7, 8, 7, 2, 5, 5];

const List<dynamic> TIEU_HAN_START = <dynamic>[10, 7, 4, 1];

const Map<String, dynamic> TRUONG_SINH_START = <String, dynamic>{'Thủy': 8, 'Thổ': 8, 'Mộc': 11, 'Kim': 5, 'Hỏa': 2};

const List<dynamic> TU_HOA = <dynamic>[
  <dynamic>['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
  <dynamic>['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
  <dynamic>['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
  <dynamic>['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
  <dynamic>['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
  <dynamic>['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
  <dynamic>['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
  <dynamic>['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
  <dynamic>['Thiên Lương', 'Tử Vi', 'Thiên Phủ', 'Vũ Khúc'],
  <dynamic>['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
];

const List<dynamic> VAN_TINH = <dynamic>[5, 6, 8, 9, 8, 9, 11, 0, 2, 3];

const List<dynamic> VONG_BAC_SI = <dynamic>[
  'Bác Sĩ',
  'Lực Sĩ',
  'Thanh Long',
  'Tiểu Hao',
  'Tướng Quân',
  'Tấu Thư',
  'Phi Liêm',
  'Hỷ Thần',
  'Bệnh Phù',
  'Đại Hao',
  'Phục Binh',
  'Quan Phủ',
];

const List<dynamic> VONG_THAI_TUE = <dynamic>[
  'Thái Tuế',
  'Thiếu Dương',
  'Tang Môn',
  'Thiếu Âm',
  'Quan Phù',
  'Tử Phù',
  'Tuế Phá',
  'Long Đức',
  'Bạch Hổ',
  'Phúc Đức',
  'Điếu Khách',
  'Trực Phù',
];

const List<dynamic> VONG_TRUONG_SINH = <dynamic>[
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
