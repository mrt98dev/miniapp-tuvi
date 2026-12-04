// Danh mục công cụ — 10 nhóm, 55 công cụ hiển thị, như trang Công cụ trong app gốc (boingay.com/app/cong-cu).
// Các công cụ con đã gộp vào công cụ khác (tử vi tuần/tháng/năm, chủ đề thần số học, luận theo chủ đề) vẫn chạy
// qua liên kết #/cc/<id> nhưng đánh dấu `hidden` để không hiện trong danh mục.
// Nguồn duy nhất: mini-app tải qua GET /api/catalog, trang quản trị dùng cho prompt/nhật ký.
// `ready: true` là công cụ đã chạy được; còn lại hiển thị "Sắp có".

export interface ToolGroup {
  id: string;
  title: string;
  /** Tên icon Fluent Emoji Flat (https://icon-sets.iconify.design/fluent-emoji-flat/), phục vụ ở GET /api/icon/<tên>.svg. */
  icon: string;
  desc: string;
}

export interface ToolDef {
  id: string;
  group: string;
  title: string;
  desc: string;
  /** Tên icon Fluent Emoji Flat (https://icon-sets.iconify.design/fluent-emoji-flat/), phục vụ ở GET /api/icon/<tên>.svg. */
  icon: string;
  /** Tên ngắn cho ô nhỏ (công cụ gợi ý ở trang chủ). */
  short?: string;
  ready?: boolean;
  /** Công cụ mà AI là phần chính (đọc ảnh, giải mộng…). */
  ai?: boolean;
  hot?: boolean;
  /** Đường dẫn riêng (mặc định #/cc/<id>). */
  href?: string;
  /** Không hiện trong danh mục / gợi ý (đã gộp vào công cụ khác như trang gốc), vẫn mở được qua liên kết. */
  hidden?: boolean;
}

export const GROUPS: ToolGroup[] = [
  { id: 'tu-vi', title: 'Tử vi', icon: 'yin-yang', desc: 'Lá số, bát tự, vận khí, cân xương' },
  { id: 'van-han', title: 'Vận hạn', icon: 'warning', desc: 'Sao chiếu mệnh, Tam Tai, Thái Tuế, Kim Lâu' },
  { id: 'gieo-que', title: 'Bói bài & gieo quẻ', icon: 'flower-playing-cards', desc: 'Kinh Dịch, xin xăm, mai hoa' },
  { id: 'xem-ngay', title: 'Xem ngày', icon: 'calendar', desc: 'Ngày tốt xấu, cưới hỏi, khai trương' },
  { id: 'tarot', title: 'Tarot', icon: 'crystal-ball', desc: 'Rút bài theo chủ đề' },
  { id: 'phong-thuy', title: 'Phong thủy', icon: 'compass', desc: 'La bàn, Lỗ Ban, sim, biển số' },
  { id: 'tinh-duyen', title: 'Tình duyên', icon: 'red-heart', desc: 'Se duyên, hợp tuổi, hợp hôn' },
  { id: 'xem-tuoi', title: 'Xem tuổi', icon: 'house', desc: 'Làm nhà, sinh con, làm ăn, xông đất' },
  { id: 'qua-anh', title: 'Xem bói qua ảnh', icon: 'raised-hand', desc: 'Chỉ tay, nhân tướng, nốt ruồi' },
  { id: 'doi-song', title: 'Đời sống', icon: 'crescent-moon', desc: 'Giải mộng, văn khấn, đếm ngược' },
];

