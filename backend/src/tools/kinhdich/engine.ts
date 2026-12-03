// Lập quẻ Kinh Dịch: gieo 3 đồng xu × 6 lần, Mai Hoa Dịch Số, quẻ đầu năm.
import { CHI, KHAC, SINH, type Hanh } from '../../engine/constants';
import { chiOfYear, hourToChi } from '../../engine/birth';
import { solarToLunar } from '../../engine/lunar';
import { HEXAGRAMS, TRIGRAMS, hexName, trigram, type HexData, type Level, type Trigram } from './data';

/** Giá trị hào: 6 lão âm (động), 7 thiếu dương, 8 thiếu âm, 9 lão dương (động). */
export type Line = 6 | 7 | 8 | 9;

export const isYang = (v: Line) => v === 7 || v === 9;
export const isMoving = (v: Line) => v === 6 || v === 9;

const BY_PAIR = new Map(HEXAGRAMS.map((h) => [h.upper * 10 + h.lower, h]));

export function trigramOf(bits: number[]): Trigram {
  const t = TRIGRAMS.find((x) => x.lines[0] === bits[0] && x.lines[1] === bits[1] && x.lines[2] === bits[2]);
  if (!t) throw new Error('Hào không hợp lệ');
  return t;
}

export function hexByTrigrams(upper: number, lower: number): HexData {
  return BY_PAIR.get(upper * 10 + lower)!;
}

/** 6 hào (dưới → trên, 1 = dương) → quẻ kép. */
export function hexOf(bits: number[]): HexData {
  return hexByTrigrams(trigramOf(bits.slice(3, 6)).id, trigramOf(bits.slice(0, 3)).id);
}

export function hexBits(h: HexData): number[] {
  return [...trigram(h.lower).lines, ...trigram(h.upper).lines];
}

/** Hỗ quẻ: hào 2-3-4 làm quẻ dưới, hào 3-4-5 làm quẻ trên. */
export function nuclearOf(bits: number[]): HexData {
  return hexOf([bits[1], bits[2], bits[3], bits[2], bits[3], bits[4]]);
}

export interface Cast {
  lines: Line[];
  bits: number[];
  main: HexData;
  nuclear: HexData;
  /** Biến quẻ, null nếu không có hào động. */
  changed: HexData | null;
  /** Vị trí hào động, 1 = hào sơ. */
  moving: number[];
}

export function castFromLines(lines: Line[]): Cast {
  const bits = lines.map((v) => (isYang(v) ? 1 : 0));
  const moving = lines.flatMap((v, i) => (isMoving(v) ? [i + 1] : []));
  const changedBits = bits.map((b, i) => (isMoving(lines[i]) ? 1 - b : b));
  return {
    lines,
    bits,
    main: hexOf(bits),
    nuclear: nuclearOf(bits),
    changed: moving.length ? hexOf(changedBits) : null,
    moving,
  };
}

export function parseLines(s: string | null): Line[] | null {
  if (!s || !/^[6-9]{6}$/.test(s)) return null;
  return s.split('').map(Number) as Line[];
}

