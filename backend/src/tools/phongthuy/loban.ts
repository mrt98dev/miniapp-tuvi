// Thước Lỗ Ban: 3 loại thước phổ biến ở Việt Nam.
export type RulerId = '52.2' | '42.9' | '38.8';

export interface LoBanCung {
  name: string;
  good: boolean;
  meaning: string;
  subs: string[];
}

export interface Ruler {
  id: RulerId;
  length: number;
  title: string;
  use: string;
  cung: LoBanCung[];
}

const K = (name: string, good: boolean, meaning: string, subs: string[]): LoBanCung => ({ name, good, meaning, subs });

export const RULERS: Record<RulerId, Ruler> = {
  '52.2': {
    id: '52.2',
    length: 52.2,
    title: 'Thước 52,2 cm — thông thủy',
    use: 'Đo khoảng rỗng thông thoáng: lọt lòng cửa đi, cửa sổ, ô thoáng, giếng trời.',
    cung: [
      K('Quý Nhân', true, 'Gia đạo thịnh vượng, làm ăn phát đạt, được quý nhân giúp đỡ.', ['Quyền lộc', 'Trung tín', 'Tác quan', 'Phát đạt', 'Thông minh']),
      K('Hiểm Họa', false, 'Dễ gặp tai họa, hao tán tiền của, con cháu bất hiếu.', ['Án thành', 'Hỗn nhân', 'Thất hiếu', 'Tai họa', 'Trường bệnh']),
      K('Thiên Tai', false, 'Ốm đau, mất mát, gia đạo bất an.', ['Hoàn tử', 'Quan tài', 'Thân tàn', 'Thất tài', 'Hệ quả']),
      K('Thiên Tài', true, 'Được trời ban lộc, con cái hiếu thảo, may mắn tài chính.', ['Thi thơ', 'Văn học', 'Thanh quý', 'Tác lộc', 'Thiên lộc']),
      K('Nhân Lộc', true, 'Gia đình sung túc, công danh thuận lợi, con cái học giỏi.', ['Trí tồn', 'Phú quý', 'Tiến bửu', 'Thập thiện', 'Văn chương']),
      K('Cô Độc', false, 'Hao người, chia ly, cô đơn, con cái không nên người.', ['Bạc nghịch', 'Vô vọng', 'Ly tán', 'Tửu thục', 'Dâm dục']),
      K('Thiên Tặc', false, 'Đề phòng trộm cắp, bệnh tật, tai bay vạ gió.', ['Phong bệnh', 'Chiêu ôn', 'Ôn tài', 'Ngục tù', 'Quan tài']),
      K('Tể Tướng', true, 'Hanh thông mọi mặt, sinh con quý tử, tài lộc dồi dào.', ['Đại tài', 'Thi thơ', 'Hoạch tài', 'Hiếu tử', 'Quý nhân']),
    ],
  },
  '42.9': {
    id: '42.9',
    length: 42.9,
    title: 'Thước 42,9 cm — dương trạch',
    use: 'Đo khối xây dựng đặc: bếp, bệ, bậc tam cấp, chiều cao móng, khung nhà.',
    cung: [
      K('Tài', true, 'Tài lộc, may mắn về tiền bạc.', ['Tài đức', 'Bảo khố', 'Lục hợp', 'Nghênh phúc']),
      K('Bệnh', false, 'Ốm đau, bệnh tật, công việc trắc trở.', ['Thoái tài', 'Công sự', 'Lao chấp', 'Cô quả']),
      K('Ly', false, 'Chia ly, mất mát, gia đình xa cách.', ['Trường khố', 'Kiếp tài', 'Quan quỷ', 'Thất thoát']),
      K('Nghĩa', true, 'Hòa thuận, thêm người, có con quý.', ['Thêm đinh', 'Ích lợi', 'Quý tử', 'Đại cát']),
      K('Quan', true, 'Thăng tiến công danh, may mắn thi cử.', ['Thuận khoa', 'Hoạch tài', 'Tấn ích', 'Phú quý']),
      K('Kiếp', false, 'Tai nạn, mất của, chia lìa.', ['Tử biệt', 'Thoái khẩu', 'Ly hương', 'Tài thất']),
      K('Hại', false, 'Tai họa, thị phi, bệnh tật.', ['Tai chí', 'Tử tuyệt', 'Bệnh lâm', 'Khẩu thiệt']),
      K('Bản', true, 'Bền vững, tiền bạc đến, đỗ đạt hưng vượng.', ['Tài chí', 'Đăng khoa', 'Tiến bảo', 'Hưng vượng']),
    ],
  },
  '38.8': {
    id: '38.8',
    length: 38.8,
    title: 'Thước 38,8 cm — âm phần',
    use: 'Đo đồ nội thất và đồ thờ: bàn thờ, tủ thờ, bài vị, mồ mả.',
    cung: [
      K('Đinh', true, 'Thêm người, con cái đỗ đạt, tài vượng.', ['Phúc tinh', 'Đỗ đạt', 'Tài vượng', 'Đăng khoa']),
      K('Hại', false, 'Thị phi, bệnh tật, tai họa.', ['Khẩu thiệt', 'Lâm bệnh', 'Tử tuyệt', 'Tai chí']),
      K('Vượng', true, 'Hưng vượng, nhiều hỷ sự, thêm phúc.', ['Thiên đức', 'Hỷ sự', 'Tiến bảo', 'Thêm phúc']),
      K('Khổ', false, 'Hao tài, khổ sở, không người nối dõi.', ['Thất thoát', 'Quan quỷ', 'Kiếp tài', 'Vô tự']),
      K('Nghĩa', true, 'Đại cát, tài vượng, lợi ích lâu dài.', ['Đại cát', 'Tài vượng', 'Lợi ích', 'Thiên khố']),
      K('Quan', true, 'Phú quý, tài lộc, khoa cử thuận lợi.', ['Phú quý', 'Tiến bảo', 'Tài lộc', 'Thuận khoa']),
      K('Tử', false, 'Ly hương, tử biệt, mất mát.', ['Ly hương', 'Tử biệt', 'Thoát đinh', 'Thất tài']),
      K('Hưng', true, 'Đăng khoa, sinh quý tử, hưng thịnh.', ['Đăng khoa', 'Quý tử', 'Thêm đinh', 'Hưng vượng']),
      K('Thất', false, 'Cô quả, lao lý, thất thoát tiền bạc.', ['Cô quả', 'Lao chấp', 'Công sự', 'Thoái tài']),
      K('Tài', true, 'Đón phúc, lục hợp, tiền của dồi dào.', ['Nghênh phúc', 'Lục hợp', 'Tiến bảo', 'Tài đức']),
    ],
  },
};

