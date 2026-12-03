// Vận hạn theo quan niệm dân gian Việt Nam: sao Cửu Diệu, bát hạn, Tam Tai, Thái Tuế, Kim Lâu, Hoang Ốc.
// Mọi phép tính dùng TUỔI MỤ = năm xem (âm lịch) − năm sinh (âm lịch) + 1.
import { CHI, tamHopGroup, mod12 } from '../../engine/constants';
import { canChiOfYear, chiOfYear } from '../../engine/birth';

export type Gender = 'nam' | 'nu';
export type Level = 'tot' | 'trung' | 'xau';

export const tuoiMu = (birthLunarYear: number, viewYear: number) => viewYear - birthLunarYear + 1;

// ---------------- Sao chiếu mệnh (Cửu Diệu) ----------------
export type SaoName = 'La Hầu' | 'Thổ Tú' | 'Thủy Diệu' | 'Thái Bạch' | 'Thái Dương' | 'Vân Hán' | 'Kế Đô' | 'Thái Âm' | 'Mộc Đức';

/** Chỉ số = tuổi mụ % 9. Nam: 10 tuổi La Hầu, 11 Thổ Tú, … ; Nữ: 10 tuổi Kế Đô, 11 Vân Hán, … */
export const SAO_NAM: SaoName[] = ['Mộc Đức', 'La Hầu', 'Thổ Tú', 'Thủy Diệu', 'Thái Bạch', 'Thái Dương', 'Vân Hán', 'Kế Đô', 'Thái Âm'];
export const SAO_NU: SaoName[] = ['Thủy Diệu', 'Kế Đô', 'Vân Hán', 'Mộc Đức', 'Thái Âm', 'Thổ Tú', 'La Hầu', 'Thái Dương', 'Thái Bạch'];

export interface SaoInfo {
  name: SaoName;
  level: Level;
  /** Mức độ để hiển thị. */
  label: string;
  effect: string;
  advice: string;
  /** Tháng âm lịch nên để ý (dân gian). */
  watchMonths: number[];
  watchNote: string;
  /** Nghi thức cúng sao theo tục lệ phổ biến (các nơi có thể khác nhau). */
  cung: { ngay: number; nen: number; huong: string };
}

