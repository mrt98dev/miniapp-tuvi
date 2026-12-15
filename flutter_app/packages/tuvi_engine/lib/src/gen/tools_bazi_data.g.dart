// SINH TỰ ĐỘNG từ backend/src/tools/bazi/data.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const List<dynamic> CAN_INFO = <dynamic>[
  <String, dynamic>{
    'image': 'Cây đại thụ',
    'text': 'Thẳng thắn, có chí vươn lên, thích dẫn dắt và bảo vệ người khác. Cần học cách mềm dẻo khi hoàn cảnh thay đổi.',
  },
  <String, dynamic>{
    'image': 'Hoa cỏ, dây leo',
    'text': 'Mềm mại, khéo thích nghi, giỏi kết nối. Sức bền đến từ sự kiên nhẫn hơn là đối đầu trực diện.',
  },
  <String, dynamic>{
    'image': 'Mặt trời',
    'text': 'Nhiệt tình, cởi mở, thích lan tỏa năng lượng. Dễ truyền cảm hứng nhưng nên giữ nhịp để không cạn sức.',
  },
  <String, dynamic>{
    'image': 'Ngọn đèn, ánh nến',
    'text': 'Tinh tế, chu đáo, soi sáng cho người gần mình. Nội tâm sâu, cần môi trường ổn định để phát huy.',
  },
  <String, dynamic>{
    'image': 'Núi lớn, đất dày',
    'text': 'Vững vàng, đáng tin, chịu được áp lực. Đôi khi chậm thay đổi — nên chủ động cập nhật cái mới.',
  },
  <String, dynamic>{
    'image': 'Đất ruộng vườn',
    'text': 'Bao dung, thực tế, giỏi nuôi dưỡng và vun đắp. Nên đặt ranh giới để không ôm việc của người khác.',
  },
  <String, dynamic>{
    'image': 'Kim loại thô, đao kiếm',
    'text': 'Quyết đoán, trọng nghĩa, hành động nhanh. Rèn luyện qua thử thách sẽ càng sắc bén.',
  },
  <String, dynamic>{
    'image': 'Trang sức, kim loại quý',
    'text': 'Tinh tế, có gu, coi trọng hình ảnh và chuẩn mực. Nhạy cảm với lời phê bình — học cách tiếp nhận nhẹ nhàng.',
  },
  <String, dynamic>{
    'image': 'Sông lớn, biển cả',
    'text': 'Năng động, thông minh, thích khám phá. Cần định hướng rõ để năng lượng không bị phân tán.',
  },
  <String, dynamic>{
    'image': 'Mưa móc, sương',
    'text': 'Nhạy bén, giàu trực giác, thấm sâu và bền bỉ. Hợp công việc cần sự tỉ mỉ, lắng nghe.',
  },
];

const List<dynamic> CHI_INFO = <dynamic>[
  'Tý — Thủy dương, giữa mùa đông; linh hoạt, nhanh nhạy, giỏi xoay xở.',
  'Sửu — Thổ ẩm, cuối đông; kho chứa Kim–Thủy, bền bỉ và tích lũy.',
  'Dần — Mộc dương, đầu xuân; khí sinh trưởng mạnh, chủ động mở đầu.',
  'Mão — Mộc âm, giữa xuân; mềm mại, hòa nhã, giàu thẩm mỹ.',
  'Thìn — Thổ ẩm, cuối xuân; kho chứa Thủy, nhiều biến hóa.',
  'Tỵ — Hỏa âm, đầu hạ; sáng suốt, tính toán, nhiệt huyết ẩn bên trong.',
  'Ngọ — Hỏa dương, giữa hạ; nhiệt tình, bộc trực, thích tự do.',
  'Mùi — Thổ khô, cuối hạ; kho chứa Mộc, ôn hòa và giàu tình cảm.',
  'Thân — Kim dương, đầu thu; nhanh trí, thực tế, giỏi kỹ thuật.',
  'Dậu — Kim âm, giữa thu; chỉn chu, kỷ luật, coi trọng chi tiết.',
  'Tuất — Thổ khô, cuối thu; kho chứa Hỏa, trung thành và có nguyên tắc.',
  'Hợi — Thủy âm, đầu đông; bao dung, sâu sắc, giàu trí tưởng tượng.',
];

