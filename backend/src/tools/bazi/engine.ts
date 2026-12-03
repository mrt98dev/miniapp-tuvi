// Engine Bát tự tứ trụ (Four Pillars) — giờ Việt Nam (UTC+7).
// Trụ năm đổi tại Lập Xuân (kinh độ mặt trời 315°), trụ tháng theo 12 tiết.
// Hàm thuần, không phụ thuộc React.
import { CAN, CHI, KHAC, SINH, mod12, napAm, type Hanh } from '../../engine/constants';
import { resolveBirth } from '../../engine/birth';
import type { BirthInput } from '../../engine/chart';
import { jdFromDate, jdFromDateTime, jdToDate, sunLongitudeDeg } from '../../engine/lunar';

export const TZ = 7;
export const HANH_LIST: Hanh[] = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];

// ---------------------------------------------------------------- cơ bản
export const canHanh = (can: number): Hanh => HANH_LIST[Math.floor(can / 2)];
export const CHI_HANH_BZ: Hanh[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
export const chiHanh = (chi: number): Hanh => CHI_HANH_BZ[chi];
export const isYang = (can: number) => can % 2 === 0;
/** Hành sinh ra h (mẹ). */
export const parentOf = (h: Hanh): Hanh => HANH_LIST.find((x) => SINH[x] === h)!;
/** Hành khắc h. */
export const controllerOf = (h: Hanh): Hanh => HANH_LIST.find((x) => KHAC[x] === h)!;
export const canChiName = (can: number, chi: number) => `${CAN[can]} ${CHI[chi]}`;

// ---------------------------------------------------------------- tàng can
export type HiddenRole = 'chính' | 'trung' | 'dư';
/** Tàng can theo địa chi: [can chính, can trung, can dư]. */
export const TANG_CAN: number[][] = [
  [9], // Tý: Quý
  [5, 9, 7], // Sửu: Kỷ Quý Tân
  [0, 2, 4], // Dần: Giáp Bính Mậu
  [1], // Mão: Ất
  [4, 1, 9], // Thìn: Mậu Ất Quý
  [2, 4, 6], // Tỵ: Bính Mậu Canh
  [3, 5], // Ngọ: Đinh Kỷ
  [5, 3, 1], // Mùi: Kỷ Đinh Ất
  [6, 8, 4], // Thân: Canh Nhâm Mậu
  [7], // Dậu: Tân
  [4, 7, 3], // Tuất: Mậu Tân Đinh
  [8, 0], // Hợi: Nhâm Giáp
];
const HIDDEN_WEIGHTS: Record<number, number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };
const ROLES: HiddenRole[] = ['chính', 'trung', 'dư'];

// ---------------------------------------------------------------- thập thần
export type TenGod =
  | 'Tỷ Kiên' | 'Kiếp Tài' | 'Thực Thần' | 'Thương Quan' | 'Thiên Tài'
  | 'Chính Tài' | 'Thất Sát' | 'Chính Quan' | 'Thiên Ấn' | 'Chính Ấn';
export type GodGroup = 'Tỷ Kiếp' | 'Thực Thương' | 'Tài' | 'Quan Sát' | 'Ấn';

/** Thập thần của can `s` so với nhật chủ `dm`. */
export function tenGod(dm: number, s: number): TenGod {
  const a = canHanh(dm);
  const b = canHanh(s);
  const same = isYang(dm) === isYang(s);
  if (a === b) return same ? 'Tỷ Kiên' : 'Kiếp Tài';
  if (SINH[a] === b) return same ? 'Thực Thần' : 'Thương Quan';
  if (KHAC[a] === b) return same ? 'Thiên Tài' : 'Chính Tài';
  if (KHAC[b] === a) return same ? 'Thất Sát' : 'Chính Quan';
  return same ? 'Thiên Ấn' : 'Chính Ấn';
}

/** Hành tương ứng với từng nhóm thập thần, theo hành nhật chủ. */
export function groupHanh(dmHanh: Hanh): Record<GodGroup, Hanh> {
  return {
    'Tỷ Kiếp': dmHanh,
    'Thực Thương': SINH[dmHanh],
    Tài: KHAC[dmHanh],
    'Quan Sát': controllerOf(dmHanh),
    Ấn: parentOf(dmHanh),
  };
}
export function groupOfHanh(dmHanh: Hanh, h: Hanh): GodGroup {
  const g = groupHanh(dmHanh);
  return (Object.keys(g) as GodGroup[]).find((k) => g[k] === h)!;
}

// ---------------------------------------------------------------- trường sinh
export const TRUONG_SINH_12 = [
  'Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy',
  'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng',
];
/** Cung khởi Trường Sinh của 10 can (dương thuận, âm nghịch). */
const TS_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
export function truongSinh(can: number, chi: number): string {
  const s = TS_START[can];
  return TRUONG_SINH_12[isYang(can) ? mod12(chi - s) : mod12(s - chi)];
}

