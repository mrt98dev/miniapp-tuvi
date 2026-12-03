// Thần số học Pythagoras: chỉ số ngày sinh, biểu đồ, chu kỳ cá nhân, đỉnh cao, thử thách, tên.
import { reduceNumber, lifePath } from '../vanmenh/engine';

export { reduceNumber, lifePath };

export const digitSum = (n: number) => String(Math.abs(n)).split('').reduce((s, d) => s + Number(d), 0);
/** Rút gọn hẳn về 1–9 (không giữ số chủ đạo); 0 giữ nguyên. */
export function single(n: number): number {
  while (n > 9) n = digitSum(n);
  return n;
}

// ---------- Biểu đồ ngày sinh ----------
/** Bố cục lưới: hàng trên 3-6-9, giữa 2-5-8, dưới 1-4-7. */
export const GRID_LAYOUT = [
  [3, 6, 9],
  [2, 5, 8],
  [1, 4, 7],
];

export interface Arrow {
  id: string;
  digits: [number, number, number];
  full: string;
  empty: string;
}

export const ARROWS: Arrow[] = [
  { id: '123', digits: [1, 2, 3], full: 'Mũi tên Kế hoạch', empty: 'Thiếu kế hoạch' },
  { id: '456', digits: [4, 5, 6], full: 'Mũi tên Ý chí', empty: 'Mũi tên Uất giận' },
  { id: '789', digits: [7, 8, 9], full: 'Mũi tên Hành động', empty: 'Mũi tên Thụ động' },
  { id: '147', digits: [1, 4, 7], full: 'Mũi tên Thực tế', empty: 'Thiếu thực tế' },
  { id: '258', digits: [2, 5, 8], full: 'Mũi tên Cân bằng cảm xúc', empty: 'Mũi tên Nhạy cảm' },
  { id: '369', digits: [3, 6, 9], full: 'Mũi tên Trí tuệ', empty: 'Mũi tên Trí nhớ ngắn hạn' },
  { id: '159', digits: [1, 5, 9], full: 'Mũi tên Quyết tâm', empty: 'Mũi tên Trì hoãn' },
  { id: '357', digits: [3, 5, 7], full: 'Mũi tên Tâm linh', empty: 'Mũi tên Hoài nghi' },
];

export type Counts = Record<number, number>;

export function countDigits(digits: number[]): Counts {
  const c: Counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of digits) if (d >= 1 && d <= 9) c[d]++;
  return c;
}

export const birthDigits = (day: number, month: number, year: number) => `${day}${month}${year}`.split('').map(Number);

export function arrowsOf(c: Counts) {
  return {
    full: ARROWS.filter((a) => a.digits.every((d) => c[d] > 0)),
    empty: ARROWS.filter((a) => a.digits.every((d) => c[d] === 0)),
  };
}

// ---------- Chu kỳ cá nhân ----------
export const personalYear = (day: number, month: number, year: number) => single(single(day) + single(month) + single(year));
export const personalMonth = (py: number, month: number) => single(py + single(month));
export const personalDay = (pm: number, day: number) => single(pm + single(day));

// ---------- Đỉnh cao & thử thách ----------
export interface Period {
  index: number;
  value: number;
  from: number;
  /** null = đến cuối đời */
  to: number | null;
}

/** Tuổi kết thúc đỉnh cao 1 = 36 − số chủ đạo (11→2, 22→4, 33→6). */
export const firstPeakEnd = (lp: number) => 36 - single(lp);

function periods(values: number[], lp: number): Period[] {
  const e = firstPeakEnd(lp);
  const bounds: [number, number | null][] = [[0, e], [e + 1, e + 9], [e + 10, e + 18], [e + 19, null]];
  return values.map((value, i) => ({ index: i + 1, value, from: bounds[i][0], to: bounds[i][1] }));
}

