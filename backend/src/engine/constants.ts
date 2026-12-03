// Hằng số Tử Vi Đẩu Số — trường phái Việt Nam (Thái Thứ Lang / Vân Đằng).
// Quy ước chỉ số địa chi: 0=Tý, 1=Sửu, 2=Dần, ... 11=Hợi.

export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];

export const GIO_RANGES = [
  '23:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59', '07:00–08:59', '09:00–10:59',
  '11:00–12:59', '13:00–14:59', '15:00–16:59', '17:00–18:59', '19:00–20:59', '21:00–22:59',
];

export type Hanh = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

/** Ngũ hành của địa chi (dùng xét cung). */
export const CHI_HANH: Hanh[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

/** Tên 12 cung chức, theo thứ tự nghịch từ Mệnh (Mệnh, rồi lùi 1 cung là Huynh Đệ...). */
export const CUNG_CHUC = [
  'Mệnh', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Tài Bạch', 'Tật Ách',
  'Thiên Di', 'Nô Bộc', 'Quan Lộc', 'Điền Trạch', 'Phúc Đức', 'Phụ Mẫu',
];

export const CHINH_TINH = [
  'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ',
  'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân',
] as const;

// ---- Nạp âm 60 hoa giáp ----
const NAP_AM_NAMES = [
  'Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa',
  'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ',
  'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc',
  'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim',
  'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy',
];

/** Thứ tự trong 60 hoa giáp (0 = Giáp Tý). */
export function giapTyIndex(can: number, chi: number): number {
  for (let i = 0; i < 60; i++) if (i % 10 === can && i % 12 === chi) return i;
  throw new Error(`Can chi không hợp lệ: ${can}/${chi}`);
}

export function napAm(can: number, chi: number): { name: string; hanh: Hanh } {
  const name = NAP_AM_NAMES[Math.floor(giapTyIndex(can, chi) / 2)];
  const hanh = name.split(' ').pop() as Hanh;
  return { name, hanh };
}

/** Cục theo hành nạp âm của can chi cung Mệnh. */
export const CUC_BY_HANH: Record<Hanh, { so: number; ten: string }> = {
  Thủy: { so: 2, ten: 'Thủy nhị cục' },
  Mộc: { so: 3, ten: 'Mộc tam cục' },
  Kim: { so: 4, ten: 'Kim tứ cục' },
  Thổ: { so: 5, ten: 'Thổ ngũ cục' },
  Hỏa: { so: 6, ten: 'Hỏa lục cục' },
};

/** Ngũ hành tương sinh: SINH[a] = hành mà a sinh ra. */
export const SINH: Record<Hanh, Hanh> = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' };
/** Ngũ hành tương khắc: KHAC[a] = hành mà a khắc. */
export const KHAC: Record<Hanh, Hanh> = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' };

// ---- Bảng an sao theo Can năm ----
export const LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
export const THIEN_KHOI = [1, 0, 11, 11, 1, 0, 1, 6, 3, 3];
export const THIEN_VIET = [7, 8, 9, 9, 7, 8, 7, 2, 5, 5];
export const THIEN_QUAN = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
export const THIEN_PHUC = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5];
export const LUU_HA = [9, 10, 7, 8, 5, 6, 4, 3, 11, 2];
export const THIEN_TRU = [5, 6, 0, 5, 6, 8, 2, 6, 9, 10];
export const VAN_TINH = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];

/** Tứ hóa theo Can: [Lộc, Quyền, Khoa, Kỵ]. Năm Nhâm theo sách Việt: Khoa ở Thiên Phủ. */
export const TU_HOA: string[][] = [
  ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], // Giáp
  ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'], // Ất
  ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], // Bính
  ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'], // Đinh
  ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], // Mậu
  ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'], // Kỷ
  ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], // Canh
  ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'], // Tân
  ['Thiên Lương', 'Tử Vi', 'Thiên Phủ', 'Vũ Khúc'], // Nhâm
  ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'], // Quý
];
export const HOA_NAMES = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'] as const;
export type HoaName = (typeof HOA_NAMES)[number];

// ---- Các vòng sao ----
export const VONG_BAC_SI = [
  'Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư',
  'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ',
];
export const VONG_THAI_TUE = [
  'Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù',
  'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù',
];
export const VONG_TRUONG_SINH = [
  'Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy',
  'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng',
];
/** Cung khởi Trường Sinh theo hành của Cục. */
export const TRUONG_SINH_START: Record<Hanh, number> = { Thủy: 8, Thổ: 8, Mộc: 11, Kim: 5, Hỏa: 2 };

