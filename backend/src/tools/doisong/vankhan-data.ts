// Văn khấn cổ truyền, soạn theo bố cục thường dùng trong các sách văn khấn Việt Nam.
import { fold } from './util';

export type KhanCat = 'hang-thang' | 'tet' | 'le' | 'gia-tien' | 'nha-cua' | 'gia-dinh' | 'den-chua';

export const KHAN_CATS: [KhanCat, string][] = [
  ['hang-thang', 'Mùng 1 & Rằm'],
  ['tet', 'Tết Nguyên Đán'],
  ['le', 'Lễ trong năm'],
  ['gia-tien', 'Gia tiên'],
  ['nha-cua', 'Nhà cửa & làm ăn'],
  ['gia-dinh', 'Gia đình'],
  ['den-chua', 'Đền chùa'],
];

export interface VanKhan {
  id: string;
  title: string;
  cat: KhanCat;
  /** Khi nào khấn. */
  when: string;
  /** Lễ vật gợi ý. */
  offerings: string;
  text: string;
}

const PHAT = 'Nam mô A Di Đà Phật! (3 lần)';
const CHIN_PHUONG = 'Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.';
const TIN_CHU = 'Tín chủ (chúng) con là: ……………………\nNgụ tại: ……………………';
const DATE = 'Hôm nay là ngày …… tháng …… năm …… (âm lịch).';
const END = 'Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.';

interface KhanParts {
  lay: string[];
  date?: string;
  body: string[];
  end?: string;
  /** Lễ Phật không thắp "chín phương Trời". */
  noChinPhuong?: boolean;
}

/** Ghép bài khấn theo bố cục truyền thống: niệm Phật → kính lạy → ngày → tín chủ → lời khấn → kết. */
export function khan({ lay, date = DATE, body, end = END, noChinPhuong }: KhanParts): string {
  return [
    PHAT,
    ...(noChinPhuong ? [] : [CHIN_PHUONG]),
    ...lay.map((l) => `Con kính lạy ${l}.`),
    '',
    date,
    TIN_CHU,
    '',
    ...body,
    '',
    end,
    PHAT,
  ].join('\n');
}

const THAN_LINH = [
  'Hoàng thiên Hậu thổ chư vị Tôn thần',
  'ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần',
];
const GIA_TIEN = ['các cụ Tổ khảo, Tổ tỷ, chư vị Hương linh nội ngoại họ ……'];