// ---------------------------------------------------------------- tiết khí
export const TIET_NAMES = [
  'Lập Xuân', 'Kinh Trập', 'Thanh Minh', 'Lập Hạ', 'Mang Chủng', 'Tiểu Thử',
  'Lập Thu', 'Bạch Lộ', 'Hàn Lộ', 'Lập Đông', 'Đại Tuyết', 'Tiểu Hàn',
];
const wrap180 = (x: number) => {
  let v = ((x % 360) + 360) % 360;
  if (v > 180) v -= 360;
  return v;
};
const DAYS_PER_DEG = 365.2422 / 360;

/**
 * Kinh độ biểu kiến của mặt trời: dựa trên sunLongitudeDeg (kinh độ hình học),
 * cộng hiệu chỉnh ΔT (≈ TT − UT), quang sai và chương động (Meeus, ch. 25).
 */
export function apparentSunLongitude(jdUT: number): number {
  const year = 2000 + (jdUT - 2451545) / 365.25;
  // ΔT xấp xỉ (giây), sai số vài giây trong 1900–2100 — không đáng kể so với độ chính xác cần.
  const u = year - 2000;
  const dT = year >= 2005 ? 62.92 + 0.32217 * u + 0.005589 * u * u : year >= 1950 ? 29 + (year - 1950) * 0.62 : 24;
  const jdTT = jdUT + Math.min(dT, 200) / 86400;
  const T = (jdTT - 2451545) / 36525;
  const omega = ((125.04 - 1934.136 * T) * Math.PI) / 180;
  return (((sunLongitudeDeg(jdTT) - 0.00569 - 0.00478 * Math.sin(omega)) % 360) + 360) % 360;
}

