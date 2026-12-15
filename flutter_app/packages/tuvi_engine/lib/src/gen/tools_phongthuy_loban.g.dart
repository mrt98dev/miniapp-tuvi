// SINH TỰ ĐỘNG từ backend/src/tools/phongthuy/loban.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const List<dynamic> PRESETS = <dynamic>[
  <String, dynamic>{'label': 'Cửa chính (rộng)', 'ruler': '52.2', 'cm': 127},
  <String, dynamic>{'label': 'Cửa chính (cao)', 'ruler': '52.2', 'cm': 235},
  <String, dynamic>{'label': 'Cửa sổ', 'ruler': '52.2', 'cm': 110},
  <String, dynamic>{'label': 'Bàn thờ (rộng)', 'ruler': '38.8', 'cm': 127},
  <String, dynamic>{'label': 'Bàn thờ (cao)', 'ruler': '38.8', 'cm': 127},
  <String, dynamic>{'label': 'Giường đôi', 'ruler': '42.9', 'cm': 155},
  <String, dynamic>{'label': 'Bậc tam cấp', 'ruler': '42.9', 'cm': 17},
];

const Map<String, dynamic> RULERS = <String, dynamic>{
  '52.2': <String, dynamic>{
    'id': '52.2',
    'length': 52.2,
    'title': 'Thước 52,2 cm — thông thủy',
    'use': 'Đo khoảng rỗng thông thoáng: lọt lòng cửa đi, cửa sổ, ô thoáng, giếng trời.',
    'cung': <dynamic>[
      <String, dynamic>{
        'name': 'Quý Nhân',
        'good': true,
        'meaning': 'Gia đạo thịnh vượng, làm ăn phát đạt, được quý nhân giúp đỡ.',
        'subs': <dynamic>['Quyền lộc', 'Trung tín', 'Tác quan', 'Phát đạt', 'Thông minh'],
      },
      <String, dynamic>{
        'name': 'Hiểm Họa',
        'good': false,
        'meaning': 'Dễ gặp tai họa, hao tán tiền của, con cháu bất hiếu.',
        'subs': <dynamic>['Án thành', 'Hỗn nhân', 'Thất hiếu', 'Tai họa', 'Trường bệnh'],
      },
      <String, dynamic>{
        'name': 'Thiên Tai',
        'good': false,
        'meaning': 'Ốm đau, mất mát, gia đạo bất an.',
        'subs': <dynamic>['Hoàn tử', 'Quan tài', 'Thân tàn', 'Thất tài', 'Hệ quả'],
      },
      <String, dynamic>{
        'name': 'Thiên Tài',
        'good': true,
        'meaning': 'Được trời ban lộc, con cái hiếu thảo, may mắn tài chính.',
        'subs': <dynamic>['Thi thơ', 'Văn học', 'Thanh quý', 'Tác lộc', 'Thiên lộc'],
      },
      <String, dynamic>{
        'name': 'Nhân Lộc',
        'good': true,
        'meaning': 'Gia đình sung túc, công danh thuận lợi, con cái học giỏi.',
        'subs': <dynamic>['Trí tồn', 'Phú quý', 'Tiến bửu', 'Thập thiện', 'Văn chương'],
      },
      <String, dynamic>{
        'name': 'Cô Độc',
        'good': false,
        'meaning': 'Hao người, chia ly, cô đơn, con cái không nên người.',
        'subs': <dynamic>['Bạc nghịch', 'Vô vọng', 'Ly tán', 'Tửu thục', 'Dâm dục'],
      },
      <String, dynamic>{
        'name': 'Thiên Tặc',
        'good': false,
        'meaning': 'Đề phòng trộm cắp, bệnh tật, tai bay vạ gió.',
        'subs': <dynamic>['Phong bệnh', 'Chiêu ôn', 'Ôn tài', 'Ngục tù', 'Quan tài'],
      },
      <String, dynamic>{
        'name': 'Tể Tướng',
        'good': true,
        'meaning': 'Hanh thông mọi mặt, sinh con quý tử, tài lộc dồi dào.',
        'subs': <dynamic>['Đại tài', 'Thi thơ', 'Hoạch tài', 'Hiếu tử', 'Quý nhân'],
      },
    ],
  },
  '42.9': <String, dynamic>{
    'id': '42.9',
    'length': 42.9,
    'title': 'Thước 42,9 cm — dương trạch',
    'use': 'Đo khối xây dựng đặc: bếp, bệ, bậc tam cấp, chiều cao móng, khung nhà.',
    'cung': <dynamic>[
      <String, dynamic>{
        'name': 'Tài',
        'good': true,
        'meaning': 'Tài lộc, may mắn về tiền bạc.',
        'subs': <dynamic>['Tài đức', 'Bảo khố', 'Lục hợp', 'Nghênh phúc'],
      },
      <String, dynamic>{
        'name': 'Bệnh',
        'good': false,
        'meaning': 'Ốm đau, bệnh tật, công việc trắc trở.',
        'subs': <dynamic>['Thoái tài', 'Công sự', 'Lao chấp', 'Cô quả'],
      },
      <String, dynamic>{
        'name': 'Ly',
        'good': false,
        'meaning': 'Chia ly, mất mát, gia đình xa cách.',
        'subs': <dynamic>['Trường khố', 'Kiếp tài', 'Quan quỷ', 'Thất thoát'],
      },
      <String, dynamic>{
        'name': 'Nghĩa',
        'good': true,
        'meaning': 'Hòa thuận, thêm người, có con quý.',
        'subs': <dynamic>['Thêm đinh', 'Ích lợi', 'Quý tử', 'Đại cát'],
      },
      <String, dynamic>{
        'name': 'Quan',
        'good': true,
        'meaning': 'Thăng tiến công danh, may mắn thi cử.',
        'subs': <dynamic>['Thuận khoa', 'Hoạch tài', 'Tấn ích', 'Phú quý'],
      },
      <String, dynamic>{
        'name': 'Kiếp',
        'good': false,
        'meaning': 'Tai nạn, mất của, chia lìa.',
        'subs': <dynamic>['Tử biệt', 'Thoái khẩu', 'Ly hương', 'Tài thất'],
      },
      <String, dynamic>{
        'name': 'Hại',
        'good': false,
        'meaning': 'Tai họa, thị phi, bệnh tật.',
        'subs': <dynamic>['Tai chí', 'Tử tuyệt', 'Bệnh lâm', 'Khẩu thiệt'],
      },
      <String, dynamic>{
        'name': 'Bản',
        'good': true,
        'meaning': 'Bền vững, tiền bạc đến, đỗ đạt hưng vượng.',
        'subs': <dynamic>['Tài chí', 'Đăng khoa', 'Tiến bảo', 'Hưng vượng'],
      },
    ],
  },
  '38.8': <String, dynamic>{
    'id': '38.8',
    'length': 38.8,
    'title': 'Thước 38,8 cm — âm phần',
    'use': 'Đo đồ nội thất và đồ thờ: bàn thờ, tủ thờ, bài vị, mồ mả.',
    'cung': <dynamic>[
      <String, dynamic>{
        'name': 'Đinh',
        'good': true,
        'meaning': 'Thêm người, con cái đỗ đạt, tài vượng.',
        'subs': <dynamic>['Phúc tinh', 'Đỗ đạt', 'Tài vượng', 'Đăng khoa'],
      },
      <String, dynamic>{
        'name': 'Hại',
        'good': false,
        'meaning': 'Thị phi, bệnh tật, tai họa.',
        'subs': <dynamic>['Khẩu thiệt', 'Lâm bệnh', 'Tử tuyệt', 'Tai chí'],
      },
      <String, dynamic>{
        'name': 'Vượng',
        'good': true,
        'meaning': 'Hưng vượng, nhiều hỷ sự, thêm phúc.',
        'subs': <dynamic>['Thiên đức', 'Hỷ sự', 'Tiến bảo', 'Thêm phúc'],
      },
      <String, dynamic>{
        'name': 'Khổ',
        'good': false,
        'meaning': 'Hao tài, khổ sở, không người nối dõi.',
        'subs': <dynamic>['Thất thoát', 'Quan quỷ', 'Kiếp tài', 'Vô tự'],
      },
      <String, dynamic>{
        'name': 'Nghĩa',
        'good': true,
        'meaning': 'Đại cát, tài vượng, lợi ích lâu dài.',
        'subs': <dynamic>['Đại cát', 'Tài vượng', 'Lợi ích', 'Thiên khố'],
      },
      <String, dynamic>{
        'name': 'Quan',
        'good': true,
        'meaning': 'Phú quý, tài lộc, khoa cử thuận lợi.',
        'subs': <dynamic>['Phú quý', 'Tiến bảo', 'Tài lộc', 'Thuận khoa'],
      },
      <String, dynamic>{
        'name': 'Tử',
        'good': false,
        'meaning': 'Ly hương, tử biệt, mất mát.',
        'subs': <dynamic>['Ly hương', 'Tử biệt', 'Thoát đinh', 'Thất tài'],
      },
      <String, dynamic>{
        'name': 'Hưng',
        'good': true,
        'meaning': 'Đăng khoa, sinh quý tử, hưng thịnh.',
        'subs': <dynamic>['Đăng khoa', 'Quý tử', 'Thêm đinh', 'Hưng vượng'],
      },
      <String, dynamic>{
        'name': 'Thất',
        'good': false,
        'meaning': 'Cô quả, lao lý, thất thoát tiền bạc.',
        'subs': <dynamic>['Cô quả', 'Lao chấp', 'Công sự', 'Thoái tài'],
      },
      <String, dynamic>{
        'name': 'Tài',
        'good': true,
        'meaning': 'Đón phúc, lục hợp, tiền của dồi dào.',
        'subs': <dynamic>['Nghênh phúc', 'Lục hợp', 'Tiến bảo', 'Tài đức'],
      },
    ],
  },
};
