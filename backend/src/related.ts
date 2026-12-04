// "Xem thêm" ở cuối màn kết quả: mỗi công cụ gợi ý 3 công cụ liên quan kèm một câu mời ngắn,
// để người dùng đi tiếp sang tính năng khác. Mini-app nhận qua GET /api/catalog (trường `related`).
import { TOOLS } from './catalog.js';

export interface RelatedTool {
  id: string;
  /** Câu mời ngắn, nói vì sao nên xem tiếp. */
  hook: string;
}

type R = [id: string, hook: string];

const RAW: Record<string, R[]> = {
  // --- Tử vi ---
  'la-so-tu-vi': [['tu-vi-tron-doi', 'Đọc trọn đời: sáu mặt đời sống và các đại hạn'], ['xem-van-han-nam', 'Năm nay có sao xấu hay hạn nào không?'], ['bat-tu', 'Đối chiếu bằng tứ trụ: ngũ hành, dụng thần']],
  'tu-vi-tron-doi': [['giai-doan-cuoc-doi', 'Xem kỹ từng chặng mười năm'], ['van-khi', 'Điểm vận cả năm và 12 tháng'], ['la-so-tu-vi', 'Mở lá số 12 cung để đọc từng cung']],
  'luan-van-menh': [['than-so-hoc', 'Con số chủ đạo nói gì về bạn?'], ['la-so-tu-vi', 'Có giờ sinh? Lập lá số để xem sâu hơn'], ['xem-van-han-nam', 'Năm nay vận hạn của tuổi bạn']],
  'giai-doan-cuoc-doi': [['van-khi', 'Năm nay và từng tháng vận thế nào'], ['tu-vi-tron-doi', 'Bản luận trọn đời'], ['than-so-hoc', 'Đỉnh cao cuộc đời theo thần số học']],
  'bat-tu': [['giai-ma-ten', 'Tên của bạn có hợp mệnh không?'], ['la-so-tu-vi', 'Đối chiếu với lá số tử vi'], ['la-ban', 'Hướng nhà, bàn làm việc hợp mệnh']],
  'van-khi': [['lich-van-trinh', 'Lịch tháng tô màu ngày tốt xấu theo tuổi'], ['xem-van-han-nam', 'Sao chiếu mệnh, Thái Tuế năm nay'], ['tarot-tuan-thang', 'Rút bài cho tuần, tháng này']],
  'doan-gio-sinh': [['la-so-tu-vi', 'Lập lá số với giờ sinh vừa đoán'], ['bat-tu', 'Xem tứ trụ đủ bốn trụ'], ['than-so-hoc', 'Không cần giờ sinh: thần số học']],
  'can-xuong': [['luan-van-menh', 'Luận vận mệnh theo ngày sinh'], ['la-so-tu-vi', 'Lá số 12 cung chi tiết hơn'], ['xem-van-han-nam', 'Vận hạn năm nay của bạn']],
  'tu-vi-hang-ngay': [['xem-ngay', 'Hôm nay giờ nào tốt, nên làm gì?'], ['tarot', 'Rút một lá Tarot cho hôm nay'], ['lich-van-trinh', 'Ngày tốt xấu cả tháng theo tuổi']],
  'than-so-hoc': [['boi-tinh-yeu-theo-ten', 'Hai cái tên hợp nhau đến đâu?'], ['giai-ma-ten', 'Giải mã ngũ hành trong tên'], ['lich-van-trinh', 'Ngày cá nhân trên lịch cả tháng']],
  // --- Vận hạn ---
  'xem-van-han-nam': [['van-khan', 'Bài khấn dâng sao giải hạn'], ['van-khi', 'Điểm vận từng tháng trong năm'], ['gieo-que-dau-nam', 'Xin một quẻ hỏi vận năm mới']],
  'han-tam-tai': [['xem-van-han-nam', 'Xem đủ các hạn trong năm'], ['van-khan', 'Văn khấn giải hạn'], ['xem-tuoi-xay-nha', 'Năm nay có nên làm nhà?']],
  'han-thai-tue': [['xem-van-han-nam', 'Sao chiếu mệnh năm nay'], ['van-khan', 'Văn khấn dâng sao, Thái Tuế'], ['xem-ngay', 'Chọn ngày tốt cho việc lớn']],
  'han-kim-lau': [['xem-tuoi-ket-hon', 'Năm nào cưới thì thuận?'], ['xem-ngay-cuoi-hoi', 'Chọn ngày cưới hỏi đẹp'], ['xem-tuoi-xay-nha', 'Kim Lâu khi làm nhà']],
  'han-hoang-oc': [['xem-tuoi-xay-nha', 'Đủ Kim Lâu, Hoang Ốc, Tam Tai khi làm nhà'], ['xem-ngay-nhap-trach', 'Ngày về nhà mới'], ['la-ban', 'Hướng nhà hợp tuổi']],
  // --- Bói bài & gieo quẻ ---
  'boi-bai-tay': [['tarot', 'Thử rút bài Tarot'], ['xin-xam', 'Xin một quẻ xăm Quan Âm'], ['kinh-dich', 'Gieo quẻ Kinh Dịch cho việc đang hỏi']],
  'xin-xam': [['kinh-dich', 'Gieo quẻ Kinh Dịch để hỏi kỹ hơn'], ['boi-kieu', 'Gieo một câu Kiều'], ['van-khan', 'Bài khấn khi đi lễ chùa']],
  'kinh-dich': [['mai-hoa-dich-so', 'Lập quẻ Mai Hoa theo giờ hỏi'], ['xin-xam', 'Xin xăm Quan Âm'], ['tarot', 'Hỏi thêm bằng Tarot']],
  'mai-hoa-dich-so': [['kinh-dich', 'Gieo quẻ Kinh Dịch có hào động'], ['boi-kieu', 'Bói Kiều cho việc đang hỏi'], ['xem-ngay', 'Chọn ngày để bắt đầu']],
  'gieo-que-dau-nam': [['xem-van-han-nam', 'Vận hạn năm mới của tuổi bạn'], ['xem-tuoi-xong-dat', 'Chọn người xông đất hợp tuổi'], ['van-khi', 'Điểm vận 12 tháng']],
  'boi-kieu': [['xin-xam', 'Xin thêm một quẻ xăm'], ['kinh-dich', 'Gieo quẻ Kinh Dịch'], ['tarot-ban-than', 'Tarot về bản thân và hướng đi']],
  // --- Xem ngày ---
  'xem-ngay': [['lich-van-trinh', 'Ngày tốt xấu theo riêng tuổi bạn'], ['van-khan', 'Bài khấn cho việc sắp làm'], ['xem-ngay-khai-truong', 'Sắp mở hàng, ký kết? Chọn ngày đẹp']],
  'lich-van-trinh': [['xem-ngay', 'Xem chi tiết một ngày, giờ hoàng đạo'], ['van-khi', 'Điểm vận cả năm'], ['tu-vi-hang-ngay', 'Tử vi hôm nay của con giáp']],
  'xem-ngay-cuoi-hoi': [['xem-tuoi-ket-hon', 'Năm cưới hợp tuổi'], ['bat-tu-hop-hon', 'So tứ trụ hai người'], ['van-khan', 'Văn khấn lễ ăn hỏi, cưới']],
  'xem-ngay-khai-truong': [['xem-tuoi-lam-an', 'Hợp tác với ai thì thuận?'], ['boi-so-dien-thoai', 'Số điện thoại hợp mệnh'], ['van-khan', 'Văn khấn khai trương']],
  'xem-ngay-xuat-hanh': [['tu-vi-hang-ngay', 'Vận hôm nay của con giáp'], ['boi-bien-so-xe', 'Biển số xe hợp mệnh'], ['xem-ngay', 'Giờ hoàng đạo trong ngày']],
  'xem-ngay-nhap-trach': [['la-ban', 'Kê bàn thờ, bếp, giường đúng hướng'], ['thuoc-lo-ban', 'Kích thước cửa, bàn thờ đẹp'], ['van-khan', 'Văn khấn nhập trạch']],
  // --- Tarot ---
  tarot: [['tarot-tinh-yeu', 'Hỏi riêng chuyện tình cảm'], ['tu-vi-hang-ngay', 'Tử vi hôm nay của con giáp'], ['xem-ngay', 'Giờ tốt và việc nên làm hôm nay']],
  'tarot-tinh-yeu': [['se-duyen', 'Độ hợp hai người theo tuổi'], ['boi-tinh-yeu-theo-ten', 'Hai cái tên hợp nhau không?'], ['cung-hoang-dao-hop-nhau', 'Hai cung hoàng đạo hợp đến đâu']],
  'tarot-cong-viec': [['xem-tuoi-lam-an', 'Hợp tác với ai thì thuận?'], ['xem-ngay-khai-truong', 'Ngày tốt để khởi sự'], ['van-khi', 'Vận công việc từng tháng']],
  'tarot-tai-chinh': [['boi-so-dien-thoai', 'Số điện thoại có hút tài lộc?'], ['van-khi', 'Tháng nào vận tốt'], ['la-ban', 'Hướng tài lộc theo tuổi']],
  'tarot-ban-than': [['than-so-hoc', 'Con số chủ đạo của bạn'], ['luan-van-menh', 'Luận vận mệnh theo ngày sinh'], ['nhan-tuong', 'Đọc tướng mặt qua ảnh']],
  'tarot-moi-quan-he': [['se-duyen', 'Hai người hợp nhau không?'], ['xem-tuoi-lam-an', 'Hợp tuổi khi làm ăn chung'], ['tarot-tinh-yeu', 'Riêng chuyện tình cảm']],
  'tarot-tuan-thang': [['lich-van-trinh', 'Lịch ngày tốt xấu cả tháng'], ['van-khi', 'Điểm vận tháng này'], ['tarot', 'Thông điệp riêng cho hôm nay']],
  // --- Phong thủy ---
  'la-ban': [['thuoc-lo-ban', 'Tra kích thước cửa, bàn thờ'], ['xem-tuoi-xay-nha', 'Năm nay làm nhà được không?'], ['xem-ngay-nhap-trach', 'Ngày về nhà mới']],
  'thuoc-lo-ban': [['la-ban', 'Hướng nhà, bàn thờ hợp tuổi'], ['xem-ngay-nhap-trach', 'Ngày nhập trạch đẹp'], ['han-hoang-oc', 'Hạn Hoang Ốc khi làm nhà']],
  'giai-ma-ten': [['than-so-hoc', 'Thần số học từ họ tên'], ['boi-tinh-yeu-theo-ten', 'Tên hai người hợp nhau không?'], ['bat-tu', 'Mệnh cần bổ sung hành gì?']],
  'boi-so-dien-thoai': [['boi-bien-so-xe', 'Biển số xe hợp mệnh không?'], ['giai-ma-ten', 'Ngũ hành trong tên bạn'], ['tarot-tai-chinh', 'Tarot về tiền bạc']],
  'boi-bien-so-xe': [['boi-so-dien-thoai', 'Số điện thoại của bạn thì sao?'], ['xem-ngay-xuat-hanh', 'Ngày tốt để đi xa'], ['la-ban', 'Hướng hợp tuổi']],
  // --- Tình duyên ---
  'se-duyen': [['bat-tu-hop-hon', 'So kỹ tứ trụ hai người'], ['xem-tuoi-ket-hon', 'Năm nào cưới thì thuận?'], ['tarot-tinh-yeu', 'Rút bài hỏi chuyện tình cảm']],
  'xem-tuoi-ket-hon': [['xem-ngay-cuoi-hoi', 'Chọn ngày cưới đẹp'], ['han-kim-lau', 'Tuổi cưới có phạm Kim Lâu?'], ['se-duyen', 'Độ hợp của hai người']],
  'bat-tu-hop-hon': [['xem-ngay-cuoi-hoi', 'Ngày cưới hỏi đẹp'], ['xem-tuoi-sinh-con', 'Năm sinh con hợp tuổi bố mẹ'], ['se-duyen', 'Se duyên theo tuổi, ngũ hành']],
  'boi-tinh-yeu-theo-ten': [['se-duyen', 'Hợp tuổi đến đâu?'], ['cung-hoang-dao-hop-nhau', 'Hai cung hoàng đạo hợp không?'], ['giai-ma-ten', 'Giải mã từng chữ trong tên']],
  'cung-hoang-dao-hop-nhau': [['se-duyen', 'Thử theo tuổi và ngũ hành'], ['tarot-tinh-yeu', 'Tarot cho chuyện tình cảm'], ['boi-tinh-yeu-theo-ten', 'Bói tình yêu theo tên']],
  // --- Xem tuổi ---
  'xem-tuoi-xay-nha': [['la-ban', 'Hướng nhà hợp tuổi'], ['thuoc-lo-ban', 'Kích thước cửa đẹp'], ['xem-ngay-nhap-trach', 'Ngày về nhà mới']],
  'xem-tuoi-sinh-con': [['bat-tu-hop-hon', 'Tứ trụ của hai vợ chồng'], ['giai-ma-ten', 'Đặt tên hợp mệnh cho con'], ['than-so-hoc', 'Con số chủ đạo theo ngày sinh']],
  'xem-tuoi-lam-an': [['xem-ngay-khai-truong', 'Ngày khai trương, ký kết'], ['tarot-cong-viec', 'Tarot cho công việc'], ['boi-so-dien-thoai', 'Số điện thoại kinh doanh']],
  'xem-tuoi-xong-dat': [['gieo-que-dau-nam', 'Xin quẻ đầu năm'], ['xem-van-han-nam', 'Vận hạn năm mới'], ['van-khan', 'Văn khấn giao thừa, mùng một']],
  // --- Xem bói qua ảnh ---
  'chi-tay': [['nhan-tuong', 'Đọc thêm tướng mặt'], ['xem-not-ruoi', 'Ý nghĩa nốt ruồi'], ['la-so-tu-vi', 'Lá số tử vi theo ngày giờ sinh']],
  'nhan-tuong': [['chi-tay', 'Xem thêm chỉ tay'], ['xem-not-ruoi', 'Nốt ruồi trên mặt nói gì?'], ['than-so-hoc', 'Thần số học theo ngày sinh']],
  'xem-not-ruoi': [['nhan-tuong', 'Đọc toàn bộ tướng mặt'], ['chi-tay', 'Bốn đường chỉ tay chính'], ['xem-chu-ky', 'Tính cách qua chữ ký']],
  'xem-chu-ky': [['giai-ma-ten', 'Ngũ hành trong tên bạn'], ['nhan-tuong', 'Đọc tướng mặt'], ['than-so-hoc', 'Biểu đồ tên trong thần số học']],
  // --- Đời sống ---
  'giai-mong': [['kinh-dich', 'Gieo quẻ hỏi điềm báo'], ['xin-xam', 'Xin một quẻ xăm'], ['tu-vi-hang-ngay', 'Tử vi hôm nay']],
  'van-khan': [['xem-ngay', 'Chọn ngày tốt cho việc cúng lễ'], ['dem-nguoc', 'Còn bao lâu đến rằm, mùng một'], ['xem-van-han-nam', 'Vận hạn năm nay']],
  'dem-nguoc': [['van-khan', 'Văn khấn cho dịp sắp tới'], ['xem-ngay', 'Ngày tốt xấu'], ['gieo-que-dau-nam', 'Quẻ đầu năm']],
};

const byId = new Map(TOOLS.map((t) => [t.id, t]));
/** Gợi ý của công cụ con đã gộp: dùng của công cụ cha. */
const PARENT: Record<string, string> = {
  'tu-vi-tuan': 'tu-vi-hang-ngay', 'tu-vi-thang': 'tu-vi-hang-ngay', 'tu-vi-nam': 'tu-vi-hang-ngay',
};

/** Bảng gợi ý đã lọc: chỉ công cụ hiển thị, đã mở, khác chính nó. Công cụ ẩn dùng gợi ý của cha, hoặc nhóm Tử vi. */
export const RELATED: Record<string, RelatedTool[]> = Object.fromEntries(
  TOOLS.map((t) => {
    const src = RAW[t.id] ?? RAW[PARENT[t.id] ?? ''] ?? (t.group === 'tu-vi' ? RAW['la-so-tu-vi'] : []);
    const list = src
      .filter(([id]) => id !== t.id && byId.get(id)?.ready && !byId.get(id)?.hidden)
      .map(([id, hook]) => ({ id, hook }));
    return [t.id, list];
  }),
);

/** Mã công cụ có trong bảng gốc (cho test). */
export const RELATED_SOURCE = RAW;