const String DISCLAIMER = 'Bát tự là một hệ tri thức truyền thống để tự chiêm nghiệm, không phải dự báo chắc chắn. Mọi quyết định quan trọng về sức khỏe, tài chính, pháp lý nên dựa trên thông tin thực tế và ý kiến chuyên gia.';

const Map<String, dynamic> GROUP_INFO = <String, dynamic>{
  'Tỷ Kiếp': 'bản thân, anh em, bạn bè, sự tự chủ',
  'Thực Thương': 'tài năng, sáng tạo, cách thể hiện, con cái (với nữ)',
  'Tài': 'tiền bạc, tài sản, vợ (với nam), khả năng quản lý',
  'Quan Sát': 'công danh, kỷ luật, áp lực, chồng (với nữ)',
  'Ấn': 'học vấn, sự hỗ trợ, cha mẹ, quý nhân, sức khỏe tinh thần',
};

const Map<String, dynamic> HANH_INFO = <String, dynamic>{
  'Mộc': <String, dynamic>{
    'colors': 'xanh lá, xanh rêu',
    'direction': 'Đông, Đông Nam',
    'numbers': '3, 8',
    'season': 'mùa xuân',
    'organs': 'gan, mật, gân cơ, mắt',
    'careers': 'giáo dục, xuất bản, thiết kế, nông – lâm nghiệp, dược thảo, thời trang vải sợi, nội thất gỗ, phát triển cộng đồng',
    'habits': 'trồng cây, đi bộ trong công viên, đọc sách, đồ gỗ tự nhiên',
    'nature': 'sinh sôi, nhân hậu, vươn lên',
  },
  'Hỏa': <String, dynamic>{
    'colors': 'đỏ, hồng, cam, tím',
    'direction': 'Nam',
    'numbers': '2, 7',
    'season': 'mùa hạ',
    'organs': 'tim, mạch máu, ruột non',
    'careers': 'truyền thông, quảng cáo, giải trí, ẩm thực, điện – năng lượng, công nghệ hiển thị, làm đẹp, diễn thuyết',
    'habits': 'đón nắng sáng, vận động cường độ vừa, ánh sáng ấm trong nhà',
    'nature': 'nhiệt huyết, sáng sủa, lan tỏa',
  },
  'Thổ': <String, dynamic>{
    'colors': 'vàng đất, nâu, be',
    'direction': 'Trung tâm, Đông Bắc, Tây Nam',
    'numbers': '5, 0',
    'season': 'giao mùa (cuối mỗi mùa)',
    'organs': 'dạ dày, lá lách, hệ tiêu hóa',
    'careers': 'bất động sản, xây dựng, nông nghiệp, kho vận, quản trị nhân sự, tư vấn, bảo hiểm, gốm sứ',
    'habits': 'ăn uống đúng giờ, làm vườn, đồ gốm, sắp xếp nhà cửa gọn gàng',
    'nature': 'ổn định, tin cậy, bao dung',
  },
  'Kim': <String, dynamic>{
    'colors': 'trắng, xám, bạc, ánh kim',
    'direction': 'Tây, Tây Bắc',
    'numbers': '4, 9',
    'season': 'mùa thu',
    'organs': 'phổi, đại tràng, da, hô hấp',
    'careers': 'tài chính – ngân hàng, cơ khí, kỹ thuật, luật, kiểm toán, trang sức, công nghệ phần cứng, quân đội – an ninh',
    'habits': 'tập thở, giữ không gian thông thoáng, kỷ luật thời gian biểu',
    'nature': 'quyết đoán, chính trực, rõ ràng',
  },
  'Thủy': <String, dynamic>{
    'colors': 'đen, xanh dương, xanh navy',
    'direction': 'Bắc',
    'numbers': '1, 6',
    'season': 'mùa đông',
    'organs': 'thận, bàng quang, hệ nội tiết, xương khớp',
    'careers': 'logistics, du lịch, thương mại, công nghệ thông tin, nghiên cứu, truyền thông số, thủy sản, đồ uống, tư vấn tâm lý',
    'habits': 'uống đủ nước, bơi lội, thiền, ngủ đủ giấc',
    'nature': 'linh hoạt, thông tuệ, thích nghi',
  },
};

