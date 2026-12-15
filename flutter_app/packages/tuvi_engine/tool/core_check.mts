// Sinh kết quả mẫu cho lõi engine (lịch âm, can chi, resolveBirth, buildChart + analyze, greeting) từ bản TS,
// để tool/core_check.dart so với bản Dart trên rất nhiều ngày (ca thử công cụ chỉ có vài ngày sinh).
//
//   cd backend && TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/core_check.mts
//   cd flutter_app/packages/tuvi_engine && dart run tool/core_check.dart
//
// Lá số so bằng băm FNV-1a 32-bit (trên mã UTF-16) của JSON.stringify — nên kiểm luôn cả thứ tự khóa.
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXED_MS = Date.parse('2026-12-07T09:30:00+07:00');
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(FIXED_MS);
    else super(...(args as []));
  }
  static now() {
    return FIXED_MS;
  }
}
globalThis.Date = FixedDate as DateConstructor;

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../backend/src');
const lunar = await import(join(SRC, 'engine/lunar.ts'));
const birth = await import(join(SRC, 'engine/birth.ts'));
const chartM = await import(join(SRC, 'engine/chart.ts'));
const analysis = await import(join(SRC, 'engine/analysis.ts'));
const constants = await import(join(SRC, 'engine/constants.ts'));
const greet = await import(join(SRC, 'lib/greeting.ts'));

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Bộ sinh số giả ngẫu nhiên cố định (mulberry32) — chỉ để chọn ngày mẫu; Dart đọc lại đầu vào từ file.
let seed = 12345;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ri = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

// 1) Dương → âm: mỗi năm 1900–2100, cứ 3 ngày một mẫu (+ trọn năm 2020, 2023, 2033 có tháng nhuận).
const s2l: number[][] = [];
for (let y = 1900; y <= 2100; y++) {
  const full = y === 2020 || y === 2023 || y === 2033 || y === 1900 || y === 2100;
  const jd0 = lunar.jdFromDate(1, 1, y);
  const jd1 = lunar.jdFromDate(31, 12, y);
  for (let jd = jd0; jd <= jd1; jd += full ? 1 : 3) {
    const [d, m, yy] = lunar.jdToDate(jd);
    const l = lunar.solarToLunar(d, m, yy);
    s2l.push([d, m, yy, l.day, l.month, l.year, l.leap ? 1 : 0, l.jd]);
  }
}

// 2) Âm → dương: mỗi năm 1900–2100, mỗi tháng (thường + nhuận), ngày 1/15/29/30; kèm độ dài tháng.
const l2s: unknown[][] = [];
for (let y = 1900; y <= 2100; y++)
  for (let m = 1; m <= 12; m++)
    for (const leap of [false, true]) {
      const len = lunar.lunarMonthLength(m, y, leap);
      for (const d of [1, 15, 29, 30]) l2s.push([d, m, y, leap ? 1 : 0, lunar.lunarToSolar(d, m, y, leap), len]);
    }

// 3) Kinh độ mặt trời, jdFromDateTime.
const sun: number[][] = [];
for (let i = 0; i < 3000; i++) {
  const y = ri(1800, 2200), m = ri(1, 12), d = ri(1, 28), h = ri(0, 23), mi = ri(0, 59);
  const jd = lunar.jdFromDateTime(d, m, y, h, mi);
  sun.push([d, m, y, h, mi, jd, lunar.sunLongitudeDeg(jd)]);
}

// 4) Can chi & resolveBirth.
const misc: unknown[][] = [];
for (let y = 1800; y <= 2200; y++) misc.push(['year', y, birth.canOfYear(y), birth.chiOfYear(y), birth.canChiOfYear(y)]);
for (let h = 0; h <= 23; h++) misc.push(['hour', h, birth.hourToChi(h)]);
for (let c = 0; c < 10; c++) for (let ch = 0; ch < 12; ch++) {
  try {
    misc.push(['napAm', c, ch, constants.napAm(c, ch), constants.giapTyIndex(c, ch)]);
  } catch (e) {
    misc.push(['napAm', c, ch, 'ERR ' + (e as Error).message]);
  }
}