export const SAO_INFO: Record<SaoName, SaoInfo> = {
  'La Hầu': {
    name: 'La Hầu', level: 'xau', label: 'Hung tinh',
    effect: 'Dân gian xem là sao dễ kéo theo chuyện thị phi, giấy tờ, va chạm lời nói; nam giới thường được dặn kỹ hơn.',
    advice: 'Giữ lời ăn tiếng nói, đọc kỹ hợp đồng, tránh đứng ra bảo lãnh; chú ý tai, mắt, đường hô hấp.',
    watchMonths: [1, 7], watchNote: 'tháng Giêng và tháng Bảy',
    cung: { ngay: 8, nen: 9, huong: 'chính Bắc' },
  },
  'Thổ Tú': {
    name: 'Thổ Tú', level: 'trung', label: 'Trung tinh',
    effect: 'Năm dễ có chuyện vặt trong nhà, tiểu nhân quấy nhiễu, đi xa không thật thuận.',
    advice: 'Chọn người cộng sự cẩn thận, hạn chế chuyến đi gấp, giữ hòa khí với hàng xóm, người làm.',
    watchMonths: [4, 8], watchNote: 'tháng Tư và tháng Tám',
    cung: { ngay: 19, nen: 5, huong: 'chính Tây' },
  },
  'Thủy Diệu': {
    name: 'Thủy Diệu', level: 'trung', label: 'Trung tinh (tốt xấu đan xen)',
    effect: 'Có lộc về giao thương, đi lại; nhưng dễ lời ra tiếng vào, nên dè chừng sông nước.',
    advice: 'Tận dụng cơ hội buôn bán nhỏ, nói ít làm nhiều; đi sông nước, bơi lội nên có người đi cùng.',
    watchMonths: [4, 8], watchNote: 'tháng Tư và tháng Tám',
    cung: { ngay: 21, nen: 7, huong: 'chính Bắc' },
  },
  'Thái Bạch': {
    name: 'Thái Bạch', level: 'xau', label: 'Hung tinh (về tiền bạc)',
    effect: 'Dân gian gắn với hao tài, chi tiêu ngoài dự tính, việc làm ăn dễ gặp trục trặc.',
    advice: 'Lập quỹ dự phòng, tránh đầu tư theo phong trào, không cho vay khoản lớn; giữ gìn sức khỏe tiêu hóa.',
    watchMonths: [5], watchNote: 'tháng Năm',
    cung: { ngay: 15, nen: 8, huong: 'chính Tây' },
  },
  'Thái Dương': {
    name: 'Thái Dương', level: 'tot', label: 'Cát tinh',
    effect: 'Sao sáng, chủ thăng tiến, được quý nhân để ý; với nam giới càng thuận, nữ giới cũng có lộc nhưng nên giữ sức.',
    advice: 'Mạnh dạn đề xuất, nhận việc mới, mở rộng quan hệ; nữ giới cân bằng công việc với nghỉ ngơi.',
    watchMonths: [6, 10], watchNote: 'tháng Sáu và tháng Mười là lúc vượng nhất',
    cung: { ngay: 27, nen: 12, huong: 'chính Đông' },
  },
  'Vân Hán': {
    name: 'Vân Hán', level: 'trung', label: 'Trung tinh (hơi xấu)',
    effect: 'Còn gọi Vân Hớn. Dễ nóng nảy, va chạm, chuyện giấy tờ pháp lý; tài lộc không lớn nhưng ít mất mát nếu giữ bình tĩnh.',
    advice: 'Kiềm chế cảm xúc, tránh tranh cãi; lái xe cẩn thận, chú ý an toàn điện, lửa trong nhà.',
    watchMonths: [2, 8], watchNote: 'tháng Hai và tháng Tám',
    cung: { ngay: 29, nen: 15, huong: 'chính Nam' },
  },
  'Kế Đô': {
    name: 'Kế Đô', level: 'xau', label: 'Hung tinh',
    effect: 'Theo dân gian, năm có nhiều điều phiền lòng, chuyện gia đạo, hao tài; nữ giới thường được dặn kỹ hơn.',
    advice: 'Dành thời gian cho gia đình, giữ sức khỏe tinh thần, tránh quyết định tài chính lớn khi đang bực bội.',
    watchMonths: [3, 9], watchNote: 'tháng Ba và tháng Chín',
    cung: { ngay: 18, nen: 21, huong: 'chính Tây' },
  },
  'Thái Âm': {
    name: 'Thái Âm', level: 'tot', label: 'Cát tinh',
    effect: 'Chủ về tài lộc, danh tiếng, tình cảm êm ấm; nữ giới hợp sao này hơn.',
    advice: 'Thích hợp tích lũy, mua sắm tài sản, vun vén gia đình; nữ giới chú ý sức khỏe sinh sản.',
    watchMonths: [9, 11], watchNote: 'tháng Chín thuận lợi, tháng Mười một nên giữ sức',
    cung: { ngay: 26, nen: 7, huong: 'chính Tây' },
  },
  'Mộc Đức': {
    name: 'Mộc Đức', level: 'tot', label: 'Cát tinh',
    effect: 'Sao lành, thuận cho hỷ sự, học hành, các mối quan hệ; công việc tiến triển đều.',
    advice: 'Hợp cưới hỏi, học thêm, mở rộng mối quan hệ; giữ gìn mắt và máu huyết, tránh thức khuya kéo dài.',
    watchMonths: [10, 12], watchNote: 'tháng Mười và tháng Chạp là lúc tốt',
    cung: { ngay: 25, nen: 20, huong: 'chính Đông' },
  },
};