/** Thời điểm (JD UT) mặt trời đạt kinh độ `target` gần nhất với `approxJd` (±12 ngày), tìm bằng chia đôi. */
export function findTermJd(target: number, approxJd: number): number {
  let lo = approxJd - 12;
  let hi = approxJd + 12;
  const f = (jd: number) => wrap180(apparentSunLongitude(jd) - target);
  // f tăng dần qua 0 trong khoảng này
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** JD UT của tiết có kinh độ `deg` trong năm dương lịch `year` (theo xấp xỉ ngày Xuân phân 20/3). */
export function termInYear(deg: number, year: number): number {
  const spring = jdFromDate(20, 3, year);
  let approx = spring + deg * DAYS_PER_DEG;
  if (approx > jdFromDate(31, 12, year) + 1) approx -= 365.2422;
  return findTermJd(deg, approx);
}

/** Đổi JD UT → ngày giờ địa phương. */
export function jdToLocal(jdUT: number, tz = TZ) {
  const local = jdUT + 0.5 + tz / 24;
  const day = Math.floor(local);
  let mins = Math.round((local - day) * 1440);
  let d = day;
  if (mins >= 1440) {
    mins -= 1440;
    d += 1;
  }
  const [dd, mm, yy] = jdToDate(d);
  return { day: dd, month: mm, year: yy, hour: Math.floor(mins / 60), minute: mins % 60 };
}

/** Tiết (bội 30° lệch 15°) kế tiếp / trước đó so với thời điểm jd. */
function adjacentTiet(jd: number, dir: 1 | -1): number {
  const lam = apparentSunLongitude(jd);
  const k = Math.floor((((lam - 15) % 360) + 360) % 360 / 30);
  const target = dir === 1 ? (15 + 30 * (k + 1)) % 360 : (15 + 30 * k) % 360;
  const dist = dir === 1 ? (((target - lam) % 360) + 360) % 360 : (((lam - target) % 360) + 360) % 360;
  return findTermJd(target, jd + dir * dist * DAYS_PER_DEG);
}

// ---------------------------------------------------------------- trụ theo thời điểm
export interface RawPillars {
  year: [number, number];
  month: [number, number];
  day: [number, number];
  hour: [number, number] | null;
  /** Chỉ số tháng tiết 0=Dần … 11=Sửu. */
  monthIdx: number;
  lapXuanJd: number;
}

/** Can tháng Dần theo ngũ hổ độn. */
export const danMonthCan = (yearCan: number) => ((yearCan % 5) * 2 + 2) % 10;
/** Can giờ Tý theo ngũ thử độn. */
export const tyHourCan = (dayCan: number) => ((dayCan % 5) * 2) % 10;
export const hourToChi = (hour: number) => Math.floor((hour + 1) / 2) % 12;

/** Năm, tháng theo tiết khí tại một thời điểm JD UT. */
export function yearMonthAt(jdUT: number, solarYear: number) {
  const lx = termInYear(315, solarYear);
  const by = jdUT < lx ? solarYear - 1 : solarYear;
  const yCan = (((by + 6) % 10) + 10) % 10;
  const yChi = mod12(by + 8);
  const lam = apparentSunLongitude(jdUT);
  const monthIdx = Math.floor((((lam - 315) % 360) + 360) % 360 / 30);
  const mCan = (danMonthCan(yCan) + monthIdx) % 10;
  const mChi = (2 + monthIdx) % 12;
  return { baziYear: by, year: [yCan, yChi] as [number, number], month: [mCan, mChi] as [number, number], monthIdx, lapXuanJd: lx };
}

export const dayPillarOfJdn = (jdn: number): [number, number] => [(jdn + 9) % 10, (jdn + 1) % 12];

/**
 * Tứ trụ của một thời điểm địa phương. hour = undefined → không có trụ giờ (dùng 12:00 để xét tiết).
 * lateZi: 'next_day' (mặc định) — 23:00–23:59 tính sang ngày hôm sau.
 */
export function pillarsAt(
  day: number, month: number, year: number,
  hour?: number, minute = 0, lateZi: 'next_day' | 'same_day' = 'next_day',
): RawPillars & { jdUT: number; dayJdn: number } {
  const jdUT = jdFromDateTime(day, month, year, hour ?? 12, hour === undefined ? 0 : minute, TZ);
  const ym = yearMonthAt(jdUT, year);
  let dayJdn = jdFromDate(day, month, year);
  if (hour === 23 && lateZi === 'next_day') dayJdn += 1;
  const dp = dayPillarOfJdn(dayJdn);
  let hp: [number, number] | null = null;
  if (hour !== undefined) {
    const hc = hourToChi(hour);
    // Giờ Tý đêm giữ ngày cũ: can giờ vẫn khởi theo can ngày hôm sau.
    const baseCan = hour === 23 && lateZi === 'same_day' ? (dp[0] + 1) % 10 : dp[0];
    hp = [(tyHourCan(baseCan) + hc) % 10, hc];
  }
  return { year: ym.year, month: ym.month, day: dp, hour: hp, monthIdx: ym.monthIdx, lapXuanJd: ym.lapXuanJd, jdUT, dayJdn };
}

// ---------------------------------------------------------------- lá số
export type PillarKey = 'year' | 'month' | 'day' | 'hour';
export const PILLAR_LABEL: Record<PillarKey, string> = { year: 'Năm', month: 'Tháng', day: 'Ngày', hour: 'Giờ' };

export interface HiddenStem {
  can: number;
  name: string;
  hanh: Hanh;
  role: HiddenRole;
  weight: number;
  tenGod: TenGod;
}
export interface Pillar {
  key: PillarKey;
  label: string;
  can: number;
  chi: number;
  canName: string;
  chiName: string;
  canHanh: Hanh;
  chiHanh: Hanh;
  napAm: { name: string; hanh: Hanh };
  hidden: HiddenStem[];
  /** null với trụ ngày (chính là nhật chủ). */
  canTenGod: TenGod | null;
  truongSinh: string;
  thanSat: string[];
  khongVong: boolean;
}

export type StrengthLevel = 'Vượng' | 'Hơi vượng' | 'Trung hòa' | 'Hơi nhược' | 'Nhược';
export type SeasonState = 'Vượng' | 'Tướng' | 'Hưu' | 'Tù' | 'Tử';

export interface Strength {
  score: number;
  level: StrengthLevel;
  dacLenh: boolean;
  dacDia: boolean;
  dacThe: boolean;
  seasonState: SeasonState;
  roots: string[];
  helpers: string[];
  supportRatio: number;
}

export interface Gods {
  dung: Hanh;
  hy: Hanh;
  ky: Hanh;
  cuu: Hanh;
  nhan: Hanh;
  method: string[];
  dieuHau: Hanh | null;
  dieuHauNote: string | null;
}

export type RelationKind =
  | 'Lục hợp' | 'Tam hợp' | 'Bán hợp' | 'Lục xung' | 'Tương hình' | 'Tự hình' | 'Tương hại'
  | 'Thiên can ngũ hợp' | 'Thiên can tương xung';
export interface Relation {
  kind: RelationKind;
  members: PillarKey[];
  text: string;
  tone: 'good' | 'bad' | 'mid';
}

export interface ThanSat {
  name: string;
  chi: number[];
  hits: PillarKey[];
}

export interface LuckPillar {
  index: number;
  can: number;
  chi: number;
  name: string;
  napAm: string;
  tenGod: TenGod;
  branchGod: TenGod;
  ageFrom: number;
  fromYear: number;
  toYear: number;
}
export interface DaiVan {
  forward: boolean;
  days: number;
  startYears: number;
  startMonths: number;
  startYear: number;
  termName: string;
  termLocal: ReturnType<typeof jdToLocal>;
  pillars: LuckPillar[];
}

export interface BaziChart {
  input: BirthInput;
  name: string;
  gender: 'nam' | 'nu';
  solar: { day: number; month: number; year: number; hour?: number; minute?: number };
  lunar: { day: number; month: number; year: number; leap: boolean };
  /** Năm can chi theo Lập Xuân (năm bát tự). */
  baziYear: number;
  hasHour: boolean;
  /** Giờ đồng hồ đã dùng để tính (có thể là giữa canh giờ). */
  clock: { hour: number; minute: number } | null;
  pillars: Pillar[];
  dayMaster: { can: number; name: string; hanh: Hanh; yang: boolean };
  /** Tổng hợp ngũ hành (can lộ = 1, mỗi chi = 1 chia theo tàng can). */
  tally: Record<Hanh, number>;
  tallyPct: Record<Hanh, number>;
  strength: Strength;
  gods: Gods;
  relations: Relation[];
  thanSat: ThanSat[];
  khongVong: number[];
  daiVan: DaiVan;
  notes: string[];
  monthIdx: number;
}

function hiddenOf(chi: number, dm: number): HiddenStem[] {
  const list = TANG_CAN[chi];
  const w = HIDDEN_WEIGHTS[list.length];
  return list.map((c, i) => ({ can: c, name: CAN[c], hanh: canHanh(c), role: ROLES[i], weight: w[i], tenGod: tenGod(dm, c) }));
}

/** Không vong (tuần không) của một trụ can chi. */
export function khongVongOf(can: number, chi: number): number[] {
  const startChi = mod12(chi - can); // chi của ngày Giáp đầu tuần
  return [mod12(startChi + 10), mod12(startChi + 11)];
}

// ---- thần sát
const THIEN_AT: number[][] = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]];
const VAN_XUONG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const group3 = (chi: number) => ([8, 0, 4].includes(chi) ? 0 : [5, 9, 1].includes(chi) ? 1 : [2, 6, 10].includes(chi) ? 2 : 3);
const DAO_HOA = [9, 6, 3, 0];
const DICH_MA = [2, 11, 8, 5];
const HOA_CAI = [4, 1, 10, 7];