export const VAN_KHAN: VanKhan[] = [
  {
    id: 'mung-1-gia-tien',
    title: 'Văn khấn gia tiên ngày mùng Một',
    cat: 'hang-thang',
    when: 'Sáng mùng 1 âm lịch hằng tháng.',
    offerings: 'Hương, hoa tươi, quả, nước sạch, trầu cau; có thể thêm mâm cơm chay hoặc mặn.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày mùng Một tháng …… năm …… (âm lịch).',
      body: [
        'Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương dâng lên trước án.',
        'Chúng con kính mời ngài Bản gia Thổ địa, Táo quân, chư vị Tôn thần cùng các cụ Tổ tiên nội ngoại về đây chứng giám lòng thành, thụ hưởng lễ vật.',
        'Cúi xin phù hộ độ trì cho toàn gia chúng con tháng mới được mạnh khỏe, bình an, công việc hanh thông, gia đạo hưng long, mọi sự tốt lành.',
      ],
    }),
  },
  {
    id: 'ram-gia-tien',
    title: 'Văn khấn gia tiên ngày Rằm',
    cat: 'hang-thang',
    when: 'Ngày 15 âm lịch hằng tháng.',
    offerings: 'Hương, hoa, quả, nước, trầu cau, đèn nến; có thể thêm mâm cơm.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày Rằm tháng …… năm …… (âm lịch).',
      body: [
        'Nhân tiết Rằm, tín chủ con thành tâm sắm lễ, hương hoa trà quả, thắp nén tâm hương dâng lên trước án.',
        'Kính mời các vị Tôn thần, các cụ Tổ tiên về chứng giám, thụ hưởng lễ vật.',
        'Cúi xin phù hộ cho gia đình chúng con thân tâm an lạc, làm ăn thuận lợi, con cháu chăm ngoan, mọi điều như ý.',
      ],
    }),
  },
  {
    id: 'mung-1-ram-than-linh',
    title: 'Văn khấn Thần linh, Thổ công mùng Một và Rằm',
    cat: 'hang-thang',
    when: 'Mùng 1 và ngày Rằm, khấn trước khi khấn gia tiên.',
    offerings: 'Hương, hoa, quả, trầu cau, rượu, vàng mã.',
    text: khan({
      lay: [
        'Hoàng thiên Hậu thổ chư vị Tôn thần',
        'ngài Đông Trù Tư mệnh Táo phủ Thần quân',
        'ngài Bản gia Thổ địa Long mạch Tôn thần',
        'các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần',
      ],
      body: [
        'Tín chủ con thành tâm sắm sửa hương hoa lễ vật, dâng lên trước án, kính mời chư vị Tôn thần giáng lâm chứng giám.',
        'Cúi xin chư vị Tôn thần thương xót tín chủ, phù hộ cho cả nhà chúng con được bình an, tai qua nạn khỏi, lộc tài tăng tiến, cầu gì được nấy, ước gì được nên.',
      ],
    }),
  },
  {
    id: 'than-tai-hang-ngay',
    title: 'Văn khấn Thần Tài, Thổ Địa hằng ngày',
    cat: 'nha-cua',
    when: 'Sáng sớm mỗi ngày hoặc mùng 1, Rằm, khi mở cửa hàng.',
    offerings: 'Hương, hoa tươi, nước sạch, quả; có thể thêm rượu, thuốc lá, bánh kẹo.',
    text: khan({
      lay: ['ngài Thần Tài vị tiền', 'ngài Thổ Địa, Long Mạch Tôn thần', 'các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần'],
      body: [
        'Tín chủ con thành tâm sửa biện hương hoa, phẩm vật dâng lên trước án, kính mời ngài Thần Tài, Thổ Địa giáng lâm chứng giám.',
        'Cúi xin các ngài phù hộ cho tín chủ buôn may bán đắt, khách hàng tấp nập, tiền vào như nước, lộc tài dồi dào, công việc kinh doanh ngày càng phát đạt.',
      ],
    }),
  },
  {
    id: 'via-than-tai',
    title: 'Văn khấn ngày vía Thần Tài (mùng 10 tháng Giêng)',
    cat: 'tet',
    when: 'Ngày mùng 10 tháng Giêng âm lịch.',
    offerings: 'Hương, hoa, quả, tam sên (thịt luộc, trứng, tôm), cá lóc nướng, vàng mã, rượu.',
    text: khan({
      lay: ['ngài Thần Tài vị tiền', 'ngài Thổ Địa, Long Mạch Tôn thần', 'các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần'],
      date: 'Hôm nay là ngày mùng Mười tháng Giêng năm …… (âm lịch), ngày vía Thần Tài.',
      body: [
        'Nhân dịp đầu xuân năm mới, tín chủ con thành tâm sắm sửa lễ vật, hương hoa, trà quả dâng lên trước án.',
        'Cúi xin ngài Thần Tài, Thổ Địa chứng giám lòng thành, phù hộ cho tín chủ một năm buôn bán hanh thông, tài lộc dồi dào, vạn sự như ý, gia đạo an khang.',
      ],
    }),
  },
  {
    id: 'ong-cong-ong-tao',
    title: 'Văn khấn ông Công ông Táo (23 tháng Chạp)',
    cat: 'tet',
    when: 'Ngày 23 tháng Chạp, cúng trước 12 giờ trưa.',
    offerings: 'Mũ ông Công (2 mũ nam, 1 mũ nữ), áo, hia, cá chép (sống hoặc giấy), hương hoa, mâm cơm hoặc xôi, gà, vàng mã.',
    text: khan({
      lay: ['ngài Đông Trù Tư mệnh Táo phủ Thần quân'],
      date: 'Hôm nay là ngày 23 tháng Chạp năm …… (âm lịch).',
      body: [
        'Tín chủ con cùng toàn gia thành tâm sắm sửa hương hoa, lễ vật, mũ áo, cá chép dâng lên trước án, kính tiễn Táo quân về chầu Ngọc Hoàng Thượng đế.',
        'Trong năm qua, nếu gia đình chúng con có điều gì sơ suất, lỡ lầm, cúi xin Táo quân lượng thứ và tâu với Thiên đình những điều tốt đẹp.',
        'Cúi xin Táo quân phù hộ cho gia đình chúng con năm mới mạnh khỏe, bình an, làm ăn phát đạt, con cháu hiếu thảo, gia đạo hưng long.',
      ],
    }),
  },
  {
    id: 'tat-nien',
    title: 'Văn khấn tất niên (chiều 30 Tết)',
    cat: 'tet',
    when: 'Chiều 30 (hoặc 29) tháng Chạp.',
    offerings: 'Mâm cơm tất niên, bánh chưng, hương hoa, mâm ngũ quả, rượu, vàng mã.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày 30 tháng Chạp năm …… (âm lịch).',
      body: [
        'Năm cũ sắp qua, tín chủ con cùng toàn gia thành tâm sắm sửa lễ vật, hương hoa, cỗ bàn dâng lên trước án, kính cáo tất niên.',
        'Kính mời các vị Tôn thần, các cụ Tổ tiên nội ngoại về chứng giám lòng thành, thụ hưởng lễ vật, đón Tết cùng con cháu.',
        'Cúi xin phù hộ cho cả nhà năm mới an khang thịnh vượng, sức khỏe dồi dào, vạn sự cát tường.',
      ],
    }),
  },
  {
    id: 'giao-thua-ngoai-troi',
    title: 'Văn khấn giao thừa ngoài trời',
    cat: 'tet',
    when: 'Thời khắc giao thừa, bày lễ ở sân hoặc trước cửa nhà.',
    offerings: 'Gà luộc, xôi, bánh chưng, hương hoa, quả, rượu, mũ áo quan Hành khiển, vàng mã.',
    text: khan({
      lay: [
        'Đức Đương lai Hạ giới Thái Tuế Chí đức Tôn thần',
        'ngài Cựu niên Đương cai Hành khiển cùng phán quan',
        'ngài Tân niên Đương cai Hành khiển cùng phán quan',
        'ngài Bản cảnh Thành hoàng, Thổ địa, Táo quân, Long mạch và chư vị Tôn thần',
      ],
      date: 'Nay phút giao thừa năm cũ …… sang năm mới …….',
      body: [
        'Tín chủ con thành tâm sắm sửa hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương dâng lên trước án.',
        'Kính tiễn quan Cựu niên Hành khiển về chầu Thiên đình, kính đón quan Tân niên Hành khiển giáng hạ.',
        'Cúi xin các ngài phù hộ cho toàn gia chúng con năm mới bình an, mạnh khỏe, lộc tài vượng tiến, vạn sự tốt lành.',
      ],
    }),
  },
  {
    id: 'giao-thua-trong-nha',
    title: 'Văn khấn giao thừa trong nhà',
    cat: 'tet',
    when: 'Sau khi cúng giao thừa ngoài trời.',
    offerings: 'Mâm cỗ, bánh chưng, mâm ngũ quả, hương hoa, đèn nến, rượu.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Nay là phút giao thừa, bước sang năm mới …….',
      body: [
        'Tín chủ con cùng toàn gia thành tâm sắm sửa hương hoa lễ vật, dâng lên trước án, kính mời các vị Tôn thần, các cụ Tổ tiên về đón xuân cùng con cháu.',
        'Cúi xin phù hộ cho cả nhà năm mới sức khỏe dồi dào, gia đạo hòa thuận, công việc hanh thông, con cháu học hành tấn tới.',
      ],
    }),
  },
  {
    id: 'mung-1-tet',
    title: 'Văn khấn gia tiên mùng Một Tết',
    cat: 'tet',
    when: 'Sáng mùng 1 Tết Nguyên Đán.',
    offerings: 'Mâm cỗ ngày Tết, bánh chưng, mứt, mâm ngũ quả, hương hoa, rượu.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày mùng Một tháng Giêng năm …… (âm lịch).',
      body: [
        'Nhân tiết Nguyên Đán, xuân về Tết đến, tín chủ con cùng toàn gia thành tâm sắm lễ dâng lên trước án.',
        'Kính mời các cụ Tổ tiên nội ngoại về hưởng lễ, chung vui ngày Tết cùng con cháu.',
        'Cúi xin phù hộ cho con cháu năm mới an khang, thịnh vượng, mọi điều như ý.',
      ],
    }),
  },
  {
    id: 'hoa-vang',
    title: 'Văn khấn hóa vàng, tiễn ông bà (mùng 3–4 Tết)',
    cat: 'tet',
    when: 'Mùng 3 hoặc mùng 4 Tết, kết thúc những ngày Tết.',
    offerings: 'Mâm cơm, hương hoa, quả, rượu, vàng mã.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      body: [
        'Những ngày Tết đã qua, nay tín chủ con thành tâm sắm lễ, hương hoa, kim ngân dâng lên trước án, kính tiễn các cụ Tổ tiên về nơi âm cảnh.',
        'Lễ bạc lòng thành, cúi xin các cụ thụ hưởng, phù hộ cho con cháu cả năm bình an, làm ăn phát đạt.',
        'Kính xin hóa vàng để các cụ có lộ phí lên đường.',
      ],
    }),
  },
  {
    id: 'ram-thang-gieng',
    title: 'Văn khấn Rằm tháng Giêng (Tết Nguyên Tiêu)',
    cat: 'le',
    when: 'Ngày 15 tháng Giêng âm lịch.',
    offerings: 'Mâm cỗ chay hoặc mặn, hương hoa, quả, chè trôi nước, đèn nến.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày Rằm tháng Giêng năm …… (âm lịch), Tết Thượng Nguyên.',
      body: [
        'Nhân tiết Thượng Nguyên, tín chủ con thành tâm sắm lễ, hương hoa trà quả dâng lên trước án.',
        'Kính mời các vị Tôn thần, các cụ Tổ tiên về chứng giám, thụ hưởng lễ vật.',
        'Cúi xin phù hộ cho toàn gia cả năm bình an, sức khỏe, tài lộc hanh thông.',
      ],
    }),
  },
  {
    id: 'thanh-minh',
    title: 'Văn khấn Tết Thanh Minh (tảo mộ)',
    cat: 'le',
    when: 'Tiết Thanh Minh (khoảng đầu tháng 4 dương lịch), khi đi tảo mộ.',
    offerings: 'Hương, hoa, quả, nước, trầu cau, vàng mã; có thể thêm xôi gà.',
    text: khan({
      lay: ['ngài Sơn thần, Thổ địa, chư vị Linh thần cai quản khu mộ này', 'hương linh …… (tên người đã khuất) an táng tại đây'],
      body: [
        'Nhân tiết Thanh Minh, tín chủ con cùng con cháu đến đây sửa sang phần mộ, thành tâm sắm lễ dâng lên.',
        'Kính xin chư vị Linh thần cho phép chúng con được tu sửa, vun đắp phần mộ cho được sạch đẹp, khang trang.',
        'Cúi xin hương linh chứng giám lòng thành, phù hộ cho con cháu bình an, mạnh khỏe, mọi việc tốt lành.',
      ],
    }),
  },
  {
    id: 'vu-lan-gia-tien',
    title: 'Văn khấn gia tiên Rằm tháng Bảy (Vu Lan)',
    cat: 'le',
    when: 'Ngày Rằm tháng Bảy âm lịch (trước 12 giờ trưa).',
    offerings: 'Mâm cơm chay hoặc mặn, hương hoa, quả, vàng mã, quần áo giấy.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN],
      date: 'Hôm nay là ngày Rằm tháng Bảy năm …… (âm lịch), lễ Vu Lan báo hiếu.',
      body: [
        'Nhân tiết Trung Nguyên, mùa Vu Lan báo hiếu, tín chủ con nhớ đến công ơn sinh thành dưỡng dục của Tổ tiên, cha mẹ, thành tâm sắm lễ dâng lên.',
        'Kính mời các cụ Tổ tiên nội ngoại về chứng giám lòng thành, thụ hưởng lễ vật.',
        'Cúi xin phù hộ cho con cháu bình an, hiếu thuận, gia đạo hưng long.',
      ],
    }),
  },
  {
    id: 'cung-chung-sinh',
    title: 'Văn khấn cúng chúng sinh (cô hồn) tháng Bảy',
    cat: 'le',
    when: 'Chiều tối Rằm tháng Bảy, bày lễ ngoài sân hoặc trước cửa.',
    offerings: 'Cháo trắng loãng, gạo muối, bỏng ngô, khoai, bánh kẹo, nước, quần áo giấy, tiền vàng.',
    text: khan({
      lay: ['Đức Phật Di Đà, Đức Bồ Tát Quan Thế Âm, Đức Địa Tạng Vương Bồ Tát', 'ngài Diệm Nhiên Đại sĩ, Thành hoàng, Thổ địa cai quản khu vực này'],
      date: 'Hôm nay là ngày Rằm tháng Bảy năm …… (âm lịch).',
      body: [
        'Tín chủ con thành tâm sắm sửa lễ vật, cháo gạo, bánh trái, đốt nén tâm hương, kính mời các vong linh cô hồn không nơi nương tựa quanh đây về thụ hưởng.',
        'Nguyện cho các vong linh được no đủ, siêu thoát, sớm về cõi an lành.',
        'Cúi xin chư Phật, chư vị Tôn thần chứng giám, phù hộ cho gia đình chúng con bình an.',
      ],
      end: 'Nguyện đem công đức này hướng về khắp tất cả, đệ tử và chúng sinh đều trọn thành Phật đạo.',
    }),
  },
  {
    id: 'gio-cat-ky',
    title: 'Văn khấn ngày giỗ thường (Cát kỵ)',
    cat: 'gia-tien',
    when: 'Ngày giỗ hằng năm của người đã khuất (từ năm thứ ba trở đi).',
    offerings: 'Mâm cỗ giỗ, hương hoa, quả, rượu, trầu cau, vàng mã.',
    text: khan({
      lay: [...THAN_LINH, ...GIA_TIEN, 'hương linh …… (tên người được giỗ)'],
      body: [
        'Hôm nay là ngày giỗ của …… (quan hệ, tên người được giỗ). Tín chủ con cùng toàn gia thành tâm sắm sửa lễ vật, hương hoa, cỗ bàn dâng lên trước án.',
        'Nhớ ơn sinh thành dưỡng dục, công đức như trời biển, con cháu không dám quên.',
        'Kính mời hương linh về chứng giám, thụ hưởng lễ vật; kính mời các cụ Tổ tiên nội ngoại cùng về hâm hưởng.',
        'Cúi xin phù hộ cho con cháu mạnh khỏe, bình an, làm ăn tấn tới, gia đạo thuận hòa.',
      ],
    }),
  },
  {
    id: 'dong-tho',
    title: 'Văn khấn động thổ',
    cat: 'nha-cua',
    when: 'Trước khi khởi công xây dựng, đào móng (chọn ngày giờ tốt).',
    offerings: 'Gà luộc, xôi, hương hoa, quả, trầu cau, rượu, gạo muối, vàng mã.',
    text: khan({
      lay: [
        'Hoàng thiên Hậu thổ chư vị Tôn thần',
        'ngài Kim niên Đương cai Thái Tuế Chí đức Tôn thần',
        'ngài Bản cảnh Thành hoàng, Thổ địa, Long mạch, Táo quân cùng chư vị Tôn thần cai quản trong xứ này',
      ],
      body: [
        'Tín chủ con thành tâm sắm sửa lễ vật dâng lên trước án. Nay tín chủ con khởi công xây dựng (sửa chữa) …… tại ……, chọn được ngày lành tháng tốt, kính cáo chư vị Tôn thần được biết.',
        'Cúi xin chư vị Tôn thần cho phép động thổ, phù hộ cho công trình được thuận lợi, an toàn, thợ thầy bình an, sớm hoàn thành.',
        'Kính mời các vị Tiền chủ, Hậu chủ ở đất này cùng về thụ hưởng lễ vật, phù hộ cho tín chủ.',
      ],
    }),
  },
  {
    id: 'nhap-trach',
    title: 'Văn khấn nhập trạch (về nhà mới)',
    cat: 'nha-cua',
    when: 'Ngày giờ tốt khi dọn về nhà mới.',
    offerings: 'Bếp lửa (hoặc bếp nấu), gạo, muối, nước, hương hoa, quả, mâm cơm hoặc xôi gà, trầu cau, rượu.',
    text: khan({
      lay: ['Hoàng thiên Hậu thổ chư vị Tôn thần', 'ngài Bản cảnh Thành hoàng, Bản xứ Thổ địa, Bản gia Táo quân, Long mạch Tôn thần', 'các vị Tiền chủ, Hậu chủ ngụ tại nhà này'],
      body: [
        'Nay tín chủ con dọn về nhà mới tại ……, chọn được ngày lành tháng tốt, thành tâm sắm sửa lễ vật dâng lên trước án, kính cáo chư vị Tôn thần.',
        'Cúi xin chư vị Tôn thần chấp thuận cho gia đình chúng con được nhập trạch, chứng giám lòng thành.',
        'Cúi xin phù hộ cho toàn gia ở nơi ở mới được an cư lạc nghiệp, mạnh khỏe, làm ăn phát đạt, mọi việc hanh thông.',
      ],
    }),
  },
  {
    id: 'khai-truong',
    title: 'Văn khấn khai trương cửa hàng',
    cat: 'nha-cua',
    when: 'Ngày giờ tốt mở cửa hàng, công ty.',
    offerings: 'Hương hoa, quả, xôi gà (hoặc heo quay), bánh kẹo, rượu, trầu cau, vàng mã.',
    text: khan({
      lay: ['Hoàng thiên Hậu thổ chư vị Tôn thần', 'ngài Thần Tài vị tiền, Thổ Địa, Long mạch Tôn thần', 'ngài Bản cảnh Thành hoàng cùng chư vị Tôn thần cai quản khu vực này'],
      body: [
        'Nay tín chủ con khai trương …… (tên cửa hàng, công ty) tại ……, chọn được ngày lành tháng tốt, thành tâm sắm sửa lễ vật dâng lên trước án.',
        'Cúi xin chư vị Tôn thần chứng giám, phù hộ cho cửa hàng buôn may bán đắt, khách hàng tấp nập, tài lộc dồi dào, công việc làm ăn ngày càng phát đạt.',
      ],
    }),
  },
  {
    id: 'day-thang',
    title: 'Văn khấn cúng đầy tháng cho bé',
    cat: 'gia-dinh',
    when: 'Khi bé tròn 1 tháng tuổi (bé gái thường cúng sớm 2 ngày, bé trai muộn 2 ngày theo tục lệ một số nơi).',
    offerings: 'Mâm cúng 12 bà Mụ và Đức Ông: xôi, chè, gà, hoa quả, 12 phần nhỏ (bánh, trầu cau, giày dép, mũ), hương nến.',
    text: khan({
      lay: ['Đức Đệ nhất Bà Mụ, Đức Đệ nhị Bà Mụ cùng mười hai Bà Mụ', 'Đức Đông Thần, Đức Ông, chư vị Tôn thần'],
      body: [
        'Tín chủ con là …… cùng vợ (chồng) là ……, sinh được con …… (trai/gái), đặt tên là ……. Nay cháu được tròn một tháng tuổi.',
        'Chúng con thành tâm sắm sửa lễ vật, hương hoa dâng lên trước án, kính tạ ơn Bà Mụ, Đức Ông đã che chở cho mẹ tròn con vuông.',
        'Cúi xin chư vị phù hộ cho cháu hay ăn chóng lớn, mạnh khỏe, ngoan ngoãn, được hưởng mọi điều tốt lành.',
      ],
    }),
  },
  {
    id: 'le-phat',
    title: 'Văn khấn lễ Phật ở chùa',
    cat: 'den-chua',
    when: 'Khi đi lễ chùa, khấn tại chính điện (ban Tam Bảo).',
    offerings: 'Hương, hoa tươi, quả, oản, xôi chè (đồ chay). Không dâng đồ mặn, vàng mã lên ban Phật.',
    text: khan({
      noChinPhuong: true,
      lay: [
        'mười phương Chư Phật, Chư Phật mười phương, mười phương Chư Pháp, mười phương Chư Tăng',
        'Đức Phật Thích Ca Mâu Ni, Đức Phật A Di Đà, Đức Bồ Tát Quan Thế Âm, Đức Địa Tạng Vương Bồ Tát',
      ],
      body: [
        'Tín chủ con thành tâm đến trước Phật đài, dâng nén tâm hương, kính lễ Tam Bảo.',
        'Cúi xin Đức Phật từ bi gia hộ cho chúng con và gia đình thân tâm an lạc, phúc thọ khang ninh, tiêu trừ nghiệp chướng, sở cầu như ý.',
        'Chúng con xin nguyện làm lành lánh dữ, giữ tâm trong sạch, sống tốt đời đẹp đạo.',
      ],
      end: 'Nguyện đem công đức này hướng về khắp tất cả, đệ tử và chúng sinh đều trọn thành Phật đạo.',
    }),
  },
  {
    id: 'le-mau',
    title: 'Văn khấn lễ Mẫu (đền, phủ)',
    cat: 'den-chua',
    when: 'Khi đi lễ đền, phủ thờ Mẫu.',
    offerings: 'Hương, hoa, quả, oản, trầu cau, rượu; lễ mặn đặt ở ban Công đồng nếu có.',
    text: khan({
      lay: ['Cửu trùng Thanh vân Lục cung Công chúa', 'Đức Thánh Mẫu Thượng Thiên, Đức Thánh Mẫu Thượng Ngàn, Đức Thánh Mẫu Thoải phủ', 'chư vị Tôn thần, Thánh Hoàng, Thánh Cô, Thánh Cậu'],
      body: [
        'Tín chủ con thành tâm đến trước cửa Mẫu, dâng lễ bạc, nén hương thơm, kính lễ Đức Thánh Mẫu.',
        'Cúi xin Thánh Mẫu ban phúc lành, phù hộ cho chúng con và gia đình sức khỏe dồi dào, lộc tài vượng tiến, gia đạo bình an, vạn sự hanh thông.',
      ],
    }),
  },
  {
    id: 'cung-sao-giai-han',
    title: 'Văn khấn dâng sao giải hạn đầu năm',
    cat: 'le',
    when: 'Tháng Giêng (thường ngày Rằm tháng Giêng), cúng sao chiếu mệnh theo tuổi.',
    offerings: 'Hương, hoa, quả, nến (số nến theo sao), bài vị sao, gạo muối, tiền vàng.',
    text: khan({
      lay: ['Đức Hữu Bắc Đẩu Cửu hàm Giải ách Tinh quân', 'Đức Thượng Thanh Bản mệnh Tinh quân (tên sao chiếu mệnh năm nay)'],
      date: 'Hôm nay là ngày …… tháng Giêng năm …… (âm lịch).',
      body: [
        'Tín chủ con là …… sinh năm ……, năm nay được …… tuổi, gặp sao …… chiếu mệnh.',
        'Tín chủ con thành tâm sắm lễ, hương hoa, đèn nến dâng lên trước án, kính cầu chư vị Tinh quân giáng hạ chứng giám.',
        'Cúi xin chư vị giải trừ vận hạn, ban phúc lành, phù hộ cho tín chủ cả năm an khang, tai qua nạn khỏi, mọi sự tốt lành.',
      ],
    }),
  },
];

export function searchVanKhan(q: string, cat?: KhanCat): VanKhan[] {
  const pool = cat ? VAN_KHAN.filter((v) => v.cat === cat) : VAN_KHAN;
  const f = fold(q);
  if (!f) return pool;
  return pool.filter((v) => fold(`${v.title} ${v.when}`).includes(f));
}