/** Ba đồng xu: mặt ngửa = 3, mặt sấp = 2. */
export function tossCoins(rand: () => number): { coins: boolean[]; value: Line } {
  const coins = [rand() < 0.5, rand() < 0.5, rand() < 0.5];
  const value = coins.reduce<number>((s, up) => s + (up ? 3 : 2), 0) as Line;
  return { coins, value };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededLines(seed: string): Line[] {
  const rand = mulberry32(hashString(seed));
  return Array.from({ length: 6 }, () => tossCoins(rand).value);
}

/** Quẻ đầu năm: cố định theo năm âm lịch + tên (không phân biệt hoa thường, khoảng trắng). */
export const yearSeed = (year: number, name: string) => `que-dau-nam|${year}|${name.trim().toLowerCase().replace(/\s+/g, ' ')}`;

/** Cách đọc theo số hào động (quy tắc phổ biến của Chu Hy). */
export function readingRule(c: Cast): string {
  const n = c.moving.length;
  if (n === 0) return 'Không có hào động: đọc lời quẻ (thoán từ) của quẻ chính.';
  if (n === 1) return `Một hào động: lấy lời hào ${c.moving[0]} của quẻ chính làm chính.`;
  if (n === 2) return `Hai hào động: lấy lời hào trên (hào ${c.moving[1]}) làm chính, hào ${c.moving[0]} để tham khảo.`;
  if (n === 3) return 'Ba hào động: đọc lời quẻ chính và quẻ biến, quẻ chính là chủ.';
  if (n === 6) return 'Sáu hào đều động: đọc lời quẻ biến.';
  return 'Nhiều hào động: lấy lời quẻ biến làm chính, quẻ chính để tham khảo.';
}

export function castSummary(c: Cast, label = 'Quẻ chính'): string {
  const { main, changed, nuclear } = c;
  const lines = [
    `${label}: số ${main.n} ${hexName(main)} (${main.han}) — ${main.meaning}`,
    `Công việc: ${main.cv} Tình cảm: ${main.tc} Tài lộc: ${main.tl}`,
    `Hào động: ${c.moving.length ? c.moving.map((m) => `hào ${m}: ${main.hao[m - 1]}`).join(' | ') : 'không có'}`,
    `Hỗ quẻ: ${hexName(nuclear)} — ${nuclear.meaning}`,
  ];
  if (changed) lines.push(`Biến quẻ: số ${changed.n} ${hexName(changed)} — ${changed.meaning}`);
  lines.push(`Cách đọc: ${readingRule(c)}`);
  return lines.join('\n');
}

/* ---------------- Mai Hoa Dịch Số ---------------- */

const mod8 = (n: number) => ((n % 8) + 8) % 8 || 8;
const mod6 = (n: number) => ((n % 6) + 6) % 6 || 6;

export interface Relation {
  label: string;
  level: Level;
  text: string;
}

/** Quan hệ ngũ hành của Thể với một quẻ khác. */
export function relate(the: Hanh, other: Hanh): Relation {
  if (the === other) return { label: 'Tỷ hòa', level: 'cat', text: 'Thể và Dụng cùng hành: hòa hợp, việc thuận lợi.' };
  if (SINH[other] === the) return { label: 'Dụng sinh Thể', level: 'cat', text: 'Được trợ giúp, có lợi đến, việc dễ thành — đại cát.' };
  if (KHAC[the] === other) return { label: 'Thể khắc Dụng', level: 'binh', text: 'Mình chế ngự được việc; thành nhưng phải bỏ công sức.' };
  if (SINH[the] === other) return { label: 'Thể sinh Dụng', level: 'binh', text: 'Mình phải hao tổn, cho đi nhiều; việc khó có lợi.' };
  return { label: 'Dụng khắc Thể', level: 'hung', text: 'Bị áp chế, trở ngại từ bên ngoài; nên thận trọng hoặc hoãn lại.' };
}

export interface MaiHoa {
  upper: number;
  lower: number;
  /** Hào động 1–6. */
  moving: number;
  cast: Cast;
  the: Trigram;
  dung: Trigram;
  /** Quẻ đơn của biến quẻ ở vị trí Dụng (kết cục). */
  bienDung: Trigram;
  relation: Relation;
  hoRelations: { trigram: Trigram; relation: Relation }[];
  bienRelation: Relation;
  steps: string[];
}

function buildMaiHoa(upper: number, lower: number, moving: number, steps: string[]): MaiHoa {
  const bits = [...trigram(lower).lines, ...trigram(upper).lines];
  const lines = bits.map((b, i) => (i + 1 === moving ? (b ? 9 : 6) : b ? 7 : 8)) as Line[];
  const cast = castFromLines(lines);
  const dungIsLower = moving <= 3;
  const the = trigram(dungIsLower ? upper : lower);
  const dung = trigram(dungIsLower ? lower : upper);
  const changed = cast.changed!;
  const bienDung = trigram(dungIsLower ? changed.lower : changed.upper);
  const nu = cast.nuclear;
  return {
    upper, lower, moving, cast, the, dung, bienDung,
    relation: relate(the.hanh, dung.hanh),
    hoRelations: [trigram(nu.upper), trigram(nu.lower)].map((t) => ({ trigram: t, relation: relate(the.hanh, t.hanh) })),
    bienRelation: relate(the.hanh, bienDung.hanh),
    steps,
  };
}

/** Lập quẻ theo hai số: thượng quái = a mod 8, hạ quái = b mod 8, hào động = (a + b + số giờ) mod 6. */
export function maiHoaFromNumbers(a: number, b: number, hourChi: number): MaiHoa {
  const h = hourChi + 1;
  const upper = mod8(a);
  const lower = mod8(b);
  const moving = mod6(a + b + h);
  return buildMaiHoa(upper, lower, moving, [
    `Thượng quái: ${a} chia 8 dư ${upper % 8} → ${trigram(upper).name} (${upper}).`,
    `Hạ quái: ${b} chia 8 dư ${lower % 8} → ${trigram(lower).name} (${lower}).`,
    `Hào động: (${a} + ${b} + giờ ${CHI[hourChi]} = ${h}) = ${a + b + h}, chia 6 dư ${(a + b + h) % 6} → hào ${moving}.`,
  ]);
}

/** Lập quẻ theo thời gian: (năm chi + tháng âm + ngày âm) → thượng; cộng thêm số giờ → hạ và hào động. */
export function maiHoaFromTime(d: Date): MaiHoa & { lunar: { day: number; month: number; year: number }; hourChi: number } {
  const lunar = solarToLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
  const yc = chiOfYear(lunar.year);
  const hc = hourToChi(d.getHours());
  const base = yc + 1 + lunar.month + lunar.day;
  const total = base + hc + 1;
  const upper = mod8(base);
  const lower = mod8(total);
  const moving = mod6(total);
  const m = buildMaiHoa(upper, lower, moving, [
    `Năm ${CHI[yc]} (${yc + 1}) + tháng ${lunar.month} + ngày ${lunar.day} âm lịch = ${base}, chia 8 dư ${base % 8} → thượng quái ${trigram(upper).name}.`,
    `${base} + giờ ${CHI[hc]} (${hc + 1}) = ${total}, chia 8 dư ${total % 8} → hạ quái ${trigram(lower).name}.`,
    `${total} chia 6 dư ${total % 6} → hào động ${moving}.`,
  ]);
  return { ...m, lunar: { day: lunar.day, month: lunar.month, year: lunar.year }, hourChi: hc };
}

export function maiHoaSummary(m: MaiHoa): string {
  return [
    castSummary(m.cast),
    `Thể: ${m.the.name} (${m.the.hanh}); Dụng: ${m.dung.name} (${m.dung.hanh}) → ${m.relation.label}: ${m.relation.text}`,
    `Hỗ quẻ với Thể: ${m.hoRelations.map((r) => `${r.trigram.name} (${r.trigram.hanh}) ${r.relation.label}`).join('; ')}`,
    `Kết cục (biến Dụng ${m.bienDung.name}, ${m.bienDung.hanh}): ${m.bienRelation.label} — ${m.bienRelation.text}`,
  ].join('\n');
}
