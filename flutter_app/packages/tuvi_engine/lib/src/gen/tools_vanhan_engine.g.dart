// SINH TỰ ĐỘNG từ backend/src/tools/vanhan/engine.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> HAN_INFO = <String, dynamic>{
  'Huỳnh Tuyền': <String, dynamic>{
    'name': 'Huỳnh Tuyền',
    'level': 'xau',
    'label': 'Hạn nặng',
    'effect': 'Dân gian dặn chú ý sức khỏe, bệnh cũ dễ tái phát.',
    'advice': 'Khám sức khỏe định kỳ, không chủ quan với triệu chứng kéo dài, tránh làm việc quá sức.',
  },
  'Tam Kheo': <String, dynamic>{
    'name': 'Tam Kheo',
    'level': 'trung',
    'label': 'Hạn nhẹ',
    'effect': 'Liên quan tay chân, xương khớp, dễ va quẹt nhỏ.',
    'advice': 'Cẩn thận khi chơi thể thao, leo trèo, đi đường trơn; khởi động kỹ trước khi vận động.',
  },
  'Ngũ Mộ': <String, dynamic>{
    'name': 'Ngũ Mộ',
    'level': 'trung',
    'label': 'Hạn vừa',
    'effect': 'Dễ hao tài vì chuyện vặt, mất đồ, chi phí phát sinh.',
    'advice': 'Cất giữ giấy tờ, tài sản gọn gàng; ghi chép chi tiêu, tránh mua sắm bốc đồng.',
  },
  'Thiên Tinh': <String, dynamic>{
    'name': 'Thiên Tinh',
    'level': 'trung',
    'label': 'Hạn vừa',
    'effect': 'Dễ vướng thị phi, tranh chấp, bị hiểu lầm.',
    'advice': 'Làm việc có văn bản rõ ràng, tránh chuyện người khác, giữ chữ tín.',
  },
  'Toán Tận': <String, dynamic>{
    'name': 'Toán Tận',
    'level': 'xau',
    'label': 'Hạn khá nặng',
    'effect': 'Còn gọi Tán Tận; dân gian gắn với hao tổn tiền của, sức lực.',
    'advice': 'Không dồn hết vốn vào một chỗ, giữ khoản dự phòng, nghỉ ngơi điều độ.',
  },
  'Thiên La': <String, dynamic>{
    'name': 'Thiên La',
    'level': 'trung',
    'label': 'Hạn vừa',
    'effect': 'Tâm lý dễ bồn chồn, chuyện nhà lấn cấn, việc hay bị chậm.',
    'advice': 'Sắp xếp kế hoạch có dư thời gian, chia sẻ với người thân, giữ nếp sinh hoạt đều.',
  },
  'Địa Võng': <String, dynamic>{
    'name': 'Địa Võng',
    'level': 'trung',
    'label': 'Hạn vừa',
    'effect': 'Dễ gặp rắc rối giấy tờ, tai tiếng, chuyện pháp lý.',
    'advice': 'Tuân thủ quy định, kiểm tra kỹ thủ tục, tránh làm ăn mập mờ.',
  },
  'Diêm Vương': <String, dynamic>{
    'name': 'Diêm Vương',
    'level': 'xau',
    'label': 'Hạn khá nặng',
    'effect': 'Dân gian dặn để ý sức khỏe người lớn tuổi trong nhà, tin xa.',
    'advice': 'Quan tâm, thăm hỏi ông bà cha mẹ; bản thân giữ sức khỏe, tránh đi đêm một mình.',
  },
};

const List<dynamic> HAN_NAM = <dynamic>[
  'Tam Kheo',
  'Ngũ Mộ',
  'Thiên Tinh',
  'Toán Tận',
  'Thiên La',
  'Địa Võng',
  'Diêm Vương',
  'Huỳnh Tuyền',
];