// ---- Theo tam hợp năm sinh (nhóm địa chi) ----
/** Nhóm tam hợp: 0=Thân Tý Thìn, 1=Tỵ Dậu Sửu, 2=Dần Ngọ Tuất, 3=Hợi Mão Mùi. */
export function tamHopGroup(chi: number): 0 | 1 | 2 | 3 {
  if ([8, 0, 4].includes(chi)) return 0;
  if ([5, 9, 1].includes(chi)) return 1;
  if ([2, 6, 10].includes(chi)) return 2;
  return 3;
}
export const THIEN_MA_BY_GROUP = [2, 11, 8, 5];
export const DAO_HOA_BY_GROUP = [9, 6, 3, 0];
export const HOA_CAI_BY_GROUP = [4, 1, 10, 7];
export const KIEP_SAT_BY_GROUP = [5, 2, 11, 8];
export const HOA_TINH_START = [2, 3, 1, 9];
export const LINH_TINH_START = [10, 10, 3, 10];
/** Tiểu hạn khởi cung theo nhóm tam hợp năm sinh. */
export const TIEU_HAN_START = [10, 7, 4, 1];

// ---- Mệnh chủ / Thân chủ (theo địa chi năm sinh — lối Việt) ----
export const MENH_CHU = ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'];
export const THAN_CHU = ['Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ', 'Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'];

// ---- Miếu / Vượng / Đắc / Bình / Hãm ----
export type Brightness = 'M' | 'V' | 'Đ' | 'B' | 'H';
export const BRIGHTNESS_LABEL: Record<Brightness, string> = { M: 'Miếu', V: 'Vượng', Đ: 'Đắc', B: 'Bình', H: 'Hãm' };

const b = (s: string) => s.split(' ') as Brightness[];
/** Độ sáng 14 chính tinh, theo thứ tự Tý → Hợi. */
export const CHINH_TINH_BRIGHTNESS: Record<string, Brightness[]> = {
  'Tử Vi': b('B Đ M B V M M Đ M B V B'),
  'Thiên Cơ': b('Đ Đ H M M V Đ Đ V M M H'),
  'Thái Dương': b('H Đ V M V V M Đ B H H H'),
  'Vũ Khúc': b('V M V Đ M H V M V Đ M H'),
  'Thiên Đồng': b('V H M Đ H Đ H H M H H Đ'),
  'Liêm Trinh': b('V Đ V H M H V Đ V H M H'),
  'Thiên Phủ': b('M B M B V Đ M Đ M B V Đ'),
  'Thái Âm': b('V Đ H H H H H Đ V M M M'),
  'Tham Lang': b('H M Đ H V H H M Đ H V H'),
  'Cự Môn': b('V H V M H H V H Đ M H Đ'),
  'Thiên Tướng': b('V Đ M H V Đ V Đ M H V Đ'),
  'Thiên Lương': b('V Đ V V M H M Đ V H M H'),
  'Thất Sát': b('M Đ M H H V M Đ M H H V'),
  'Phá Quân': b('M V H H Đ H M V H H Đ H'),
};

const dh = (good: number[]): Brightness[] => Array.from({ length: 12 }, (_, i) => (good.includes(i) ? 'Đ' : 'H'));
/** Độ sáng một số sát tinh (chỉ phân Đắc / Hãm). */
export const PHU_TINH_BRIGHTNESS: Record<string, Brightness[]> = {
  'Kình Dương': dh([1, 4, 7, 10]),
  'Đà La': dh([1, 4, 7, 10]),
  'Hỏa Tinh': dh([2, 3, 4, 5, 6]),
  'Linh Tinh': dh([2, 3, 4, 5, 6]),
  'Địa Không': dh([2, 5, 8, 11]),
  'Địa Kiếp': dh([2, 5, 8, 11]),
};

// ---- Phân loại phụ tinh để hiển thị ----
export const HUNG_TINH = new Set([
  'Kình Dương', 'Đà La', 'Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh',
  'Thiên Hình', 'Thiên Riêu', 'Thiên Khốc', 'Thiên Hư', 'Cô Thần', 'Quả Tú', 'Kiếp Sát',
  'Phá Toái', 'Thiên Không', 'Thiên Thương', 'Thiên Sứ', 'Thiên La', 'Địa Võng', 'Lưu Hà',
  'Tiểu Hao', 'Đại Hao', 'Phi Liêm', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ',
  'Tang Môn', 'Bạch Hổ', 'Điếu Khách', 'Tuế Phá', 'Quan Phù', 'Tử Phù', 'Trực Phù', 'Hóa Kỵ',
]);