export const THAN_SAT_NAMES = ['Thiên Ất Quý Nhân', 'Văn Xương', 'Đào Hoa', 'Dịch Mã', 'Hoa Cái', 'Không Vong'] as const;

function computeThanSat(pillars: Pillar[]): { list: ThanSat[]; kv: number[] } {
  const y = pillars[0];
  const d = pillars[2];
  const uniq = (a: number[]) => [...new Set(a)];
  const defs: { name: string; chi: number[] }[] = [
    { name: 'Thiên Ất Quý Nhân', chi: uniq([...THIEN_AT[d.can], ...THIEN_AT[y.can]]) },
    { name: 'Văn Xương', chi: uniq([VAN_XUONG[d.can], VAN_XUONG[y.can]]) },
    { name: 'Đào Hoa', chi: uniq([DAO_HOA[group3(y.chi)], DAO_HOA[group3(d.chi)]]) },
    { name: 'Dịch Mã', chi: uniq([DICH_MA[group3(y.chi)], DICH_MA[group3(d.chi)]]) },
    { name: 'Hoa Cái', chi: uniq([HOA_CAI[group3(y.chi)], HOA_CAI[group3(d.chi)]]) },
  ];
  const kv = khongVongOf(d.can, d.chi);
  defs.push({ name: 'Không Vong', chi: kv });
  const list = defs.map((def) => ({
    ...def,
    hits: pillars.filter((p) => def.chi.includes(p.chi) && !(def.name === 'Không Vong' && p.key === 'day')).map((p) => p.key),
  }));
  for (const s of list) for (const k of s.hits) {
    const p = pillars.find((x) => x.key === k)!;
    p.thanSat.push(s.name);
    if (s.name === 'Không Vong') p.khongVong = true;
  }
  return { list, kv };
}

// ---- quan hệ can chi
const LUC_HOP_HANH: Record<string, Hanh> = { '0-1': 'Thổ', '2-11': 'Mộc', '3-10': 'Hỏa', '4-9': 'Kim', '5-8': 'Thủy', '6-7': 'Hỏa' };
const TAM_HOP: { chi: number[]; hanh: Hanh }[] = [
  { chi: [8, 0, 4], hanh: 'Thủy' },
  { chi: [11, 3, 7], hanh: 'Mộc' },
  { chi: [2, 6, 10], hanh: 'Hỏa' },
  { chi: [5, 9, 1], hanh: 'Kim' },
];
const NGU_HOP_HANH: Hanh[] = ['Thổ', 'Kim', 'Thủy', 'Mộc', 'Hỏa'];
const HINH_GROUPS = [
  { chi: [2, 5, 8], name: 'hình vô ân (Dần–Tỵ–Thân)' },
  { chi: [1, 10, 7], name: 'hình trì thế (Sửu–Tuất–Mùi)' },
];
const TU_HINH = [4, 6, 9, 11];

export interface Node {
  key: PillarKey;
  can: number;
  chi: number;
}

/** Quan hệ giữa hai địa chi (dùng cả cho lưu niên / đại vận). */
export function branchRelations(a: number, b: number): { kind: RelationKind; detail: string }[] {
  const out: { kind: RelationKind; detail: string }[] = [];
  const key = [a, b].sort((x, y) => x - y).join('-');
  if (a !== b && (a + b) % 12 === 1) out.push({ kind: 'Lục hợp', detail: `hợp hóa ${LUC_HOP_HANH[key]}` });
  if (mod12(a - b) === 6) out.push({ kind: 'Lục xung', detail: '' });
  if (a !== b && (a + b) % 12 === 7) out.push({ kind: 'Tương hại', detail: '' });
  if ((a === 0 && b === 3) || (a === 3 && b === 0)) out.push({ kind: 'Tương hình', detail: 'hình vô lễ (Tý–Mão)' });
  for (const g of HINH_GROUPS) if (a !== b && g.chi.includes(a) && g.chi.includes(b)) out.push({ kind: 'Tương hình', detail: g.name });
  if (a === b && TU_HINH.includes(a)) out.push({ kind: 'Tự hình', detail: `${CHI[a]} gặp ${CHI[b]}` });
  for (const g of TAM_HOP) if (a !== b && g.chi.includes(a) && g.chi.includes(b) && (g.chi[1] === a || g.chi[1] === b)) out.push({ kind: 'Bán hợp', detail: `bán hợp ${g.hanh} cục` });
  return out;
}