const Map<String, dynamic> NAP_AM_INFO = <String, dynamic>{
  'Hải Trung Kim': 'Vàng dưới đáy biển — tiềm năng lớn nhưng cần thời gian và môi trường phù hợp để lộ diện.',
  'Lư Trung Hỏa': 'Lửa trong lò — nhiệt huyết được nuôi dưỡng bền bỉ, mạnh khi có mục tiêu rõ ràng.',
  'Đại Lâm Mộc': 'Gỗ rừng lớn — sức sống mạnh, thích không gian rộng và tầm nhìn dài hạn.',
  'Lộ Bàng Thổ': 'Đất ven đường — thực tế, chịu khó, góp sức âm thầm cho người khác.',
  'Kiếm Phong Kim': 'Vàng mũi kiếm — sắc sảo, quyết đoán, cần rèn luyện để thành bản lĩnh.',
  'Sơn Đầu Hỏa': 'Lửa trên núi — nổi bật, lan tỏa xa, cần giữ nhịp để không bùng rồi tắt.',
  'Giản Hạ Thủy': 'Nước khe suối — trong trẻo, khéo léo, tiến từng bước nhỏ mà bền.',
  'Thành Đầu Thổ': 'Đất tường thành — vững chãi, có trách nhiệm, thích bảo vệ tập thể.',
  'Bạch Lạp Kim': 'Vàng chân đèn — tinh tế, cần được "nung" qua trải nghiệm để sáng giá.',
  'Dương Liễu Mộc': 'Gỗ cây dương liễu — mềm mại, uyển chuyển, giàu cảm xúc nghệ thuật.',
  'Tuyền Trung Thủy': 'Nước giữa dòng suối — tư duy mạch lạc, nguồn ý tưởng dồi dào.',
  'Ốc Thượng Thổ': 'Đất trên mái nhà — che chở gia đình, coi trọng sự an toàn.',
  'Tích Lịch Hỏa': 'Lửa sấm sét — phản ứng nhanh, mạnh mẽ, hợp vai trò đột phá.',
  'Tùng Bách Mộc': 'Gỗ tùng bách — kiên cường, chịu được gian khó, càng về sau càng vững.',
  'Trường Lưu Thủy': 'Nước chảy dài — bền bỉ, có tầm nhìn, giỏi duy trì mối quan hệ.',
  'Sa Trung Kim': 'Vàng trong cát — giá trị thật cần được sàng lọc, kiên nhẫn sẽ thấy thành quả.',
  'Sơn Hạ Hỏa': 'Lửa dưới núi — ấm áp, khiêm tốn, sức ảnh hưởng gần gũi.',
  'Bình Địa Mộc': 'Gỗ đồng bằng — giản dị, thân thiện, phát triển tốt khi có cộng đồng.',
  'Bích Thượng Thổ': 'Đất trên vách — đáng tin, kín đáo, cần nền tảng vững để nương tựa.',
  'Kim Bạch Kim': 'Vàng pha bạch kim — thanh lịch, có gu thẩm mỹ, coi trọng chất lượng.',
  'Phú Đăng Hỏa': 'Lửa đèn dầu — soi sáng người khác, hợp vai trò dẫn đường, giảng dạy.',
  'Thiên Hà Thủy': 'Nước sông Ngân — lý tưởng, bao dung, giàu trí tưởng tượng.',
  'Đại Trạch Thổ': 'Đất đầm lớn — rộng lượng, thu nạp nhiều, giỏi kết nối nguồn lực.',
  'Thoa Xuyến Kim': 'Vàng trang sức — duyên dáng, tinh tế, hợp lĩnh vực cái đẹp.',
  'Tang Đố Mộc': 'Gỗ cây dâu — chăm chỉ, hữu ích, tạo giá trị từ việc nhỏ.',
  'Đại Khê Thủy': 'Nước khe lớn — năng động, thích khám phá, dễ thích nghi.',
  'Sa Trung Thổ': 'Đất trong cát — linh hoạt, nhiều biến chuyển, cần sự kiên định.',
  'Thiên Thượng Hỏa': 'Lửa trên trời — sáng rõ, lạc quan, sức lan tỏa rộng.',
  'Thạch Lựu Mộc': 'Gỗ cây lựu — sức sống bền, càng thử thách càng kết trái.',
  'Đại Hải Thủy': 'Nước biển lớn — bao la, nhiều ý tưởng, cần định hướng để không phân tán.',
};

