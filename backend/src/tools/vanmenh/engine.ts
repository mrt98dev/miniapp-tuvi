// Luận vận mệnh: nạp âm, con giáp, ba trụ (năm–tháng–ngày), thần số học và tổng hợp.
import { CAN, CHI, CHI_HANH, CON_GIAP, KHAC, SINH, mod12, napAm, type Hanh } from '../../engine/constants';
import { resolveBirth } from '../../engine/birth';
import type { BirthInput } from '../../engine/chart';
import { CON_GIAP_INFO, HANH_INFO, NUMBER_INFO } from './data';

export const HANH_LIST: Hanh[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
/** Hành của thiên can: Giáp Ất Mộc, Bính Đinh Hỏa, Mậu Kỷ Thổ, Canh Tân Kim, Nhâm Quý Thủy. */
export const CAN_HANH: Hanh[] = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];

// ---------- Thần số học ----------
const MASTER = new Set([11, 22, 33]);
const digitSum = (n: number) => String(n).split('').reduce((s, d) => s + Number(d), 0);

/** Rút gọn về 1–9, giữ nguyên số chủ đạo 11/22/33. */
export function reduceNumber(n: number): number {
  while (n > 9 && !MASTER.has(n)) n = digitSum(n);
  return n;
}

/** Số chủ đạo (đường đời): cộng mọi chữ số của ngày/tháng/năm dương lịch rồi rút gọn. */
export function lifePath(year: number, month: number, day: number): number {
  return reduceNumber(digitSum(day) + digitSum(month) + digitSum(year));
}

/** Số ngày sinh: ngày dương lịch rút gọn (giữ 11, 22). */
export const birthdayNumber = (day: number) => reduceNumber(day);

// ---------- Can chi ----------
export function parseCanChi(s: string): { can: number; chi: number } {
  const [c, h] = s.split(' ');
  const can = CAN.indexOf(c);
  const chi = CHI.indexOf(h);
  if (can < 0 || chi < 0) throw new Error(`Can chi không hợp lệ: ${s}`);
  return { can, chi };
}

export interface Pillar {
  label: string;
  canChi: string;
  can: number;
  chi: number;
  canHanh: Hanh;
  chiHanh: Hanh;
}

export function tallyHanh(pillars: Pillar[]): Record<Hanh, number> {
  const t: Record<Hanh, number> = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
  for (const p of pillars) {
    t[p.canHanh]++;
    t[p.chiHanh]++;
  }
  return t;
}

/** Hành sinh ra h (mẹ của h). */
export const sinhRa = (h: Hanh) => HANH_LIST.find((x) => SINH[x] === h)!;
/** Hành khắc h. */
export const khacBoi = (h: Hanh) => HANH_LIST.find((x) => KHAC[x] === h)!;

// ---------- Quan hệ địa chi ----------
export function chiRelations(chi: number) {
  const tamHop = [mod12(chi + 4), mod12(chi + 8)];
  const lucHop = mod12(1 - chi);
  const xung = mod12(chi + 6);
  // Tứ hành xung: nhóm 4 chi cách nhau 3 cung.
  const tuHanhXung = [mod12(chi + 3), mod12(chi + 6), mod12(chi + 9)];
  return { tamHop, lucHop, xung, tuHanhXung };
}

// ---------- Tổng hợp ----------
export interface VanMenhResult {
  solar: { day: number; month: number; year: number };
  lunarYear: number;
  yearCan: number;
  yearChi: number;
  conGiap: string;
  napAm: { name: string; hanh: Hanh };
  hanhSinh: { duocSinh: Hanh; sinhCho: Hanh; biKhac: Hanh; khacLai: Hanh };
  relations: ReturnType<typeof chiRelations>;
  pillars: Pillar[];
  tally: Record<Hanh, number>;
  strong: Hanh[];
  missing: Hanh[];
  dayCan: number;
  lifePath: number;
  birthday: number;
  synthesis: string[];
  notes: string[];
}

