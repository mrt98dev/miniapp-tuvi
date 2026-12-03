// Tử vi theo con giáp — chấm điểm theo quan hệ địa chi & ngũ hành giữa kỳ xem (ngày/tuần/tháng/năm) và tuổi.
// Hoàn toàn xác định: cùng đầu vào luôn cho cùng kết quả. Hàm băm chỉ dùng để chọn câu chữ giữa các mẫu tương đương.
import { CAN, CHI, CHI_HANH, KHAC, SINH, mod12, napAm, type Hanh } from '../../engine/constants';
import { canOfYear, chiOfYear, dayCanChi } from '../../engine/birth';
import { chiRelation } from '../vanhan/engine';

export const ZODIAC_EMOJI = ['🐭', '🐮', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷'];

export function exampleYears(cg: number, from = 1960, to = 2020): number[] {
  const out: number[] = [];
  for (let y = from; y <= to; y++) if (chiOfYear(y) === cg) out.push(y);
  return out;
}

/** Giờ hoàng đạo theo chi ngày: Thanh Long khởi tại chi (8 + 2·chi ngày) mod 12; sáu thần tốt ở vị trí 0,1,4,5,7,10. */
export function gioHoangDao(dayChi: number): number[] {
  const start = mod12(8 + 2 * dayChi);
  return [0, 1, 4, 5, 7, 10].map((o) => mod12(start + o)).sort((a, b) => a - b);
}

/** Hướng Hỷ Thần theo can ngày. */
export const HY_THAN = ['Đông Bắc', 'Tây Bắc', 'Tây Nam', 'chính Nam', 'Đông Nam', 'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'chính Nam', 'Đông Nam'];

export const HANH_COLOR: Record<Hanh, string[]> = {
  Kim: ['trắng', 'bạc', 'ghi xám'],
  Mộc: ['xanh lá', 'xanh rêu'],
  Thủy: ['đen', 'xanh dương'],
  Hỏa: ['đỏ', 'hồng', 'tím'],
  Thổ: ['vàng', 'nâu đất', 'cam đất'],
};
/** Số theo Hà Đồ. */
export const HANH_NUMBER: Record<Hanh, number[]> = { Thủy: [1, 6], Hỏa: [2, 7], Mộc: [3, 8], Kim: [4, 9], Thổ: [5, 0] };
export const HANH_DIRECTION: Record<Hanh, string> = { Mộc: 'Đông', Hỏa: 'Nam', Kim: 'Tây', Thủy: 'Bắc', Thổ: 'Đông Bắc / Tây Nam' };

export const motherOf = (h: Hanh): Hanh => (Object.keys(SINH) as Hanh[]).find((k) => SINH[k] === h)!;

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const pick = <T,>(arr: T[], key: string): T => arr[hash(key) % arr.length];

export interface Pillar { can: number; chi: number }
export const pillarName = (p: Pillar) => `${CAN[p.can]} ${CHI[p.chi]}`;

export const monthPillar = (lunarMonth: number, lunarYear: number): Pillar => ({
  can: (canOfYear(lunarYear) * 2 + 2 + (lunarMonth - 1)) % 10,
  chi: mod12(lunarMonth + 1),
});
export const yearPillar = (y: number): Pillar => ({ can: canOfYear(y), chi: chiOfYear(y) });
export const dayPillar = (jd: number): Pillar => dayCanChi(jd);

export type Ky = 'ngay' | 'tuan' | 'thang' | 'nam';
export type ElemRel = 'sinhVao' | 'dong' | 'khacRa' | 'sinhRa' | 'khacVao';

export function elemRel(period: Hanh, me: Hanh): ElemRel {
  if (period === me) return 'dong';
  if (SINH[period] === me) return 'sinhVao';
  if (KHAC[period] === me) return 'khacVao';
  if (SINH[me] === period) return 'sinhRa';
  return 'khacRa';
}

const ELEM_TEXT: Record<ElemRel, string> = {
  sinhVao: 'hành của kỳ sinh cho hành tuổi — được nâng đỡ, dễ gặp người giúp',
  dong: 'cùng hành — khí thế vững, hợp làm việc theo sở trường',
  khacRa: 'hành tuổi khắc hành kỳ — mình chủ động nắm việc, có cơ hội về tiền nhưng tốn sức',
  sinhRa: 'hành tuổi sinh cho hành kỳ — dễ phải cho đi, hao sức hao của',
  khacVao: 'hành của kỳ khắc hành tuổi — áp lực từ bên ngoài, nên đi chậm mà chắc',
};

/** Vector đặc trưng (để có thể lấy trung bình cho cả tuần). */
interface Feat {
  tamHop: number; lucHop: number; trung: number; xung: number; hinh: number; hai: number; pha: number;
  sinhVao: number; dong: number; khacRa: number; sinhRa: number; khacVao: number;
}

function features(cg: number, p: Pillar): Feat {
  const r = chiRelation(p.chi, cg);
  const e = elemRel(napAm(p.can, p.chi).hanh, CHI_HANH[cg]);
  const b = (x: boolean) => (x ? 1 : 0);
  return {
    tamHop: b(r.tamHop), lucHop: b(r.lucHop), trung: b(r.trung), xung: b(r.xung), hinh: r.hinh ? (r.trung ? 0.5 : 1) : 0, hai: b(r.hai), pha: b(r.pha),
    sinhVao: b(e === 'sinhVao'), dong: b(e === 'dong'), khacRa: b(e === 'khacRa'), sinhRa: b(e === 'sinhRa'), khacVao: b(e === 'khacVao'),
  };
}

const clamp = (v: number) => Math.round(Math.max(12, Math.min(96, v)));

function scores(f: Feat, ky: Ky) {
  const chiPts = 16 * f.tamHop + 14 * f.lucHop + (ky === 'nam' ? -6 : 3) * f.trung - 18 * f.xung - 10 * f.hinh - 8 * f.hai - 6 * f.pha;
  const elemPts = 10 * f.sinhVao + 5 * f.dong + 3 * f.khacRa - 4 * f.sinhRa - 10 * f.khacVao;
  const base = 58 + chiPts + elemPts;
  return {
    overall: clamp(base),
    cong: clamp(base + 6 * f.sinhVao + 4 * f.dong - 6 * f.khacVao + 4 * f.tamHop - 4 * f.xung),
    tai: clamp(base + 8 * f.khacRa - 6 * f.sinhRa + 3 * f.lucHop - 5 * f.pha + 2 * f.sinhVao),
    tinh: clamp(base + 8 * f.lucHop + 4 * f.tamHop - 8 * f.hai - 4 * f.hinh - 2 * f.xung),
    khoe: clamp(base + 4 * f.sinhVao - 5 * f.khacVao - 6 * f.xung - 4 * f.hinh + 2 * f.dong),
  };
}

export const levelOf = (v: number): 'good' | 'mid' | 'bad' => (v >= 66 ? 'good' : v >= 51 ? 'mid' : 'bad');
export const LEVEL_TEXT = { good: 'Thuận lợi', mid: 'Bình ổn', bad: 'Cần thận trọng' } as const;

const KY_WORD: Record<Ky, string> = { ngay: 'hôm nay', tuan: 'tuần này', thang: 'tháng này', nam: 'năm nay' };

type Lv = 'good' | 'mid' | 'bad';
const ADVICE: Record<'cong' | 'tai' | 'tinh' | 'khoe', Record<Lv, string[]>> = {
  cong: {
    good: [
      'Công việc {k} có đà tốt, ý tưởng được lắng nghe. Hợp để trình bày đề xuất hoặc nhận thêm trách nhiệm.',
      'Tiến độ thuận, phối hợp nhóm suôn sẻ. Tranh thủ giải quyết các việc tồn đọng quan trọng.',
    ],
    mid: [
      'Công việc {k} ổn định, không có bước nhảy lớn. Làm chắc phần việc của mình và ghi chép rõ ràng.',
      'Nhịp làm việc đều; ưu tiên những việc trong tầm tay, tránh ôm đồm thêm việc mới.',
    ],
    bad: [
      'Công việc {k} dễ vướng trục trặc hoặc hiểu lầm. Kiểm tra kỹ trước khi gửi, hạn chế quyết định vội.',
      'Áp lực tăng, dễ bị góp ý. Giữ bình tĩnh, tập trung vào việc cốt lõi và hỏi lại khi chưa rõ.',
    ],
  },
  tai: {
    good: [
      'Tài lộc {k} khá, có thể có khoản thu ngoài dự tính. Hợp chốt giao dịch đã chuẩn bị kỹ.',
      'Dòng tiền thuận; nên trích một phần để tiết kiệm thay vì tiêu hết.',
    ],
    mid: [
      'Thu chi {k} cân bằng. Lên danh sách chi tiêu và bám theo là đủ an toàn.',
      'Tiền bạc không biến động nhiều; chưa phải lúc mạo hiểm, hãy giữ kế hoạch sẵn có.',
    ],
    bad: [
      'Tài chính {k} dễ hao hụt vì khoản phát sinh. Tránh cho vay, tránh đầu tư theo lời rủ rê.',
      'Dễ chi tiêu cảm tính. Hoãn các khoản mua sắm lớn, kiểm tra kỹ hóa đơn và giấy tờ.',
    ],
  },
  tinh: {
    good: [
      'Tình cảm {k} ấm áp; người độc thân dễ có dịp gặp gỡ, người có đôi nên dành thời gian riêng cho nhau.',
      'Quan hệ hài hòa, dễ được thấu hiểu. Một lời hỏi thăm chân thành sẽ có giá trị.',
    ],
    mid: [
      'Tình cảm {k} bình lặng. Chủ động lắng nghe nhiều hơn để tránh hiểu lầm nhỏ.',
      'Không có biến động lớn; những cử chỉ quan tâm nhỏ giúp giữ lửa.',
    ],
    bad: [
      'Tình cảm {k} dễ nảy sinh bất đồng vì lời nói. Nói chậm, nói rõ, tránh nhắc chuyện cũ.',
      'Cảm xúc dễ dao động; nên lùi một bước khi tranh luận và hẹn nói chuyện lúc cả hai bình tâm.',
    ],
  },
  khoe: {
    good: [
      'Sức khỏe {k} tốt, tinh thần phấn chấn. Hợp bắt đầu một thói quen vận động mới.',
      'Thể trạng ổn; duy trì giấc ngủ đều để giữ năng lượng lâu dài.',
    ],
    mid: [
      'Sức khỏe {k} ở mức bình thường. Uống đủ nước, nghỉ ngắn giữa giờ làm việc.',
      'Không có vấn đề lớn nhưng dễ mệt nếu thức khuya; ưu tiên ngủ sớm.',
    ],
    bad: [
      'Sức khỏe {k} dễ xuống, nhất là khi căng thẳng. Giảm cường độ, đi lại cẩn thận.',
      'Cơ thể cần nghỉ ngơi; tránh rượu bia, chú ý an toàn khi lái xe và làm việc nặng.',
    ],
  },
};

const NEN_BY_LV: Record<Lv, string[]> = {
  good: ['Gặp gỡ đối tác, khách hàng', 'Khởi động việc đã chuẩn bị kỹ', 'Đề xuất ý tưởng mới', 'Ký kết, thỏa thuận', 'Học kỹ năng mới', 'Thăm hỏi người thân'],
  mid: ['Hoàn thành việc tồn đọng', 'Sắp xếp lại kế hoạch', 'Dọn dẹp nhà cửa, bàn làm việc', 'Rà soát chi tiêu', 'Vận động nhẹ nhàng', 'Đọc sách, nghỉ ngơi'],
  bad: ['Làm việc chậm mà chắc', 'Kiểm tra lại giấy tờ', 'Dành thời gian cho gia đình', 'Nghỉ ngơi đủ giấc', 'Lắng nghe trước khi phản hồi', 'Giữ khoản dự phòng'],
};
const TRANH_BY_LV: Record<Lv, string[]> = {
  good: ['Chủ quan, hứa quá khả năng', 'Chi tiêu phô trương', 'Bỏ qua chi tiết nhỏ'],
  mid: ['Đầu tư theo phong trào', 'Tranh luận không cần thiết', 'Thức khuya liên tục'],
  bad: ['Quyết định tài chính lớn', 'Cho vay, đứng ra bảo lãnh', 'Tranh cãi, nóng giận', 'Đi đường xa vội vàng', 'Ký giấy tờ chưa đọc kỹ'],
};

export interface Aspect { key: 'cong' | 'tai' | 'tinh' | 'khoe'; name: string; score: number; text: string }

export interface Reading {
  cg: number;
  ky: Ky;
  score: number;
  level: Lv;
  relations: { label: string; tone: 'good' | 'bad' | 'mid' }[];
  elemNote: string;
  aspects: Aspect[];
  colors: string[];
  avoidColors: string[];
  numbers: number[];
  direction: string;
  nen: string[];
  tranh: string[];
}

export function relationLabels(cg: number, chi: number, ky: Ky): { label: string; tone: 'good' | 'bad' | 'mid' }[] {
  const r = chiRelation(chi, cg);
  const out: { label: string; tone: 'good' | 'bad' | 'mid' }[] = [];
  const tg = CHI[chi];
  if (r.tamHop) out.push({ label: `Tam hợp (${tg})`, tone: 'good' });
  if (r.lucHop) out.push({ label: `Lục hợp (${tg})`, tone: 'good' });
  if (r.trung) out.push({ label: ky === 'nam' ? 'Năm tuổi (trùng chi)' : `Trùng chi (${tg})`, tone: ky === 'nam' ? 'bad' : 'mid' });
  if (r.xung) out.push({ label: `Lục xung (${tg})`, tone: 'bad' });
  if (r.hinh) out.push({ label: r.trung ? 'Tự hình' : `Tương hình (${tg})`, tone: 'bad' });
  if (r.hai) out.push({ label: `Tương hại (${tg})`, tone: 'bad' });
  if (r.pha) out.push({ label: `Tương phá (${tg})`, tone: 'bad' });
  if (!out.length) out.push({ label: `Bình hòa (${tg})`, tone: 'mid' });
  return out;
}

/** Đánh giá con giáp `cg` trong một kỳ gồm một hoặc nhiều trụ (tuần = 7 trụ ngày). `key` dùng chọn mẫu câu. */
export function evaluate(cg: number, ky: Ky, pillars: Pillar[], key: string): Reading {
  const fs = pillars.map((p) => features(cg, p));
  const avg = {} as Feat;
  for (const k of Object.keys(fs[0]) as (keyof Feat)[]) avg[k] = fs.reduce((s, f) => s + f[k], 0) / fs.length;
  const sc = scores(avg, ky);
  const level = levelOf(sc.overall);
  const me = CHI_HANH[cg];
  const main = pillars.length === 1 ? pillars[0] : null;
  const seed = `${key}|${cg}|${ky}`;
  const word = KY_WORD[ky];
  const aspects: Aspect[] = (
    [['cong', 'Công việc', sc.cong], ['tai', 'Tài lộc', sc.tai], ['tinh', 'Tình cảm', sc.tinh], ['khoe', 'Sức khỏe', sc.khoe]] as const
  ).map(([k, name, s]) => ({ key: k, name, score: s, text: pick(ADVICE[k][levelOf(s)], seed + k).replace('{k}', word) }));

  let elemNote: string;
  if (main) {
    const na = napAm(main.can, main.chi);
    elemNote = `Nạp âm ${pillarName(main)} là ${na.name} (${na.hanh}), tuổi ${CHI[cg]} thuộc ${me}: ${ELEM_TEXT[elemRel(na.hanh, me)]}.`;
  } else {
    const good = fs.filter((f) => f.sinhVao || f.dong).length;
    const bad = fs.filter((f) => f.khacVao).length;
    elemNote = `Trong ${fs.length} ngày, có ${good} ngày hành ngày sinh trợ hoặc cùng hành với tuổi (${me}) và ${bad} ngày hành ngày khắc tuổi.`;
  }

  // Nên / tránh: lấy theo mức chung + điều chỉnh theo quan hệ nổi bật
  const nenPool = [...NEN_BY_LV[level]];
  const tranhPool = [...TRANH_BY_LV[level]];
  if (avg.tamHop + avg.lucHop > 0.4) nenPool.unshift('Hợp tác, làm việc nhóm');
  if (avg.xung > 0.2) tranhPool.unshift('Thay đổi lớn, di chuyển xa');
  if (avg.hai + avg.hinh > 0.3) tranhPool.unshift('Can thiệp chuyện người khác');
  if (avg.khacRa > 0.4) nenPool.push('Thu hồi công nợ, đàm phán giá');
  const take = (pool: string[], n: number, s: string) => {
    const start = hash(s) % pool.length;
    // giữ mục đầu tiên (mục ưu tiên theo quan hệ nổi bật) rồi lấy vòng tròn từ vị trí băm
    const out = [pool[0]];
    for (let i = 0; i < pool.length && out.length < n; i++) {
      const it = pool[(start + i) % pool.length];
      if (!out.includes(it)) out.push(it);
    }
    return out;
  };

  const mother = motherOf(me);
  const khacMe = (Object.keys(KHAC) as Hanh[]).find((k) => KHAC[k] === me)!;
  const direction = ky === 'ngay' && main ? `${HY_THAN[main.can]} (hướng Hỷ Thần của ngày)` : `${HANH_DIRECTION[mother]} (hướng hành ${mother} sinh trợ tuổi)`;

  return {
    cg, ky, score: sc.overall, level,
    relations: main ? relationLabels(cg, main.chi, ky) : [],
    elemNote,
    aspects,
    colors: [...HANH_COLOR[mother], ...HANH_COLOR[me].slice(0, 1)],
    avoidColors: HANH_COLOR[khacMe].slice(0, 2),
    numbers: [...HANH_NUMBER[mother], ...HANH_NUMBER[me]],
    direction,
    nen: take(nenPool, 4, seed + 'nen'),
    tranh: take(tranhPool, 3, seed + 'tranh'),
  };
}

/** Điểm nhanh cho một ngày (dùng cho hàng điểm trong tuần). */
export function dayScore(cg: number, jd: number): number {
  return scores(features(cg, dayPillar(jd)), 'ngay').overall;
}

/** Giờ hoàng đạo hợp tuổi (tam hợp / lục hợp với tuổi). */
export function hopTuoiHours(cg: number, hours: number[]): number[] {
  return hours.filter((h) => {
    const r = chiRelation(h, cg);
    return r.tamHop || r.lucHop;
  });
}