export function stemRelations(a: number, b: number): { kind: RelationKind; detail: string }[] {
  const out: { kind: RelationKind; detail: string }[] = [];
  if (Math.abs(a - b) === 5) out.push({ kind: 'Thiên can ngũ hợp', detail: `hợp hóa ${NGU_HOP_HANH[Math.min(a, b)]}` });
  if (Math.abs(a - b) === 6) out.push({ kind: 'Thiên can tương xung', detail: '' });
  return out;
}

export const RELATION_TONE: Record<RelationKind, 'good' | 'bad' | 'mid'> = {
  'Lục hợp': 'good', 'Tam hợp': 'good', 'Bán hợp': 'good', 'Thiên can ngũ hợp': 'good',
  'Lục xung': 'bad', 'Thiên can tương xung': 'bad', 'Tương hình': 'bad', 'Tự hình': 'mid', 'Tương hại': 'mid',
};

export function computeRelations(nodes: Node[]): Relation[] {
  const rels: Relation[] = [];
  const lbl = (k: PillarKey) => PILLAR_LABEL[k].toLowerCase();
  // Tam hợp đủ bộ
  const fullTam = new Set<number>();
  TAM_HOP.forEach((g, gi) => {
    const present = g.chi.map((c) => nodes.find((n) => n.chi === c));
    if (present.every(Boolean)) {
      fullTam.add(gi);
      rels.push({
        kind: 'Tam hợp',
        members: present.map((n) => n!.key),
        text: `${g.chi.map((c) => CHI[c]).join(' – ')} tam hợp ${g.hanh} cục`,
        tone: 'good',
      });
    }
  });
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const A = nodes[i];
      const B = nodes[j];
      const where = `(trụ ${lbl(A.key)} – trụ ${lbl(B.key)})`;
      for (const r of branchRelations(A.chi, B.chi)) {
        if (r.kind === 'Bán hợp' && TAM_HOP.some((g, gi) => fullTam.has(gi) && g.chi.includes(A.chi) && g.chi.includes(B.chi))) continue;
        rels.push({ kind: r.kind, members: [A.key, B.key], text: `${CHI[A.chi]} – ${CHI[B.chi]}${r.detail ? ': ' + r.detail : ''} ${where}`, tone: RELATION_TONE[r.kind] });
      }
      for (const r of stemRelations(A.can, B.can)) {
        rels.push({ kind: r.kind, members: [A.key, B.key], text: `${CAN[A.can]} – ${CAN[B.can]}${r.detail ? ': ' + r.detail : ''} ${where}`, tone: RELATION_TONE[r.kind] });
      }
    }
  }
  return rels;
}

// ---- mùa & vượng suy
export function seasonHanh(monthChi: number): Hanh {
  if ([2, 3].includes(monthChi)) return 'Mộc';
  if ([5, 6].includes(monthChi)) return 'Hỏa';
  if ([8, 9].includes(monthChi)) return 'Kim';
  if ([11, 0].includes(monthChi)) return 'Thủy';
  return 'Thổ';
}
export function seasonState(h: Hanh, monthChi: number): SeasonState {
  const v = seasonHanh(monthChi);
  if (h === v) return 'Vượng';
  if (SINH[v] === h) return 'Tướng';
  if (SINH[h] === v) return 'Hưu';
  if (KHAC[h] === v) return 'Tù';
  return 'Tử';
}

export function levelOf(score: number): StrengthLevel {
  if (score >= 62) return 'Vượng';
  if (score >= 54) return 'Hơi vượng';
  if (score >= 46) return 'Trung hòa';
  if (score >= 38) return 'Hơi nhược';
  return 'Nhược';
}

const emptyTally = (): Record<Hanh, number> => ({ Mộc: 0, Hỏa: 0, Thổ: 0, Kim: 0, Thủy: 0 });
const r2 = (x: number) => Math.round(x * 100) / 100;

function computeStrength(pillars: Pillar[]): Strength {
  const dm = pillars[2].can;
  const E = canHanh(dm);
  const P = parentOf(E);
  const monthChi = pillars[1].chi;
  const t = emptyTally();
  for (const p of pillars) {
    if (p.key !== 'day') t[p.canHanh] += 1;
    const f = p.key === 'month' ? 2.5 : p.key === 'day' ? 1.2 : 1;
    for (const h of p.hidden) t[h.hanh] += h.weight * f;
  }
  const total = HANH_LIST.reduce((s, h) => s + t[h], 0);
  const support = t[E] + t[P];
  const ratio = support / total;
  const score = Math.max(3, Math.min(97, Math.round(50 + (ratio - 0.39) * 120)));
  const mainMonth = canHanh(TANG_CAN[monthChi][0]);
  const roots = pillars.filter((p) => p.hidden.some((h) => h.hanh === E)).map((p) => `${PILLAR_LABEL[p.key]} (${p.chiName})`);
  const helpers = pillars.filter((p) => p.key !== 'day' && (p.canHanh === E || p.canHanh === P)).map((p) => `${PILLAR_LABEL[p.key]} (${p.canName})`);
  return {
    score,
    level: levelOf(score),
    dacLenh: mainMonth === E || mainMonth === P,
    dacDia: roots.length > 0,
    dacThe: helpers.length >= 2,
    seasonState: seasonState(E, monthChi),
    roots,
    helpers,
    supportRatio: r2(ratio),
  };
}