const List<dynamic> HAN_NU = <dynamic>[
  'Thiên Tinh',
  'Ngũ Mộ',
  'Tam Kheo',
  'Huỳnh Tuyền',
  'Diêm Vương',
  'Địa Võng',
  'Thiên La',
  'Toán Tận',
];

const List<dynamic> HOANG_OC = <dynamic>['Nhất Cát', 'Nhì Nghi', 'Tam Địa Sát', 'Tứ Tấn Tài', 'Ngũ Thọ Tử', 'Lục Hoang Ốc'];

const Map<String, dynamic> SAO_INFO = <String, dynamic>{
  'La Hầu': <String, dynamic>{
    'name': 'La Hầu',
    'level': 'xau',
    'label': 'Hung tinh',
    'effect': 'Dân gian xem là sao dễ kéo theo chuyện thị phi, giấy tờ, va chạm lời nói; nam giới thường được dặn kỹ hơn.',
    'advice': 'Giữ lời ăn tiếng nói, đọc kỹ hợp đồng, tránh đứng ra bảo lãnh; chú ý tai, mắt, đường hô hấp.',
    'watchMonths': <dynamic>[1, 7],
    'watchNote': 'tháng Giêng và tháng Bảy',
    'cung': <String, dynamic>{'ngay': 8, 'nen': 9, 'huong': 'chính Bắc'},
  },
  'Thổ Tú': <String, dynamic>{
    'name': 'Thổ Tú',
    'level': 'trung',
    'label': 'Trung tinh',
    'effect': 'Năm dễ có chuyện vặt trong nhà, tiểu nhân quấy nhiễu, đi xa không thật thuận.',
    'advice': 'Chọn người cộng sự cẩn thận, hạn chế chuyến đi gấp, giữ hòa khí với hàng xóm, người làm.',
    'watchMonths': <dynamic>[4, 8],
    'watchNote': 'tháng Tư và tháng Tám',
    'cung': <String, dynamic>{'ngay': 19, 'nen': 5, 'huong': 'chính Tây'},
  },
  'Thủy Diệu': <String, dynamic>{
    'name': 'Thủy Diệu',
    'level': 'trung',
    'label': 'Trung tinh (tốt xấu đan xen)',
    'effect': 'Có lộc về giao thương, đi lại; nhưng dễ lời ra tiếng vào, nên dè chừng sông nước.',
    'advice': 'Tận dụng cơ hội buôn bán nhỏ, nói ít làm nhiều; đi sông nước, bơi lội nên có người đi cùng.',
    'watchMonths': <dynamic>[4, 8],
    'watchNote': 'tháng Tư và tháng Tám',
    'cung': <String, dynamic>{'ngay': 21, 'nen': 7, 'huong': 'chính Bắc'},
  },
  'Thái Bạch': <String, dynamic>{
    'name': 'Thái Bạch',
    'level': 'xau',
    'label': 'Hung tinh (về tiền bạc)',
    'effect': 'Dân gian gắn với hao tài, chi tiêu ngoài dự tính, việc làm ăn dễ gặp trục trặc.',
    'advice': 'Lập quỹ dự phòng, tránh đầu tư theo phong trào, không cho vay khoản lớn; giữ gìn sức khỏe tiêu hóa.',
    'watchMonths': <dynamic>[5],
    'watchNote': 'tháng Năm',
    'cung': <String, dynamic>{'ngay': 15, 'nen': 8, 'huong': 'chính Tây'},
  },
  'Thái Dương': <String, dynamic>{
    'name': 'Thái Dương',
    'level': 'tot',
    'label': 'Cát tinh',
    'effect': 'Sao sáng, chủ thăng tiến, được quý nhân để ý; với nam giới càng thuận, nữ giới cũng có lộc nhưng nên giữ sức.',
    'advice': 'Mạnh dạn đề xuất, nhận việc mới, mở rộng quan hệ; nữ giới cân bằng công việc với nghỉ ngơi.',
    'watchMonths': <dynamic>[6, 10],
    'watchNote': 'tháng Sáu và tháng Mười là lúc vượng nhất',
    'cung': <String, dynamic>{'ngay': 27, 'nen': 12, 'huong': 'chính Đông'},
  },
  'Vân Hán': <String, dynamic>{
    'name': 'Vân Hán',
    'level': 'trung',
    'label': 'Trung tinh (hơi xấu)',
    'effect': 'Còn gọi Vân Hớn. Dễ nóng nảy, va chạm, chuyện giấy tờ pháp lý; tài lộc không lớn nhưng ít mất mát nếu giữ bình tĩnh.',
    'advice': 'Kiềm chế cảm xúc, tránh tranh cãi; lái xe cẩn thận, chú ý an toàn điện, lửa trong nhà.',
    'watchMonths': <dynamic>[2, 8],
    'watchNote': 'tháng Hai và tháng Tám',
    'cung': <String, dynamic>{'ngay': 29, 'nen': 15, 'huong': 'chính Nam'},
  },
  'Kế Đô': <String, dynamic>{
    'name': 'Kế Đô',
    'level': 'xau',
    'label': 'Hung tinh',
    'effect': 'Theo dân gian, năm có nhiều điều phiền lòng, chuyện gia đạo, hao tài; nữ giới thường được dặn kỹ hơn.',
    'advice': 'Dành thời gian cho gia đình, giữ sức khỏe tinh thần, tránh quyết định tài chính lớn khi đang bực bội.',
    'watchMonths': <dynamic>[3, 9],
    'watchNote': 'tháng Ba và tháng Chín',
    'cung': <String, dynamic>{'ngay': 18, 'nen': 21, 'huong': 'chính Tây'},
  },
  'Thái Âm': <String, dynamic>{
    'name': 'Thái Âm',
    'level': 'tot',
    'label': 'Cát tinh',
    'effect': 'Chủ về tài lộc, danh tiếng, tình cảm êm ấm; nữ giới hợp sao này hơn.',
    'advice': 'Thích hợp tích lũy, mua sắm tài sản, vun vén gia đình; nữ giới chú ý sức khỏe sinh sản.',
    'watchMonths': <dynamic>[9, 11],
    'watchNote': 'tháng Chín thuận lợi, tháng Mười một nên giữ sức',
    'cung': <String, dynamic>{'ngay': 26, 'nen': 7, 'huong': 'chính Tây'},
  },
  'Mộc Đức': <String, dynamic>{
    'name': 'Mộc Đức',
    'level': 'tot',
    'label': 'Cát tinh',
    'effect': 'Sao lành, thuận cho hỷ sự, học hành, các mối quan hệ; công việc tiến triển đều.',
    'advice': 'Hợp cưới hỏi, học thêm, mở rộng mối quan hệ; giữ gìn mắt và máu huyết, tránh thức khuya kéo dài.',
    'watchMonths': <dynamic>[10, 12],
    'watchNote': 'tháng Mười và tháng Chạp là lúc tốt',
    'cung': <String, dynamic>{'ngay': 25, 'nen': 20, 'huong': 'chính Đông'},
  },
};

const List<dynamic> SAO_NAM = <dynamic>[
  'Mộc Đức',
  'La Hầu',
  'Thổ Tú',
  'Thủy Diệu',
  'Thái Bạch',
  'Thái Dương',
  'Vân Hán',
  'Kế Đô',
  'Thái Âm',
];

const List<dynamic> SAO_NU = <dynamic>[
  'Thủy Diệu',
  'Kế Đô',
  'Vân Hán',
  'Mộc Đức',
  'Thái Âm',
  'Thổ Tú',
  'La Hầu',
  'Thái Dương',
  'Thái Bạch',
];

const List<dynamic> TAM_TAI_START = <dynamic>[2, 11, 8, 5];