type Input = Record<string, unknown>;
function randomInput(): Input {
  const lunarCal = rnd() < 0.35;
  const y = ri(1900, 2099);
  const i: Input = { calendar: lunarCal ? 'lunar' : 'solar', year: y, month: ri(1, 12), day: ri(1, lunarCal ? 30 : 31), gender: rnd() < 0.5 ? 'nam' : 'nu' };
  // Thứ tự khóa như decodeInput (lib/params.ts) — BirthInput.toJson của Dart theo thứ tự này.
  if (rnd() < 0.2) i.name = rnd() < 0.5 ? '  Nguyễn Văn A ' : 'Lan';
  if (lunarCal && rnd() < 0.15) i.leapMonth = true;
  const hm = rnd();
  if (hm < 0.45) {
    i.hour = ri(0, 23);
    i.minute = ri(0, 59);
  } else if (hm < 0.9) i.hourChi = ri(0, 11);
  if (rnd() < 0.5) i.viewYear = ri(1950, 2150);
  if (rnd() < 0.15) i.lateZiRule = 'same_day';
  const r = rnd();
  if (r < 0.15) i.leapMonthRule = 'current';
  else if (r < 0.3) i.leapMonthRule = 'next';
  return i;
}

const resolved: unknown[] = [];
for (let k = 0; k < 3000; k++) {
  const input = randomInput();
  try {
    resolved.push([input, JSON.parse(JSON.stringify(birth.resolveBirth(input))), birth.hasHour(input)]);
  } catch (e) {
    resolved.push([input, 'ERR ' + (e as Error).message, birth.hasHour(input)]);
  }
}

// 5) Lá số + luận giải.
const charts: unknown[] = [];
const extraInputs: Input[] = [];
// Mọi tháng nhuận 2020/2023/2025/2028/2031/2033, nửa đầu & nửa sau, cả 3 quy tắc.
for (const [y, m] of [[2020, 4], [2023, 2], [2025, 6], [2028, 5], [2031, 3], [2033, 11], [1984, 10], [1995, 8]])
  for (const d of [3, 15, 16, 29])
    for (const rule of [undefined, 'current', 'next'])
      extraInputs.push({ calendar: 'lunar', year: y, month: m, day: d, gender: d % 2 ? 'nam' : 'nu', leapMonth: true, hourChi: (d + m) % 12, ...(rule ? { leapMonthRule: rule } : {}) });
for (let k = 0; k < 4000; k++) extraInputs.push(randomInput());
for (const [k, input] of extraInputs.entries()) {
  try {
    const c = chartM.buildChart(input);
    const s = JSON.stringify(c);
    const a = JSON.stringify(analysis.analyze(c));
    charts.push([input, fnv(s), fnv(a), k < 15 ? JSON.parse(s) : null, k < 15 ? JSON.parse(a) : null]);
  } catch (e) {
    charts.push([input, 'ERR ' + (e as Error).message]);
  }
}
const cur = chartM.currentLunarYear();

// 6) Lời chào ở nhiều thời điểm.
const greets: unknown[] = [];
for (let k = 0; k < 500; k++) {
  const ms = Date.UTC(ri(1950, 2090), ri(0, 11), ri(1, 28), ri(0, 23), ri(0, 59));
  greets.push([ms, greet.greeting(new RealDate(ms))]);
}

writeFileSync(join(here, 'parity/core.json'), JSON.stringify({ s2l, l2s, sun, misc, resolved, charts, currentLunarYear: cur, greets }));
console.log(`core: s2l=${s2l.length} l2s=${l2s.length} sun=${sun.length} resolved=${resolved.length} charts=${charts.length} greets=${greets.length}`);