function computeGods(dmHanh: Hanh, tally: Record<Hanh, number>, strength: Strength, monthChi: number): Gods {
  const g = groupHanh(dmHanh);
  const method: string[] = [];
  let dung: Hanh, hy: Hanh, ky: Hanh, cuu: Hanh;
  if (strength.score >= 50) {
    const anHeavy = tally[g['Ấn']] > tally[g['Tỷ Kiếp']];
    ky = anHeavy ? g['Ấn'] : g['Tỷ Kiếp'];
    cuu = anHeavy ? g['Tỷ Kiếp'] : g['Ấn'];
    if (anHeavy) {
      dung = g['Tài'];
      hy = g['Thực Thương'];
      method.push(`Nhật chủ thiên vượng, phần trợ lực đến nhiều từ Ấn (${g['Ấn']}) nên lấy Tài (${dung}) để chế Ấn, Thực Thương (${hy}) làm hỷ thần giúp tiết bớt khí.`);
    } else if (tally[g['Quan Sát']] >= 0.8) {
      dung = g['Quan Sát'];
      hy = g['Tài'];
      method.push(`Nhật chủ thiên vượng do Tỷ Kiếp (${g['Tỷ Kiếp']}) nhiều; trong cục có Quan Sát nên dùng Quan Sát (${dung}) để kiềm chế, Tài (${hy}) sinh Quan làm hỷ thần.`);
    } else {
      dung = g['Thực Thương'];
      hy = g['Tài'];
      method.push(`Nhật chủ thiên vượng do Tỷ Kiếp (${g['Tỷ Kiếp']}) nhiều mà Quan Sát yếu, nên lấy Thực Thương (${dung}) để tiết tú, Tài (${hy}) tiếp nối làm hỷ thần.`);
    }
  } else {
    const drains: GodGroup[] = ['Quan Sát', 'Tài', 'Thực Thương'];
    drains.sort((a, b) => tally[g[b]] - tally[g[a]]);
    ky = g[drains[0]];
    cuu = g[drains[1]];
    if (drains[0] === 'Tài') {
      dung = g['Tỷ Kiếp'];
      hy = g['Ấn'];
      method.push(`Nhật chủ thiên nhược, áp lực lớn nhất đến từ Tài (${ky}); lấy Tỷ Kiếp (${dung}) để gánh Tài, Ấn (${hy}) làm hỷ thần.`);
    } else {
      dung = g['Ấn'];
      hy = g['Tỷ Kiếp'];
      method.push(
        drains[0] === 'Quan Sát'
          ? `Nhật chủ thiên nhược, Quan Sát (${ky}) mạnh; lấy Ấn (${dung}) để hóa Sát sinh thân, Tỷ Kiếp (${hy}) làm hỷ thần.`
          : `Nhật chủ thiên nhược, Thực Thương (${ky}) làm hao khí; lấy Ấn (${dung}) để chế Thực Thương và sinh thân, Tỷ Kiếp (${hy}) làm hỷ thần.`,
      );
    }
  }
  const nhan = HANH_LIST.find((h) => ![dung, hy, ky, cuu].includes(h))!;
  if (strength.level === 'Trung hòa') method.push('Lá số gần trung hòa nên dụng thần chỉ mang tính điều chỉnh nhẹ, không cần bổ sung quá mức.');
  method.push('Phương pháp: phù ức (mạnh thì tiết/chế, yếu thì sinh/phù).');
  let dieuHau: Hanh | null = null;
  let dieuHauNote: string | null = null;
  if ([11, 0, 1].includes(monthChi) && tally['Hỏa'] < 1) {
    dieuHau = 'Hỏa';
    dieuHauNote = 'Sinh vào mùa đông mà cục thiếu Hỏa, khí hậu lạnh — theo phép điều hầu nên chú ý thêm Hỏa để sưởi ấm cục.';
  } else if ([5, 6, 7].includes(monthChi) && tally['Thủy'] < 1) {
    dieuHau = 'Thủy';
    dieuHauNote = 'Sinh vào mùa hè mà cục thiếu Thủy, khí hậu khô nóng — theo phép điều hầu nên chú ý thêm Thủy để làm dịu cục.';
  }
  return { dung, hy, ky, cuu, nhan, method, dieuHau, dieuHauNote };
}

/** Giờ đồng hồ đại diện cho một canh giờ (giữa canh: Tý → 00:00, Sửu → 02:00…). */
export const midHourOfChi = (chi: number) => chi * 2;