/** Các sát tinh nặng (Lục sát) — dùng khi chấm điểm cung. */
export const LUC_SAT = ['Kình Dương', 'Đà La', 'Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh'];
/** Các cát tinh chính (Lục cát + Lộc Tồn, Thiên Mã) — dùng khi chấm điểm cung. */
export const LUC_CAT = ['Văn Xương', 'Văn Khúc', 'Tả Phù', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn'];

/** Ngũ hành của sao — để tô màu (Kim xám, Mộc xanh, Thủy đen/lam, Hỏa đỏ, Thổ vàng). */
export const STAR_HANH: Record<string, Hanh> = {
  'Tử Vi': 'Thổ', 'Thiên Cơ': 'Mộc', 'Thái Dương': 'Hỏa', 'Vũ Khúc': 'Kim', 'Thiên Đồng': 'Thủy',
  'Liêm Trinh': 'Hỏa', 'Thiên Phủ': 'Thổ', 'Thái Âm': 'Thủy', 'Tham Lang': 'Thủy', 'Cự Môn': 'Thủy',
  'Thiên Tướng': 'Thủy', 'Thiên Lương': 'Mộc', 'Thất Sát': 'Kim', 'Phá Quân': 'Thủy',
  'Lộc Tồn': 'Thổ', 'Kình Dương': 'Kim', 'Đà La': 'Kim', 'Thiên Khôi': 'Hỏa', 'Thiên Việt': 'Hỏa',
  'Văn Xương': 'Kim', 'Văn Khúc': 'Thủy', 'Tả Phù': 'Thổ', 'Hữu Bật': 'Thủy', 'Địa Không': 'Hỏa',
  'Địa Kiếp': 'Hỏa', 'Hỏa Tinh': 'Hỏa', 'Linh Tinh': 'Hỏa', 'Thiên Mã': 'Hỏa', 'Thiên Hình': 'Hỏa',
  'Thiên Riêu': 'Thủy', 'Thiên Y': 'Thủy', 'Thai Phụ': 'Kim', 'Phong Cáo': 'Thổ', 'Tam Thai': 'Thủy',
  'Bát Tọa': 'Mộc', 'Ân Quang': 'Mộc', 'Thiên Quý': 'Thổ', 'Long Trì': 'Thủy', 'Phượng Các': 'Thổ',
  'Giải Thần': 'Mộc', 'Hồng Loan': 'Thủy', 'Thiên Hỷ': 'Thủy', 'Thiên Khốc': 'Kim', 'Thiên Hư': 'Thủy',
  'Cô Thần': 'Thổ', 'Quả Tú': 'Thổ', 'Đào Hoa': 'Mộc', 'Hoa Cái': 'Kim', 'Kiếp Sát': 'Hỏa',
  'Phá Toái': 'Hỏa', 'Thiên Đức': 'Hỏa', 'Nguyệt Đức': 'Hỏa', 'Thiên Không': 'Hỏa', 'Thiên Tài': 'Thổ',
  'Thiên Thọ': 'Thổ', 'Thiên Thương': 'Thổ', 'Thiên Sứ': 'Thủy', 'Thiên La': 'Thổ', 'Địa Võng': 'Thổ',
  'Thiên Quan': 'Hỏa', 'Thiên Phúc': 'Thổ', 'Lưu Hà': 'Thủy', 'Thiên Trù': 'Thổ', 'Văn Tinh': 'Hỏa',
  'Quốc Ấn': 'Thổ', 'Đường Phù': 'Mộc', 'Đẩu Quân': 'Hỏa', 'Thiên Giải': 'Hỏa', 'Địa Giải': 'Thổ',
  'Bác Sĩ': 'Thủy', 'Lực Sĩ': 'Hỏa', 'Thanh Long': 'Thủy', 'Tiểu Hao': 'Hỏa', 'Tướng Quân': 'Mộc',
  'Tấu Thư': 'Kim', 'Phi Liêm': 'Hỏa', 'Hỷ Thần': 'Hỏa', 'Bệnh Phù': 'Thổ', 'Đại Hao': 'Hỏa',
  'Phục Binh': 'Hỏa', 'Quan Phủ': 'Hỏa', 'Thái Tuế': 'Hỏa', 'Thiếu Dương': 'Hỏa', 'Tang Môn': 'Mộc',
  'Thiếu Âm': 'Thủy', 'Quan Phù': 'Hỏa', 'Tử Phù': 'Kim', 'Tuế Phá': 'Hỏa', 'Long Đức': 'Thủy',
  'Bạch Hổ': 'Kim', 'Phúc Đức': 'Thổ', 'Điếu Khách': 'Hỏa', 'Trực Phù': 'Kim',
  'Hóa Lộc': 'Mộc', 'Hóa Quyền': 'Mộc', 'Hóa Khoa': 'Thủy', 'Hóa Kỵ': 'Thủy',
};

export const mod12 = (n: number) => ((n % 12) + 12) % 12;