export function saoChieuMenh(age: number, gender: Gender): SaoInfo {
  const i = ((age % 9) + 9) % 9;
  return SAO_INFO[(gender === 'nam' ? SAO_NAM : SAO_NU)[i]];
}

// ---------------- Bát hạn ----------------
export type HanName = 'Huỳnh Tuyền' | 'Tam Kheo' | 'Ngũ Mộ' | 'Thiên Tinh' | 'Toán Tận' | 'Thiên La' | 'Địa Võng' | 'Diêm Vương';

/**
 * Bảng bát hạn: tuổi hàng chục đứng ở một cung, mỗi tuổi lẻ đi tiếp một cung, nên tuổi
 * (chục c, đơn vị d) rơi vào chỉ số (c + d − 2) mod 8. Ví dụ nam: 20, 19, 11 → Tam Kheo; 89 & 90 → Huỳnh Tuyền.
 */
export const HAN_NAM: HanName[] = ['Tam Kheo', 'Ngũ Mộ', 'Thiên Tinh', 'Toán Tận', 'Thiên La', 'Địa Võng', 'Diêm Vương', 'Huỳnh Tuyền'];
export const HAN_NU: HanName[] = ['Thiên Tinh', 'Ngũ Mộ', 'Tam Kheo', 'Huỳnh Tuyền', 'Diêm Vương', 'Địa Võng', 'Thiên La', 'Toán Tận'];

export interface HanInfo { name: HanName; level: Level; label: string; effect: string; advice: string }

export const HAN_INFO: Record<HanName, HanInfo> = {
  'Huỳnh Tuyền': { name: 'Huỳnh Tuyền', level: 'xau', label: 'Hạn nặng', effect: 'Dân gian dặn chú ý sức khỏe, bệnh cũ dễ tái phát.', advice: 'Khám sức khỏe định kỳ, không chủ quan với triệu chứng kéo dài, tránh làm việc quá sức.' },
  'Tam Kheo': { name: 'Tam Kheo', level: 'trung', label: 'Hạn nhẹ', effect: 'Liên quan tay chân, xương khớp, dễ va quẹt nhỏ.', advice: 'Cẩn thận khi chơi thể thao, leo trèo, đi đường trơn; khởi động kỹ trước khi vận động.' },
  'Ngũ Mộ': { name: 'Ngũ Mộ', level: 'trung', label: 'Hạn vừa', effect: 'Dễ hao tài vì chuyện vặt, mất đồ, chi phí phát sinh.', advice: 'Cất giữ giấy tờ, tài sản gọn gàng; ghi chép chi tiêu, tránh mua sắm bốc đồng.' },
  'Thiên Tinh': { name: 'Thiên Tinh', level: 'trung', label: 'Hạn vừa', effect: 'Dễ vướng thị phi, tranh chấp, bị hiểu lầm.', advice: 'Làm việc có văn bản rõ ràng, tránh chuyện người khác, giữ chữ tín.' },
  'Toán Tận': { name: 'Toán Tận', level: 'xau', label: 'Hạn khá nặng', effect: 'Còn gọi Tán Tận; dân gian gắn với hao tổn tiền của, sức lực.', advice: 'Không dồn hết vốn vào một chỗ, giữ khoản dự phòng, nghỉ ngơi điều độ.' },
  'Thiên La': { name: 'Thiên La', level: 'trung', label: 'Hạn vừa', effect: 'Tâm lý dễ bồn chồn, chuyện nhà lấn cấn, việc hay bị chậm.', advice: 'Sắp xếp kế hoạch có dư thời gian, chia sẻ với người thân, giữ nếp sinh hoạt đều.' },
  'Địa Võng': { name: 'Địa Võng', level: 'trung', label: 'Hạn vừa', effect: 'Dễ gặp rắc rối giấy tờ, tai tiếng, chuyện pháp lý.', advice: 'Tuân thủ quy định, kiểm tra kỹ thủ tục, tránh làm ăn mập mờ.' },
  'Diêm Vương': { name: 'Diêm Vương', level: 'xau', label: 'Hạn khá nặng', effect: 'Dân gian dặn để ý sức khỏe người lớn tuổi trong nhà, tin xa.', advice: 'Quan tâm, thăm hỏi ông bà cha mẹ; bản thân giữ sức khỏe, tránh đi đêm một mình.' },
};