export function computeBazi(input: BirthInput): BaziChart {
  const rb = resolveBirth(input);
  const notes: string[] = [];
  const { day, month, year } = rb.solar;
  let clock: { hour: number; minute: number } | null = null;
  if (input.hour !== undefined) clock = { hour: input.hour, minute: input.minute ?? 0 };
  else if (input.hourChi !== undefined && input.hourChi >= 0) {
    clock = { hour: midHourOfChi(input.hourChi), minute: 0 };
    notes.push(`Chỉ biết giờ ${CHI[input.hourChi]}: dùng mốc ${String(clock.hour).padStart(2, '0')}:00 (giữa canh giờ) để xét tiết khí.`);
  }
  const lateZi = input.lateZiRule ?? 'next_day';
  const raw = pillarsAt(day, month, year, clock?.hour, clock?.minute ?? 0, lateZi);
  if (clock?.hour === 23) {
    notes.push(lateZi === 'next_day'
      ? 'Sinh trong khoảng 23:00–23:59 (giờ Tý đêm): trụ ngày tính sang ngày hôm sau.'
      : 'Sinh trong khoảng 23:00–23:59: giữ trụ ngày của hôm đó (lối "Tý đêm"), can giờ khởi theo ngày hôm sau.');
  }
  // Ngày sinh trùng ngày giao tiết?
  const prevT = adjacentTiet(raw.jdUT, -1);
  const nextT = adjacentTiet(raw.jdUT, 1);
  const near = [prevT, nextT].find((t) => Math.abs(t - raw.jdUT) < 1);
  if (near !== undefined) {
    const l = jdToLocal(near);
    const msg = `Ngày sinh sát thời điểm giao tiết (${String(l.hour).padStart(2, '0')}:${String(l.minute).padStart(2, '0')} ngày ${l.day}/${l.month}/${l.year})`;
    notes.push(clock ? `${msg} — trụ tháng phụ thuộc giờ sinh chính xác.` : `${msg} — không rõ giờ sinh nên trụ tháng (có thể cả trụ năm) chưa chắc chắn; đang tính theo 12:00.`);
  }
  if (!clock) notes.push('Không rõ giờ sinh: chỉ lập được 3 trụ (năm, tháng, ngày); phần ngũ hành và vượng suy kém chính xác hơn.');
  const baziYear = raw.year[0] === (((year + 6) % 10) + 10) % 10 ? year : year - 1;
  if (rb.lunar.year !== baziYear) {
    notes.push(`Năm bát tự tính theo Lập Xuân là ${canChiName(raw.year[0], raw.year[1])} (khác năm âm lịch ${rb.canChi.year} tính theo Tết).`);
  }

  const dm = raw.day[0];
  const mk = (key: PillarKey, [c, z]: [number, number]): Pillar => ({
    key,
    label: PILLAR_LABEL[key],
    can: c,
    chi: z,
    canName: CAN[c],
    chiName: CHI[z],
    canHanh: canHanh(c),
    chiHanh: chiHanh(z),
    napAm: napAm(c, z),
    hidden: hiddenOf(z, dm),
    canTenGod: key === 'day' ? null : tenGod(dm, c),
    truongSinh: truongSinh(dm, z),
    thanSat: [],
    khongVong: false,
  });
  const pillars: Pillar[] = [mk('year', raw.year), mk('month', raw.month), mk('day', raw.day)];
  if (raw.hour) pillars.push(mk('hour', raw.hour));

  const tally = emptyTally();
  for (const p of pillars) {
    tally[p.canHanh] += 1;
    for (const h of p.hidden) tally[h.hanh] += h.weight;
  }
  for (const h of HANH_LIST) tally[h] = r2(tally[h]);
  const sum = HANH_LIST.reduce((s, h) => s + tally[h], 0);
  const tallyPct = emptyTally();
  for (const h of HANH_LIST) tallyPct[h] = Math.round((tally[h] / sum) * 100);

  const strength = computeStrength(pillars);
  const gods = computeGods(canHanh(dm), tally, strength, raw.month[1]);
  const relations = computeRelations(pillars.map((p) => ({ key: p.key, can: p.can, chi: p.chi })));
  const ts = computeThanSat(pillars);

  // Đại vận
  const forward = isYang(raw.year[0]) === (input.gender === 'nam');
  const termJd = forward ? nextT : prevT;
  const days = Math.abs(termJd - raw.jdUT);
  const totalMonths = Math.round(days * 4); // 3 ngày = 1 năm → 1 ngày = 4 tháng
  const startYears = Math.floor(totalMonths / 12);
  const startMonths = totalMonths % 12;
  const startJd = raw.jdUT + days * 120;
  const startYear = jdToLocal(startJd).year;
  const termLocal = jdToLocal(termJd);
  const lam = Math.round(apparentSunLongitude(termJd + 0.01));
  const termIdx = Math.floor(((((lam - 315) % 360) + 360) % 360) / 30 + 0.01) % 12;
  const lp: LuckPillar[] = [];
  for (let i = 1; i <= 10; i++) {
    const c = (((raw.month[0] + (forward ? i : -i)) % 10) + 10) % 10;
    const z = mod12(raw.month[1] + (forward ? i : -i));
    const from = startYear + (i - 1) * 10;
    lp.push({
      index: i,
      can: c,
      chi: z,
      name: canChiName(c, z),
      napAm: napAm(c, z).name,
      tenGod: tenGod(dm, c),
      branchGod: tenGod(dm, TANG_CAN[z][0]),
      ageFrom: startYears + (i - 1) * 10,
      fromYear: from,
      toYear: from + 9,
    });
  }

  return {
    input,
    name: input.name || 'Bạn',
    gender: input.gender,
    solar: rb.solar,
    lunar: rb.lunar,
    baziYear,
    hasHour: !!clock,
    clock,
    pillars,
    dayMaster: { can: dm, name: CAN[dm], hanh: canHanh(dm), yang: isYang(dm) },
    tally,
    tallyPct,
    strength,
    gods,
    relations,
    thanSat: ts.list,
    khongVong: ts.kv,
    daiVan: { forward, days: r2(days), startYears, startMonths, startYear, termName: TIET_NAMES[termIdx], termLocal, pillars: lp },
    notes,
    monthIdx: raw.monthIdx,
  };
}