export function luanVanMenh(input: BirthInput): VanMenhResult {
  const b = resolveBirth(input);
  const na = napAm(b.yearCan, b.yearChi);
  const labels: [string, string][] = [
    ['Năm', b.canChi.year],
    ['Tháng', b.canChi.month],
    ['Ngày', b.canChi.day],
  ];
  const pillars: Pillar[] = labels.map(([label, cc]) => {
    const { can, chi } = parseCanChi(cc);
    return { label, canChi: cc, can, chi, canHanh: CAN_HANH[can], chiHanh: CHI_HANH[chi] };
  });
  const tally = tallyHanh(pillars);
  const maxCount = Math.max(...HANH_LIST.map((h) => tally[h]));
  const strong = HANH_LIST.filter((h) => tally[h] === maxCount && maxCount >= 2);
  const missing = HANH_LIST.filter((h) => tally[h] === 0);
  const lp = lifePath(b.solar.year, b.solar.month, b.solar.day);
  const bd = birthdayNumber(b.solar.day);
  const dayCan = pillars[2].can;

  const hanhSinh = {
    duocSinh: sinhRa(na.hanh),
    sinhCho: SINH[na.hanh],
    biKhac: khacBoi(na.hanh),
    khacLai: KHAC[na.hanh],
  };
  const relations = chiRelations(b.yearChi);

  // --- Tổng hợp ---
  const H = HANH_INFO[na.hanh];
  const G = CON_GIAP_INFO[b.yearChi];
  const N = NUMBER_INFO[lp];
  const synthesis: string[] = [];
  synthesis.push(
    `Điểm mạnh: mệnh ${na.name} (hành ${na.hanh}) kết hợp nét “${G.strengths[0].toLowerCase()}” của tuổi ${CHI[b.yearChi]} và tinh thần “${N.title.toLowerCase()}” của số chủ đạo ${lp}.`,
  );
  synthesis.push(
    `Cần lưu ý: xu hướng ${G.weaknesses[0].toLowerCase()}; với số ${lp}, thử thách chính là — ${lowerFirst(N.challenge)}`,
  );
  if (missing.length) {
    const fills = missing.map((h) => `${h} (${HANH_INFO[h].colors[0].toLowerCase()}, hướng ${HANH_INFO[h].directions[0]})`).join(', ');
    synthesis.push(
      `Ba trụ năm–tháng–ngày thiếu hành ${missing.join(', ')}: có thể bổ sung tượng trưng qua màu sắc, không gian sống hoặc thói quen gắn với ${fills}.`,
    );
  } else {
    synthesis.push('Ba trụ năm–tháng–ngày có đủ cả năm hành — nền tảng tương đối cân bằng, nên phát huy đều các mặt.');
  }
  if (strong.length) {
    synthesis.push(
      `Hành ${strong.join(', ')} nổi trội trong ba trụ: hãy tận dụng thế mạnh này nhưng tránh thái quá; hành ${strong.map((h) => KHAC[h]).join(', ')} là nơi dễ bị lấn át, nên chú ý cân bằng.`,
    );
  }
  synthesis.push(
    `Hướng nghề nghiệp gợi ý: ${H.careers.slice(0, 3).join(', ').toLowerCase()}; theo thần số học: ${lowerFirst(N.career)}`,
  );
  synthesis.push(
    `Quan hệ: tuổi ${CHI[b.yearChi]} dễ hòa hợp với ${relations.tamHop.map((c) => CHI[c]).join(', ')} (tam hợp) và ${CHI[relations.lucHop]} (lục hợp); với tuổi ${CHI[relations.xung]} nên nhẫn nại, tôn trọng khác biệt. ${N.love}`,
  );

  return {
    solar: { day: b.solar.day, month: b.solar.month, year: b.solar.year },
    lunarYear: b.lunar.year,
    yearCan: b.yearCan,
    yearChi: b.yearChi,
    conGiap: CON_GIAP[b.yearChi],
    napAm: na,
    hanhSinh,
    relations,
    pillars,
    tally,
    strong,
    missing,
    dayCan,
    lifePath: lp,
    birthday: bd,
    synthesis,
    notes: b.notes,
  };
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