/** Bát hạn theo tuổi mụ (bảng truyền thống tính từ 11 tuổi; dưới 11 trả về null). */
export function batHan(age: number, gender: Gender): HanInfo | null {
  if (age < 11) return null;
  const i = (((Math.floor(age / 10) + (age % 10) - 2) % 8) + 8) % 8;
  return HAN_INFO[(gender === 'nam' ? HAN_NAM : HAN_NU)[i]];
}

// ---------------- Quan hệ địa chi ----------------
const LUC_HOP_PAIRS = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const HAI_PAIRS = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const PHA_PAIRS = [[0, 9], [6, 3], [8, 5], [2, 11], [4, 1], [10, 7]];
const HINH_GROUPS = [[2, 5, 8], [1, 10, 7], [0, 3]];
const TU_HINH = [4, 6, 9, 11];
const inPairs = (pairs: number[][], a: number, b: number) => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export interface ChiRelation {
  trung: boolean;
  tamHop: boolean;
  lucHop: boolean;
  xung: boolean;
  hinh: boolean;
  hai: boolean;
  pha: boolean;
}

export function chiRelation(a: number, b: number): ChiRelation {
  a = mod12(a);
  b = mod12(b);
  return {
    trung: a === b,
    tamHop: a !== b && tamHopGroup(a) === tamHopGroup(b),
    lucHop: inPairs(LUC_HOP_PAIRS, a, b),
    xung: mod12(a - b) === 6,
    hinh: a === b ? TU_HINH.includes(a) : HINH_GROUPS.some((g) => g.includes(a) && g.includes(b)),
    hai: inPairs(HAI_PAIRS, a, b),
    pha: inPairs(PHA_PAIRS, a, b),
  };
}

// ---------------- Thái Tuế ----------------
export type ThaiTueKind = 'trực' | 'xung' | 'hình' | 'hại' | 'phá';
export interface ThaiTue { kinds: ThaiTueKind[]; text: string; level: Level }

const THAI_TUE_TEXT: Record<ThaiTueKind, string> = {
  trực: 'Trực Thái Tuế (năm tuổi, cùng chi với năm): dễ có thay đổi lớn, áp lực trách nhiệm tăng.',
  xung: 'Xung Thái Tuế (chi đối xung): biến động mạnh nhất trong các loại phạm — chuyển việc, chuyển chỗ, va chạm.',
  hình: 'Hình Thái Tuế: dễ vướng chuyện thị phi, kiện cáo, hoặc tự gây áp lực cho bản thân.',
  hại: 'Hại Thái Tuế: dễ bị tiểu nhân ngáng đường, hiểu lầm trong quan hệ.',
  phá: 'Phá Thái Tuế: kế hoạch dễ bị xáo trộn, hao tài nhỏ, quan hệ lỏng lẻo.',
};

export function thaiTue(birthChi: number, yearChi: number): ThaiTue {
  const r = chiRelation(birthChi, yearChi);
  const kinds: ThaiTueKind[] = [];
  if (r.trung) kinds.push('trực');
  if (r.xung) kinds.push('xung');
  if (r.hinh && !r.trung) kinds.push('hình');
  if (r.hai) kinds.push('hại');
  if (r.pha) kinds.push('phá');
  if (r.trung && r.hinh) kinds.push('hình'); // tự hình (Thìn, Ngọ, Dậu, Hợi)
  const text = kinds.length ? kinds.map((k) => THAI_TUE_TEXT[k]).join(' ') : 'Không phạm Thái Tuế trong năm này.';
  const level: Level = kinds.includes('xung') || kinds.includes('trực') ? 'xau' : kinds.length ? 'trung' : 'tot';
  return { kinds, text, level };
}