// ---------------------------------------------------------------- lưu niên & vận khí
export type GodRole = 'dụng' | 'hỷ' | 'nhàn' | 'cừu' | 'kỵ';
export function roleOf(g: Gods, h: Hanh): GodRole {
  if (h === g.dung) return 'dụng';
  if (h === g.hy) return 'hỷ';
  if (h === g.ky) return 'kỵ';
  if (h === g.cuu) return 'cừu';
  return 'nhàn';
}
const ROLE_POINTS: Record<GodRole, number> = { dụng: 2, hỷ: 1, nhàn: 0, cừu: -1, kỵ: -2 };

export interface PeriodReading {
  can: number;
  chi: number;
  name: string;
  napAm: string;
  stemGod: TenGod;
  branchGod: TenGod;
  stemRole: GodRole;
  branchRole: GodRole;
  relations: { kind: RelationKind; text: string; tone: 'good' | 'bad' | 'mid' }[];
  score: number;
}

/** Đánh giá một can chi (năm/tháng/ngày/đại vận) đối với lá số. */
export function evaluatePeriod(chart: BaziChart, can: number, chi: number, weight = 1): PeriodReading {
  const dm = chart.dayMaster.can;
  const sH = canHanh(can);
  const bH = canHanh(TANG_CAN[chi][0]);
  const stemRole = roleOf(chart.gods, sH);
  const branchRole = roleOf(chart.gods, bH);
  let score = 50 + 9 * ROLE_POINTS[stemRole] + 9 * ROLE_POINTS[branchRole];
  const relations: PeriodReading['relations'] = [];
  for (const p of chart.pillars) {
    for (const r of branchRelations(chi, p.chi)) {
      if (r.kind === 'Bán hợp' || r.kind === 'Tự hình') continue;
      const tone = RELATION_TONE[r.kind];
      const w = p.key === 'day' ? 2 : 1;
      score += (tone === 'good' ? 3 : tone === 'bad' ? -4 : -2) * w;
      relations.push({ kind: r.kind, text: `${CHI[chi]} ${r.kind.toLowerCase()} ${CHI[p.chi]} (trụ ${PILLAR_LABEL[p.key].toLowerCase()})${r.detail ? ' — ' + r.detail : ''}`, tone });
    }
    for (const r of stemRelations(can, p.can)) {
      const tone = RELATION_TONE[r.kind];
      score += tone === 'good' ? 2 : -2;
      relations.push({ kind: r.kind, text: `${CAN[can]} ${r.kind === 'Thiên can ngũ hợp' ? 'hợp' : 'xung'} ${CAN[p.can]} (trụ ${PILLAR_LABEL[p.key].toLowerCase()})`, tone });
    }
  }
  score = 50 + (score - 50) * weight;
  return {
    can,
    chi,
    name: canChiName(can, chi),
    napAm: napAm(can, chi).name,
    stemGod: tenGod(dm, can),
    branchGod: tenGod(dm, TANG_CAN[chi][0]),
    stemRole,
    branchRole,
    relations,
    score: Math.max(5, Math.min(95, Math.round(score))),
  };
}

export const yearPillarOf = (y: number): [number, number] => [(((y + 6) % 10) + 10) % 10, mod12(y + 8)];

export function currentDaiVan(chart: BaziChart, year: number): LuckPillar | null {
  return chart.daiVan.pillars.find((p) => year >= p.fromYear && year <= p.toYear) ?? null;
}

export interface LuuNien extends PeriodReading {
  year: number;
  age: number;
  daiVan: LuckPillar | null;
  daiVanReading: PeriodReading | null;
}

/** Lưu niên (năm can chi bắt đầu từ Lập Xuân của năm dương lịch `year`). */
export function luuNien(chart: BaziChart, year: number): LuuNien {
  const [c, z] = yearPillarOf(year);
  const dv = currentDaiVan(chart, year);
  return {
    ...evaluatePeriod(chart, c, z),
    year,
    age: year - chart.solar.year,
    daiVan: dv,
    daiVanReading: dv ? evaluatePeriod(chart, dv.can, dv.chi) : null,
  };
}

/** Trụ năm/tháng/ngày của một thời điểm (dùng cho Vận khí). */
export function pillarsOfDate(d: Date) {
  return pillarsAt(d.getDate(), d.getMonth() + 1, d.getFullYear(), d.getHours(), d.getMinutes());
}

export { CAN, CHI };