const Map<String, dynamic> PERIOD_ADVICE = <String, dynamic>{
  'dụng': 'Khí của giai đoạn trùng dụng thần — thời điểm thuận để chủ động triển khai việc quan trọng.',
  'hỷ': 'Khí của giai đoạn là hỷ thần — có lực đẩy nhẹ, hợp củng cố và mở rộng vừa phải.',
  'nhàn': 'Khí của giai đoạn trung tính — kết quả phụ thuộc chủ yếu vào sự chuẩn bị của bạn.',
  'cừu': 'Khí của giai đoạn hơi bất lợi — ưu tiên giữ nhịp, tránh quyết định vội.',
  'kỵ': 'Khí của giai đoạn trùng kỵ thần — nên thận trọng, kiểm tra kỹ hợp đồng, giữ sức khỏe và tài chính dự phòng.',
};

const Map<String, dynamic> RELATION_INFO = <String, dynamic>{
  'Lục hợp': 'Gắn kết, hỗ trợ lẫn nhau.',
  'Tam hợp': 'Ba chi hội thành cục mạnh, tăng sức cho hành của cục.',
  'Bán hợp': 'Hợp một phần, có xu hướng liên kết.',
  'Lục xung': 'Đối đầu, biến động, thay đổi — cũng là động lực để đổi mới.',
  'Tương hình': 'Ràng buộc, va chạm ngầm; nên mềm mỏng, giữ quy tắc.',
  'Tự hình': 'Tự gây áp lực cho mình, dễ cầu toàn quá mức.',
  'Tương hại': 'Hiểu lầm, hao tổn nhỏ; giao tiếp rõ ràng sẽ giảm bớt.',
  'Thiên can ngũ hợp': 'Hai can hút nhau, tạo liên kết, đôi khi làm giảm tính độc lập.',
  'Thiên can tương xung': 'Hai can đối chọi, ý tưởng hoặc mục tiêu dễ trái chiều.',
};

const Map<String, dynamic> ROLE_LABEL = <String, dynamic>{
  'dụng': 'Dụng thần',
  'hỷ': 'Hỷ thần',
  'nhàn': 'Nhàn thần',
  'cừu': 'Cừu thần',
  'kỵ': 'Kỵ thần',
};

const Map<String, dynamic> ROLE_TONE = <String, dynamic>{'dụng': 'good', 'hỷ': 'good', 'nhàn': 'mid', 'cừu': 'bad', 'kỵ': 'bad'};

const Map<String, dynamic> SEASON_INFO = <String, dynamic>{
  'Vượng': 'đang vào mùa của chính mình',
  'Tướng': 'được mùa sinh trợ',
  'Hưu': 'đang nghỉ (mình sinh cho mùa)',
  'Tù': 'bị giam hãm (mình khắc mùa)',
  'Tử': 'bị mùa khắc chế',
};

const Map<String, dynamic> STRENGTH_INFO = <String, dynamic>{
  'Vượng': 'Nhật chủ mạnh: năng lượng dồi dào, tự tin, chịu áp lực tốt. Cần kênh để "xả" năng lượng — công việc thử thách, sáng tạo, vận động — và học cách lắng nghe.',
  'Hơi vượng': 'Nhật chủ khá mạnh: chủ động, có bản lĩnh; hợp môi trường có trách nhiệm rõ ràng để phát huy.',
  'Trung hòa': 'Nhật chủ cân bằng: dễ thích nghi, ít cực đoan. Giữ thói quen điều độ là đã thuận.',
  'Hơi nhược': 'Nhật chủ hơi yếu: tinh tế, biết hợp tác. Nên xây nền tảng (sức khỏe, kỹ năng, mối quan hệ) trước khi gánh việc lớn.',
  'Nhược': 'Nhật chủ yếu: dễ chịu tác động từ môi trường. Đi cùng người hỗ trợ, học tập liên tục và chăm sóc sức khỏe sẽ giúp vững vàng hơn.',
};