// ---------------- Tam Tai ----------------
/** Chi đầu tiên của 3 năm Tam Tai theo nhóm tam hợp: Thân Tý Thìn → Dần; Tỵ Dậu Sửu → Hợi; Dần Ngọ Tuất → Thân; Hợi Mão Mùi → Tỵ. */
export const TAM_TAI_START = [2, 11, 8, 5];
const TAM_TAI_POS = ['năm đầu', 'năm giữa', 'năm cuối'];

export interface TamTai {
  /** 3 chi của Tam Tai. */
  chis: number[];
  /** 0/1/2 nếu năm xem rơi vào Tam Tai, ngược lại null. */
  pos: number | null;
  posLabel: string | null;
  /** Năm bắt đầu của đợt Tam Tai đang diễn ra (nếu có). */
  currentStart: number | null;
  /** Năm bắt đầu đợt Tam Tai kế tiếp (sau năm xem). */
  nextStart: number;
}

export function tamTai(birthChi: number, viewYear: number): TamTai {
  const start = TAM_TAI_START[tamHopGroup(mod12(birthChi))];
  const chis = [start, mod12(start + 1), mod12(start + 2)];
  const off = mod12(chiOfYear(viewYear) - start);
  const pos = off < 3 ? off : null;
  let nextStart = viewYear + 1;
  while (chiOfYear(nextStart) !== start) nextStart++;
  return {
    chis,
    pos,
    posLabel: pos === null ? null : TAM_TAI_POS[pos],
    currentStart: pos === null ? null : viewYear - pos,
    nextStart,
  };
}

// ---------------- Kim Lâu ----------------
export interface KimLau { pham: boolean; kind: string | null; text: string }
const KIM_LAU: Record<number, [string, string]> = {
  1: ['Kim Lâu Thân', 'ảnh hưởng tới chính bản thân'],
  3: ['Kim Lâu Thê', 'ảnh hưởng tới vợ/chồng'],
  6: ['Kim Lâu Tử', 'ảnh hưởng tới con cái'],
  8: ['Kim Lâu Lục Súc', 'ảnh hưởng tới vật nuôi, kinh tế gia đình'],
};

export function kimLau(age: number): KimLau {
  const r = ((age % 9) + 9) % 9;
  const k = KIM_LAU[r];
  if (!k) return { pham: false, kind: null, text: `Tuổi mụ ${age} chia 9 dư ${r === 0 ? '0 (tính là 9)' : r} — không phạm Kim Lâu.` };
  return { pham: true, kind: k[0], text: `Tuổi mụ ${age} chia 9 dư ${r} — phạm ${k[0]}, theo quan niệm ${k[1]}.` };
}

// ---------------- Hoang Ốc ----------------
export const HOANG_OC = ['Nhất Cát', 'Nhì Nghi', 'Tam Địa Sát', 'Tứ Tấn Tài', 'Ngũ Thọ Tử', 'Lục Hoang Ốc'] as const;
const HOANG_OC_TEXT = [
  'an lành, làm nhà thuận lợi.',
  'thuận lợi, gia đạo hanh thông.',
  'không tốt, dân gian kiêng khởi công.',
  'tốt, chủ tiền tài vào nhà.',
  'xấu, dân gian kiêng làm nhà.',
  'xấu, dân gian cho rằng nhà dễ quạnh hiu.',
];
export interface HoangOc { index: number; name: string; good: boolean; text: string }

/**
 * Đếm trên 6 cung: 10 tuổi ở Nhất Cát, 20 Nhì Nghi, 30 Tam Địa Sát … (mỗi chục sang một cung),
 * rồi mỗi tuổi lẻ tiến thêm một cung → cung thứ (chục + đơn vị) mod 6 (dư 0 là cung 6).
 * Dưới 10 tuổi không xét (trả về null).
 */