export interface LoBanResult {
  ruler: Ruler;
  cm: number;
  /** Vị trí trong một chu kỳ thước (0 … length). */
  pos: number;
  cycle: number;
  cungIndex: number;
  cung: LoBanCung;
  sub: string;
  subIndex: number;
  /** Phần trăm vị trí trong cung (0–1), để vẽ thước. */
  within: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function measure(cm: number, rulerId: RulerId): LoBanResult {
  const ruler = RULERS[rulerId];
  const L = ruler.length;
  const n = ruler.cung.length;
  const seg = L / n;
  const x = Math.max(0, cm);
  const cycle = Math.floor(x / L + 1e-9);
  let pos = round2(x - cycle * L);
  if (pos >= L) pos = 0;
  const cungIndex = Math.min(n - 1, Math.floor(pos / seg + 1e-9));
  const cung = ruler.cung[cungIndex];
  const inSeg = pos - cungIndex * seg;
  const subLen = seg / cung.subs.length;
  const subIndex = Math.min(cung.subs.length - 1, Math.floor(inSeg / subLen + 1e-9));
  return { ruler, cm: x, pos, cycle, cungIndex, cung, sub: cung.subs[subIndex], subIndex, within: inSeg / seg };
}

export interface GoodRange {
  from: number;
  to: number;
  cung: string;
}

/** Các khoảng kích thước tốt quanh giá trị cm (±span), làm tròn 0,1 cm. */
export function goodRanges(cm: number, rulerId: RulerId, span = 20): GoodRange[] {
  const ruler = RULERS[rulerId];
  const seg = ruler.length / ruler.cung.length;
  const out: GoodRange[] = [];
  const start = Math.max(0, cm - span);
  const end = cm + span;
  const firstCycle = Math.floor(start / ruler.length);
  for (let c = firstCycle; c * ruler.length <= end; c++) {
    ruler.cung.forEach((k, i) => {
      if (!k.good) return;
      const from = c * ruler.length + i * seg;
      const to = from + seg;
      if (to < start || from > end) return;
      // Chừa 0,1 cm hai đầu để tránh ranh giới giữa hai cung.
      out.push({ from: Math.ceil((from + 0.05) * 10) / 10, to: Math.floor((to - 0.05) * 10) / 10, cung: k.name });
    });
  }
  return out.filter((r) => r.to > r.from);
}

export interface Preset {
  label: string;
  ruler: RulerId;
  cm: number;
}

export const PRESETS: Preset[] = [
  { label: 'Cửa chính (rộng)', ruler: '52.2', cm: 127 },
  { label: 'Cửa chính (cao)', ruler: '52.2', cm: 235 },
  { label: 'Cửa sổ', ruler: '52.2', cm: 110 },
  { label: 'Bàn thờ (rộng)', ruler: '38.8', cm: 127 },
  { label: 'Bàn thờ (cao)', ruler: '38.8', cm: 127 },
  { label: 'Giường đôi', ruler: '42.9', cm: 155 },
  { label: 'Bậc tam cấp', ruler: '42.9', cm: 17 },
];