const Map<String, dynamic> TEN_GOD_INFO = <String, dynamic>{
  'Tỷ Kiên': 'Bạn bè, đồng nghiệp ngang hàng; tinh thần tự lập và lòng tự trọng.',
  'Kiếp Tài': 'Cạnh tranh, hợp tác chia phần; dám làm nhưng cần quản lý chi tiêu.',
  'Thực Thần': 'Sáng tạo, hưởng thụ, diễn đạt ôn hòa; năng lực chuyên môn tự nhiên.',
  'Thương Quan': 'Tài năng, phá cách, lời nói sắc; hợp đổi mới nhưng dễ va chạm quy tắc.',
  'Thiên Tài': 'Tiền bạc linh hoạt, cơ hội kinh doanh, sự hào phóng.',
  'Chính Tài': 'Thu nhập ổn định, tính tiết kiệm, trách nhiệm với gia đình.',
  'Thất Sát': 'Áp lực, thử thách, quyền lực mạnh; rèn bản lĩnh nếu được chế ngự.',
  'Chính Quan': 'Kỷ luật, danh tiếng, chức vụ, sự tôn trọng chuẩn mực.',
  'Thiên Ấn': 'Tư duy độc đáo, học thuật chuyên sâu, trực giác; dễ cô độc.',
  'Chính Ấn': 'Học vấn, sự che chở, quý nhân, lòng nhân hậu.',
};

const Map<String, dynamic> TEN_GOD_PERIOD = <String, dynamic>{
  'Tỷ Kiên': 'nhiều việc cần tự quyết, bạn bè đồng hành; tránh tranh hơn thua',
  'Kiếp Tài': 'cạnh tranh tăng, dễ chi tiêu ngoài kế hoạch; hợp tác nên rõ ràng giấy tờ',
  'Thực Thần': 'thuận sáng tạo, học kỹ năng mới, thư giãn và tận hưởng',
  'Thương Quan': 'ý tưởng nhiều, dễ bất đồng với cấp trên; chú ý lời ăn tiếng nói',
  'Thiên Tài': 'có cơ hội kiếm thêm, đầu tư nhỏ; đừng mạo hiểm quá sức',
  'Chính Tài': 'thu nhập ổn định, hợp tích lũy và lập kế hoạch tài chính',
  'Thất Sát': 'áp lực công việc lớn, cũng là dịp thể hiện bản lĩnh; giữ sức khỏe',
  'Chính Quan': 'thuận thăng tiến, được ghi nhận; làm đúng quy trình',
  'Thiên Ấn': 'hợp nghiên cứu, tự học, chiêm nghiệm; tránh khép mình quá mức',
  'Chính Ấn': 'có quý nhân, hợp học tập, thi cử, chăm lo gia đình',
};

const Map<String, dynamic> THAN_SAT_INFO = <String, dynamic>{
  'Thiên Ất Quý Nhân': 'Sao quý nhân hàng đầu — dễ gặp người giúp đỡ đúng lúc, gặp khó có lối ra.',
  'Văn Xương': 'Thông minh, học nhanh, thuận lợi thi cử và công việc chữ nghĩa.',
  'Đào Hoa': 'Duyên dáng, có sức hút, giao tiếp tốt; nên giữ chừng mực trong quan hệ.',
  'Dịch Mã': 'Hay di chuyển, đổi chỗ ở, công tác xa; hợp nghề cần đi lại.',
  'Hoa Cái': 'Thiên hướng nghệ thuật, tâm linh, triết lý; đôi lúc thích ở một mình.',
  'Không Vong': 'Trụ gặp tuần không: năng lượng của trụ đó kém thực, việc liên quan dễ "hữu danh vô thực" — nên làm chắc từng bước.',
};

const Map<String, dynamic> TRUONG_SINH_INFO = <String, dynamic>{
  'Trường Sinh': 'khởi sinh, nhiều sức sống',
  'Mộc Dục': 'non nớt, dễ dao động',
  'Quan Đới': 'trưởng thành dần, chuẩn bị',
  'Lâm Quan': 'mạnh mẽ, tự lập',
  'Đế Vượng': 'cực thịnh, dồi dào',
  'Suy': 'bắt đầu giảm',
  'Bệnh': 'yếu, cần nghỉ ngơi',
  'Tử': 'khí ngưng lại',
  'Mộ': 'cất giữ, tích lũy',
  'Tuyệt': 'cạn khí, chuyển hóa',
  'Thai': 'mầm mống mới',
  'Dưỡng': 'được nuôi dưỡng',
};