export function hoangOc(age: number): HoangOc | null {
  if (age < 10) return null;
  const n = (Math.floor(age / 10) + (age % 10)) % 6;
  const index = n === 0 ? 5 : n - 1;
  const good = index === 0 || index === 1 || index === 3;
  return { index, name: HOANG_OC[index], good, text: `${HOANG_OC[index]} — ${HOANG_OC_TEXT[index]}` };
}

// ---------------- Tổng hợp ----------------
export interface YearReport {
  birthYear: number;
  viewYear: number;
  gender: Gender;
  age: number;
  canChi: string;
  birthCanChi: string;
  sao: SaoInfo;
  han: HanInfo | null;
  tamTai: TamTai;
  thaiTue: ThaiTue;
  kimLau: KimLau;
  hoangOc: HoangOc | null;
  score: number;
  verdict: string;
}

export function yearReport(birthYear: number, gender: Gender, viewYear: number): YearReport {
  const age = tuoiMu(birthYear, viewYear);
  if (age < 1) throw new Error('Năm xem phải từ năm sinh trở đi');
  const birthChi = chiOfYear(birthYear);
  const sao = saoChieuMenh(age, gender);
  const han = batHan(age, gender);
  const tt = tamTai(birthChi, viewYear);
  const th = thaiTue(birthChi, chiOfYear(viewYear));
  const kl = kimLau(age);
  const ho = hoangOc(age);
  let score = 70;
  score += sao.level === 'tot' ? 12 : sao.level === 'xau' ? -14 : -4;
  if (han) score += han.level === 'xau' ? -8 : -3;
  if (tt.pos !== null) score += tt.pos === 1 ? -9 : -7;
  for (const k of th.kinds) score += k === 'xung' ? -9 : k === 'trực' ? -6 : -3;
  score = Math.max(10, Math.min(95, score));
  const verdict =
    score >= 70 ? 'Năm khá thuận — nên tận dụng để phát triển, giữ nhịp đều đặn.'
      : score >= 52 ? 'Năm trung bình — có việc thuận, việc vướng; chuẩn bị kỹ thì vượt qua nhẹ nhàng.'
        : 'Năm cần thận trọng — ưu tiên giữ gìn sức khỏe, tài chính, hạn chế mạo hiểm.';
  return {
    birthYear, viewYear, gender, age,
    canChi: canChiOfYear(viewYear), birthCanChi: canChiOfYear(birthYear),
    sao, han, tamTai: tt, thaiTue: th, kimLau: kl, hoangOc: ho, score, verdict,
  };
}

export function multiYear(birthYear: number, gender: Gender, fromYear: number, count = 10): YearReport[] {
  const out: YearReport[] = [];
  for (let y = fromYear; y < fromYear + count; y++) if (tuoiMu(birthYear, y) >= 1) out.push(yearReport(birthYear, gender, y));
  return out;
}

/** Các năm sắp tới không phạm Kim Lâu. */
export function yearsWithoutKimLau(birthYear: number, fromYear: number, count = 5): number[] {
  const out: number[] = [];
  for (let y = fromYear; out.length < count && y < fromYear + 60; y++) {
    const a = tuoiMu(birthYear, y);
    if (a >= 1 && !kimLau(a).pham) out.push(y);
  }
  return out;
}

/** Các năm sắp tới tốt cho làm nhà: Hoang Ốc cung tốt, không Kim Lâu, không Tam Tai. */
export function goodBuildYears(birthYear: number, fromYear: number, count = 5): number[] {
  const out: number[] = [];
  const chi = chiOfYear(birthYear);
  for (let y = fromYear; out.length < count && y < fromYear + 80; y++) {
    const a = tuoiMu(birthYear, y);
    const ho = hoangOc(a);
    if (ho?.good && !kimLau(a).pham && tamTai(chi, y).pos === null) out.push(y);
  }
  return out;
}

export const chiName = (c: number) => CHI[mod12(c)];