export const TOOLS: ToolDef[] = [
  // --- Tử vi (10) ---
  { id: 'la-so-tu-vi', group: 'tu-vi', title: 'Lập lá số tử vi', short: 'Lập lá số', desc: 'An sao 12 cung, luận giải từng cung', icon: 'yin-yang', ready: true, hot: true, href: '#/tu-vi' },
  { id: 'tu-vi-tron-doi', group: 'tu-vi', title: 'Tử vi trọn đời', desc: 'Bản luận giải tổng hợp trọn đời', icon: 'scroll', ready: true },
  { id: 'luan-van-menh', group: 'tu-vi', title: 'Luận vận mệnh', desc: 'Nạp âm, ba trụ, số chủ đạo — không cần giờ sinh', icon: 'herb', ready: true },
  { id: 'giai-doan-cuoc-doi', group: 'tu-vi', title: 'Giai đoạn cuộc đời', desc: 'Tiền vận, trung vận, hậu vận qua các đại hạn', icon: 'chart-increasing', ready: true },
  { id: 'bat-tu', group: 'tu-vi', title: 'Bát tự tứ trụ', desc: 'Tứ trụ theo tiết khí, thập thần, đại vận', icon: 'mahjong-red-dragon', ready: true },
  { id: 'van-khi', group: 'tu-vi', title: 'Vận khí', desc: 'Vận khí hôm nay, tháng này, năm nay', icon: 'sun-behind-cloud', ready: true },
  { id: 'doan-gio-sinh', group: 'tu-vi', title: 'Đoán giờ sinh', desc: 'Gợi ý giờ sinh khi không nhớ rõ', icon: 'hourglass-not-done', ready: true },
  { id: 'can-xuong', group: 'tu-vi', title: 'Cân xương tính số', desc: 'Tính lượng chỉ theo năm, tháng, ngày, giờ', icon: 'balance-scale', ready: true },
  { id: 'tu-vi-hang-ngay', group: 'tu-vi', title: 'Tử vi hằng ngày', desc: 'Hôm nay, tuần, tháng, năm theo 12 con giáp', icon: 'sun', ready: true },
  { id: 'than-so-hoc', group: 'tu-vi', title: 'Thần số học', short: 'Thần số học', desc: 'Con số chủ đạo từ ngày sinh và họ tên', icon: 'input-numbers', ready: true, hot: true },

  // --- Gộp trong "Tử vi hằng ngày" (ẩn khỏi danh mục) ---
  { id: 'tu-vi-tuan', group: 'tu-vi', title: 'Tử vi tuần', desc: 'Vận trình tuần này theo con giáp', icon: 'keycap-7', ready: true, hidden: true },
  { id: 'tu-vi-thang', group: 'tu-vi', title: 'Tử vi tháng', desc: 'Vận trình tháng này theo con giáp', icon: 'full-moon', ready: true, hidden: true },
  { id: 'tu-vi-nam', group: 'tu-vi', title: 'Tử vi năm', desc: 'Tổng quan cả năm theo con giáp', icon: 'fireworks', ready: true, hidden: true },

  // --- Vận hạn (5) ---
  { id: 'xem-van-han-nam', group: 'van-han', title: 'Xem vận hạn năm', desc: 'Sao chiếu mệnh, hạn, Thái Tuế, Tam Tai', icon: 'glowing-star', ready: true, hot: true },
  { id: 'han-tam-tai', group: 'van-han', title: 'Hạn Tam Tai', desc: 'Ba năm Tam Tai theo tuổi', icon: 'keycap-3', ready: true },
  { id: 'han-thai-tue', group: 'van-han', title: 'Phạm Thái Tuế', desc: 'Trực, xung, hình, hại, phá Thái Tuế', icon: 'dragon', ready: true },
  { id: 'han-kim-lau', group: 'van-han', title: 'Hạn Kim Lâu', desc: 'Tuổi cưới hỏi, làm nhà có phạm Kim Lâu', icon: 'japanese-castle', ready: true },
  { id: 'han-hoang-oc', group: 'van-han', title: 'Hạn Hoang Ốc', desc: 'Tuổi làm nhà theo 6 cung Hoang Ốc', icon: 'derelict-house', ready: true },

  // --- Gộp trong "Thần số học" (ẩn khỏi danh mục) ---
  { id: 'con-so-chu-dao', group: 'tu-vi', title: 'Con số chủ đạo', desc: 'Số đường đời từ ngày sinh', icon: 'keycap-1', ready: true, hidden: true },
  { id: 'bieu-do-ngay-sinh', group: 'tu-vi', title: 'Biểu đồ ngày sinh', desc: 'Lưới Pythagoras và mũi tên', icon: 'abacus', ready: true, hidden: true },
  { id: 'nam-ca-nhan', group: 'tu-vi', title: 'Năm cá nhân', desc: 'Chu kỳ 9 năm của bạn', icon: 'repeat-button', ready: true, hidden: true },
  { id: 'thang-ca-nhan', group: 'tu-vi', title: 'Tháng cá nhân', desc: 'Năng lượng tháng này', icon: 'spiral-calendar', ready: true, hidden: true },
  { id: 'ngay-ca-nhan', group: 'tu-vi', title: 'Ngày cá nhân', desc: 'Con số của ngày hôm nay', icon: 'round-pushpin', ready: true, hidden: true },
  { id: 'dinh-cao-cuoc-doi', group: 'tu-vi', title: 'Đỉnh cao cuộc đời', desc: '4 đỉnh cao và thời điểm', icon: 'snow-capped-mountain', ready: true, hidden: true },
  { id: 'thu-thach-cuoc-doi', group: 'tu-vi', title: 'Thử thách cuộc đời', desc: '4 thử thách cần vượt qua', icon: 'person-climbing', ready: true, hidden: true },
  { id: 'bieu-do-ten', group: 'tu-vi', title: 'Biểu đồ tên', desc: 'Chỉ số linh hồn, nhân cách từ tên', icon: 'input-latin-letters', ready: true, hidden: true },

  // --- Luận theo chủ đề: đã có trong lá số / bát tự (ẩn khỏi danh mục, vẫn dùng cho AI gợi ý) ---
  { id: 'cung-menh', group: 'tu-vi', title: 'Cung Mệnh', desc: 'Tính cách, năng lực bẩm sinh', icon: 'identification-card', ready: true, hidden: true },
  { id: 'cung-than', group: 'tu-vi', title: 'Cung Thân', desc: 'Con người hành động, hậu vận', icon: 'person-standing', ready: true, hidden: true },
  { id: 'cung-phu-the', group: 'tu-vi', title: 'Cung Phu Thê', desc: 'Hôn nhân, người bạn đời', icon: 'two-hearts', ready: true, hidden: true },
  { id: 'cung-tai-bach', group: 'tu-vi', title: 'Cung Tài Bạch', desc: 'Cách kiếm tiền, giữ tiền', icon: 'money-bag', ready: true, hidden: true },
  { id: 'cung-quan-loc', group: 'tu-vi', title: 'Cung Quan Lộc', desc: 'Sự nghiệp, công danh', icon: 'briefcase', ready: true, hidden: true },
  { id: 'cung-dien-trach', group: 'tu-vi', title: 'Cung Điền Trạch', desc: 'Nhà cửa, bất động sản', icon: 'house-with-garden', ready: true, hidden: true },
  { id: 'cung-tu-tuc', group: 'tu-vi', title: 'Cung Tử Tức', desc: 'Con cái, hậu duệ', icon: 'baby', ready: true, hidden: true },
  { id: 'cung-phuc-duc', group: 'tu-vi', title: 'Cung Phúc Đức', desc: 'Phúc phần, đời sống tinh thần', icon: 'folded-hands', ready: true, hidden: true },
  { id: 'dai-van', group: 'tu-vi', title: 'Đại vận 10 năm', desc: 'Luận đại hạn hiện tại và kế tiếp', icon: 'keycap-10', ready: true, hidden: true },
  { id: 'tieu-van', group: 'tu-vi', title: 'Tiểu vận, lưu niên', desc: 'Vận hạn năm nay trên lá số', icon: 'tear-off-calendar', ready: true, hidden: true },
  { id: 'tai-van', group: 'tu-vi', title: 'Tài vận', desc: 'Tiền bạc qua Tài – Phúc – Điền', icon: 'coin', ready: true, hidden: true },
  { id: 'tinh-duyen', group: 'tu-vi', title: 'Tình duyên', desc: 'Đào hoa, hôn nhân, thời điểm', icon: 'red-heart', ready: true, hidden: true },
  { id: 'cong-danh', group: 'tu-vi', title: 'Công danh', desc: 'Học hành, thi cử, thăng tiến', icon: 'graduation-cap', ready: true, hidden: true },
  { id: 'gia-dao-con-cai', group: 'tu-vi', title: 'Gia đạo, con cái', desc: 'Cha mẹ, anh em, con cái', icon: 'houses', ready: true, hidden: true },
  { id: 'suc-khoe', group: 'tu-vi', title: 'Sức khỏe', desc: 'Cung Tật Ách và lời khuyên', icon: 'stethoscope', ready: true, hidden: true },
  { id: 'dung-than', group: 'tu-vi', title: 'Dụng thần', desc: 'Ngũ hành cần bổ sung trong bát tự', icon: 'bullseye', ready: true, hidden: true },
  { id: 'hy-ky-than', group: 'tu-vi', title: 'Hỷ thần, kỵ thần', desc: 'Hành nên dùng và nên tránh', icon: 'balance-scale', ready: true, hidden: true },
  { id: 'vuong-suy-ngu-hanh', group: 'tu-vi', title: 'Vượng suy ngũ hành', desc: 'Nhật chủ mạnh hay yếu', icon: 'bar-chart', ready: true, hidden: true },
  { id: 'ngu-hanh-ban-menh', group: 'tu-vi', title: 'Ngũ hành bản mệnh', desc: 'Mệnh nạp âm và màu, hướng hợp', icon: 'fire', ready: true, hidden: true },
  { id: 'thien-can-dia-chi', group: 'tu-vi', title: 'Thiên can địa chi', desc: 'Giải nghĩa can chi trong tứ trụ', icon: 'ox', ready: true, hidden: true },

  // --- Bói bài và gieo quẻ (6) ---
  { id: 'boi-bai-tay', group: 'gieo-que', title: 'Bói bài tây', desc: 'Bộ 52 lá', icon: 'joker', ready: true },
  { id: 'xin-xam', group: 'gieo-que', title: 'Xin xăm Quan Âm', desc: '100 quẻ xăm', icon: 'tanabata-tree', ready: true },
  { id: 'kinh-dich', ai: true, group: 'gieo-que', title: 'Kinh Dịch', desc: '64 quẻ, hào động', icon: 'orange-book', ready: true },
  { id: 'mai-hoa-dich-so', group: 'gieo-que', title: 'Mai Hoa Dịch Số', desc: 'Lập quẻ theo thời gian', icon: 'cherry-blossom', ready: true },
  { id: 'gieo-que-dau-nam', group: 'gieo-que', title: 'Gieo quẻ đầu năm', desc: 'Quẻ cầu may năm mới', icon: 'red-envelope', ready: true },
  { id: 'boi-kieu', group: 'gieo-que', title: 'Bói Kiều', desc: 'Lẩy Kiều đoán việc', icon: 'green-book', ready: true },

  // --- Xem ngày (6) ---
  { id: 'xem-ngay', group: 'xem-ngay', title: 'Xem ngày tốt xấu', short: 'Xem ngày', desc: 'Hoàng đạo, hắc đạo, giờ tốt', icon: 'calendar', ready: true },
  { id: 'lich-van-trinh', group: 'xem-ngay', title: 'Lịch vận trình', desc: 'Lịch cá nhân theo tuổi', icon: 'spiral-notepad', ready: true },
  { id: 'xem-ngay-cuoi-hoi', group: 'xem-ngay', title: 'Ngày cưới hỏi', desc: 'Chọn ngày đẹp cưới hỏi', icon: 'ring', ready: true },
  { id: 'xem-ngay-khai-truong', group: 'xem-ngay', title: 'Ngày khai trương', desc: 'Ngày mở hàng, khai trương', icon: 'convenience-store', ready: true },
  { id: 'xem-ngay-xuat-hanh', group: 'xem-ngay', title: 'Ngày xuất hành', desc: 'Ngày giờ, hướng xuất hành', icon: 'luggage', ready: true },
  { id: 'xem-ngay-nhap-trach', group: 'xem-ngay', title: 'Ngày nhập trạch', desc: 'Ngày về nhà mới', icon: 'key', ready: true },

  // --- Tarot (7) ---
  { id: 'tarot', group: 'tarot', title: 'Tarot hôm nay', short: 'Tarot', desc: 'Một lá cho ngày mới', icon: 'crystal-ball', ready: true },
  { id: 'tarot-tinh-yeu', ai: true, group: 'tarot', title: 'Tarot tình yêu', desc: 'Trải bài tình cảm', icon: 'revolving-hearts', ready: true },
  { id: 'tarot-cong-viec', group: 'tarot', title: 'Tarot công việc', desc: 'Trải bài sự nghiệp', icon: 'office-worker', ready: true },
  { id: 'tarot-tai-chinh', group: 'tarot', title: 'Tarot tài chính', desc: 'Trải bài tiền bạc', icon: 'dollar-banknote', ready: true },
  { id: 'tarot-ban-than', group: 'tarot', title: 'Tarot bản thân', desc: 'Hiểu mình hơn', icon: 'mirror', ready: true },
  { id: 'tarot-moi-quan-he', group: 'tarot', title: 'Tarot mối quan hệ', desc: 'Bạn bè, gia đình, đồng nghiệp', icon: 'handshake', ready: true },
  { id: 'tarot-tuan-thang', group: 'tarot', title: 'Tarot tuần / tháng', desc: 'Trải bài theo thời gian', icon: 'hourglass-done', ready: true },

  // --- Phong thủy (5) ---
  { id: 'la-ban', group: 'phong-thuy', title: 'La bàn phong thủy', desc: 'Hướng nhà, bát trạch', icon: 'compass', ready: true },
  { id: 'thuoc-lo-ban', group: 'phong-thuy', title: 'Thước Lỗ Ban', desc: 'Kích thước cửa, bàn thờ', icon: 'straight-ruler', ready: true },
  { id: 'giai-ma-ten', group: 'phong-thuy', title: 'Giải mã tên', desc: 'Ý nghĩa và ngũ hành của tên', icon: 'input-latin-uppercase', ready: true },
  { id: 'boi-so-dien-thoai', group: 'phong-thuy', title: 'Bói số điện thoại', desc: 'Sim hợp mệnh', icon: 'mobile-phone', ready: true },
  { id: 'boi-bien-so-xe', group: 'phong-thuy', title: 'Bói biển số xe', desc: 'Biển số hợp tuổi', icon: 'automobile', ready: true },

  // --- Tình duyên (5) ---
  { id: 'se-duyen', group: 'tinh-duyen', title: 'Se duyên', desc: 'Xem duyên số đôi lứa', icon: 'yarn', ready: true },
  { id: 'xem-tuoi-ket-hon', group: 'tinh-duyen', title: 'Xem tuổi kết hôn', desc: 'Hợp – khắc tuổi vợ chồng', icon: 'wedding', ready: true },
  { id: 'bat-tu-hop-hon', group: 'tinh-duyen', title: 'Bát tự hợp hôn', desc: 'So tứ trụ hai người', icon: 'sparkling-heart', ready: true },
  { id: 'boi-tinh-yeu-theo-ten', group: 'tinh-duyen', title: 'Bói tình yêu theo tên', desc: 'Mức hợp qua tên gọi', icon: 'love-letter', ready: true },
  { id: 'cung-hoang-dao-hop-nhau', group: 'tinh-duyen', title: 'Cung hoàng đạo hợp nhau', desc: '12 chòm sao tương hợp', icon: 'aries', ready: true },

  // --- Xem tuổi (4) ---
  { id: 'xem-tuoi-xay-nha', group: 'xem-tuoi', title: 'Xem tuổi xây nhà', desc: 'Kim Lâu, Hoang Ốc, Tam Tai', icon: 'building-construction', ready: true },
  { id: 'xem-tuoi-sinh-con', group: 'xem-tuoi', title: 'Xem tuổi sinh con', desc: 'Năm sinh con hợp bố mẹ', icon: 'baby-bottle', ready: true },
  { id: 'xem-tuoi-lam-an', group: 'xem-tuoi', title: 'Xem tuổi làm ăn', desc: 'Tuổi hợp tác kinh doanh', icon: 'handshake', ready: true },
  { id: 'xem-tuoi-xong-dat', group: 'xem-tuoi', title: 'Xem tuổi xông đất', desc: 'Người xông nhà đầu năm', icon: 'door', ready: true },

  // --- Xem bói qua ảnh (4) ---
  { id: 'chi-tay', ai: true, group: 'qua-anh', title: 'Xem chỉ tay', desc: 'Đường sinh đạo, trí đạo, tâm đạo', icon: 'raised-hand', ready: true },
  { id: 'nhan-tuong', ai: true, group: 'qua-anh', title: 'Nhân tướng học', desc: 'Đọc tướng khuôn mặt', icon: 'face-with-monocle', ready: true },
  { id: 'xem-not-ruoi', ai: true, group: 'qua-anh', title: 'Xem nốt ruồi', desc: 'Vị trí nốt ruồi trên mặt', icon: 'black-circle', ready: true },
  { id: 'xem-chu-ky', ai: true, group: 'qua-anh', title: 'Xem chữ ký', desc: 'Tính cách qua chữ ký', icon: 'writing-hand', ready: true },

  // --- Đời sống (3) ---
  { id: 'giai-mong', ai: true, group: 'doi-song', title: 'Giải mộng', desc: 'Giải nghĩa giấc mơ, con số', icon: 'thought-balloon', ready: true },
  { id: 'van-khan', group: 'doi-song', title: 'Văn khấn', desc: 'Văn khấn cổ truyền', icon: 'candle', ready: true },
  { id: 'dem-nguoc', group: 'doi-song', title: 'Đếm ngược', desc: 'Đếm ngược Tết và ngày lễ', icon: 'stopwatch', ready: true },
];

export const findTool = (id: string) => TOOLS.find((t) => t.id === id);

/** Danh sách rút gọn cho trang quản trị (prompt theo công cụ/nhóm). */
export const adminToolsMeta = () => ({
  groups: GROUPS.map((g) => ({ id: g.id, title: g.title })),
  tools: [
    { id: 'hoi-ai', group: '', title: 'Hỏi AI (trang chủ)' },
    ...TOOLS.map((t) => ({ id: t.id, group: t.group, title: t.title })),
  ],
});