export function pinnacles(day: number, month: number, year: number): Period[] {
  const d = single(day), m = single(month), y = single(year);
  const p1 = reduceNumber(m + d);
  const p2 = reduceNumber(d + y);
  const p3 = reduceNumber(single(p1) + single(p2));
  const p4 = reduceNumber(m + y);
  return periods([p1, p2, p3, p4], lifePath(year, month, day));
}

export function challenges(day: number, month: number, year: number): Period[] {
  const d = single(day), m = single(month), y = single(year);
  const c1 = Math.abs(m - d);
  const c2 = Math.abs(d - y);
  const c3 = Math.abs(c1 - c2);
  const c4 = Math.abs(m - y);
  return periods([c1, c2, c3, c4], lifePath(year, month, day));
}

export const periodAt = (ps: Period[], age: number) => ps.find((p) => age >= p.from && (p.to === null || age <= p.to)) ?? ps[ps.length - 1];

// ---------- Tên ----------
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);
export const letterValue = (ch: string) => ((ch.charCodeAt(0) - 65) % 9) + 1;

/** Bỏ dấu tiếng Việt, đ→D, giữ chữ cái A–Z và khoảng trắng. */
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface NameLetter {
  ch: string;
  value: number;
  vowel: boolean;
}

export function nameLetters(name: string): NameLetter[] {
  return normalizeName(name)
    .replace(/ /g, '')
    .split('')
    .map((ch) => ({ ch, value: letterValue(ch), vowel: VOWELS.has(ch) }));
}

/** Cộng theo từng từ rồi rút gọn (cách phổ biến, giữ số chủ đạo ở từng bước tổng). */
function wordwise(name: string, pick: (l: NameLetter) => boolean): number {
  const words = normalizeName(name).split(' ').filter(Boolean);
  const total = words.reduce((s, w) => s + reduceNumber(nameLetters(w).filter(pick).reduce((a, l) => a + l.value, 0)), 0);
  return reduceNumber(total);
}

export const expressionNumber = (name: string) => wordwise(name, () => true);
export const soulNumber = (name: string) => wordwise(name, (l) => l.vowel);
export const personalityNumber = (name: string) => wordwise(name, (l) => !l.vowel);
export const maturityNumber = (lp: number, expr: number) => reduceNumber(single(lp) + single(expr));

// ---------- Tổng hợp ----------
export interface NumerologyProfile {
  day: number;
  month: number;
  year: number;
  lifePath: number;
  birthday: number;
  attitude: number;
  counts: Counts;
  arrows: { full: Arrow[]; empty: Arrow[] };
  pinnacles: Period[];
  challenges: Period[];
  name?: {
    raw: string;
    normalized: string;
    letters: NameLetter[];
    expression: number;
    soul: number;
    personality: number;
    maturity: number;
    counts: Counts;
    combined: Counts;
    missing: number[];
  };
}

export function profile(day: number, month: number, year: number, name?: string): NumerologyProfile {
  const lp = lifePath(year, month, day);
  const counts = countDigits(birthDigits(day, month, year));
  const p: NumerologyProfile = {
    day,
    month,
    year,
    lifePath: lp,
    birthday: reduceNumber(day),
    attitude: single(single(day) + single(month)),
    counts,
    arrows: arrowsOf(counts),
    pinnacles: pinnacles(day, month, year),
    challenges: challenges(day, month, year),
  };
  const letters = name ? nameLetters(name) : [];
  if (name && letters.length) {
    const nc = countDigits(letters.map((l) => l.value));
    const combined = countDigits([...birthDigits(day, month, year), ...letters.map((l) => l.value)]);
    const expression = expressionNumber(name);
    p.name = {
      raw: name,
      normalized: normalizeName(name),
      letters,
      expression,
      soul: soulNumber(name),
      personality: personalityNumber(name),
      maturity: maturityNumber(lp, expression),
      counts: nc,
      combined,
      missing: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => nc[d] === 0),
    };
  }
  return p;
}
