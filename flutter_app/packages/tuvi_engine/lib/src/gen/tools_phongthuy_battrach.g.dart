// SINH TỰ ĐỘNG từ backend/src/tools/phongthuy/battrach.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> CUNG = <String, dynamic>{
  '1': <String, dynamic>{
    'so': 1,
    'name': 'Khảm',
    'quai': '☵',
    'dir': 'Bắc',
    'hanh': 'Thủy',
    'stars': <dynamic>['Đông Nam', 'Đông', 'Nam', 'Bắc', 'Tây', 'Tây Bắc', 'Đông Bắc', 'Tây Nam'],
    'group': 'Đông tứ mệnh',
  },
  '2': <String, dynamic>{
    'so': 2,
    'name': 'Khôn',
    'quai': '☷',
    'dir': 'Tây Nam',
    'hanh': 'Thổ',
    'stars': <dynamic>['Đông Bắc', 'Tây', 'Tây Bắc', 'Tây Nam', 'Đông', 'Nam', 'Đông Nam', 'Bắc'],
    'group': 'Tây tứ mệnh',
  },
  '3': <String, dynamic>{
    'so': 3,
    'name': 'Chấn',
    'quai': '☳',
    'dir': 'Đông',
    'hanh': 'Mộc',
    'stars': <dynamic>['Nam', 'Bắc', 'Đông Nam', 'Đông', 'Tây Nam', 'Đông Bắc', 'Tây Bắc', 'Tây'],
    'group': 'Đông tứ mệnh',
  },
  '4': <String, dynamic>{
    'so': 4,
    'name': 'Tốn',
    'quai': '☴',
    'dir': 'Đông Nam',
    'hanh': 'Mộc',
    'stars': <dynamic>['Bắc', 'Nam', 'Đông', 'Đông Nam', 'Tây Bắc', 'Tây', 'Tây Nam', 'Đông Bắc'],
    'group': 'Đông tứ mệnh',
  },
  '6': <String, dynamic>{
    'so': 6,
    'name': 'Càn',
    'quai': '☰',
    'dir': 'Tây Bắc',
    'hanh': 'Kim',
    'stars': <dynamic>['Tây', 'Đông Bắc', 'Tây Nam', 'Tây Bắc', 'Đông Nam', 'Bắc', 'Đông', 'Nam'],
    'group': 'Tây tứ mệnh',
  },
  '7': <String, dynamic>{
    'so': 7,
    'name': 'Đoài',
    'quai': '☱',
    'dir': 'Tây',
    'hanh': 'Kim',
    'stars': <dynamic>['Tây Bắc', 'Tây Nam', 'Đông Bắc', 'Tây', 'Bắc', 'Đông Nam', 'Nam', 'Đông'],
    'group': 'Tây tứ mệnh',
  },
  '8': <String, dynamic>{
    'so': 8,
    'name': 'Cấn',
    'quai': '☶',
    'dir': 'Đông Bắc',
    'hanh': 'Thổ',
    'stars': <dynamic>['Tây Nam', 'Tây Bắc', 'Tây', 'Đông Bắc', 'Nam', 'Đông', 'Bắc', 'Đông Nam'],
    'group': 'Tây tứ mệnh',
  },
  '9': <String, dynamic>{
    'so': 9,
    'name': 'Ly',
    'quai': '☲',
    'dir': 'Nam',
    'hanh': 'Hỏa',
    'stars': <dynamic>['Đông', 'Đông Nam', 'Bắc', 'Nam', 'Đông Bắc', 'Tây Nam', 'Tây', 'Tây Bắc'],
    'group': 'Đông tứ mệnh',
  },
};

const List<dynamic> DIRS = <dynamic>['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];

const Map<String, dynamic> DIR_ANGLE = <String, dynamic>{
  'Bắc': 0,
  'Đông Bắc': 45,
  'Đông': 90,
  'Đông Nam': 135,
  'Nam': 180,
  'Tây Nam': 225,
  'Tây': 270,
  'Tây Bắc': 315,
};

const Map<String, dynamic> STARS = <String, dynamic>{
  'sinh-khi': <String, dynamic>{
    'name': 'Sinh Khí',
    'good': true,
    'rank': 1,
    'meaning': 'Hướng tốt nhất: thu hút tài lộc, danh tiếng, sức sống dồi dào. Hợp cửa chính, hướng nhà, bàn làm việc.',
  },
  'thien-y': <String, dynamic>{
    'name': 'Thiên Y',
    'good': true,
    'rank': 2,
    'meaning': 'Cải thiện sức khỏe, được quý nhân phù trợ, gia đạo bình an. Hợp đầu giường, hướng bếp.',
  },
  'dien-nien': <String, dynamic>{
    'name': 'Diên Niên',
    'good': true,
    'rank': 3,
    'meaning': 'Củng cố các mối quan hệ, hôn nhân, gia đình hòa thuận, tuổi thọ. Hợp phòng ngủ vợ chồng.',
  },
  'phuc-vi': <String, dynamic>{
    'name': 'Phục Vị',
    'good': true,
    'rank': 4,
    'meaning': 'Bình yên, vững vàng, tăng sức mạnh tinh thần, hợp học tập, thi cử, thờ cúng.',
  },
  'hoa-hai': <String, dynamic>{
    'name': 'Họa Hại',
    'good': false,
    'rank': 5,
    'meaning': 'Dễ gặp thị phi, thất bại nhỏ, chuyện không may. Mức xấu nhẹ nhất.',
  },
  'luc-sat': <String, dynamic>{
    'name': 'Lục Sát',
    'good': false,
    'rank': 6,
    'meaning': 'Xáo trộn tình cảm, kiện tụng, tai nạn vặt, mâu thuẫn trong nhà.',
  },
  'ngu-quy': <String, dynamic>{
    'name': 'Ngũ Quỷ',
    'good': false,
    'rank': 7,
    'meaning': 'Mất việc, hỏa hoạn, cãi vã, hao tài. Nên tránh đặt cửa, giường ở hướng này.',
  },
  'tuyet-menh': <String, dynamic>{
    'name': 'Tuyệt Mệnh',
    'good': false,
    'rank': 8,
    'meaning': 'Hướng xấu nhất: bệnh tật, phá sản, chia ly. Hợp đặt nhà vệ sinh, kho để "trấn" hướng xấu.',
  },
};

const List<dynamic> STAR_ORDER = <dynamic>[
  'sinh-khi',
  'thien-y',
  'dien-nien',
  'phuc-vi',
  'hoa-hai',
  'luc-sat',
  'ngu-quy',
  'tuyet-menh',
];
