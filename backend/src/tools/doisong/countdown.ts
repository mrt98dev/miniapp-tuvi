// Đếm ngược tới các ngày lễ (dương/âm lịch), sinh nhật và sự kiện tự thêm.
import { lunarMonthLength, lunarToSolar, solarToLunar } from '../../engine/lunar';
import { resolveBirth } from '../../engine/birth';
import { profileToBirthInput, type Profile } from '../../lib/profile';

export interface CountEvent {
  id: string;
  name: string;
  icon: string;
  date: Date;
  /** Mô tả ngày, vd. "Mùng 1 tháng Giêng âm lịch". */
  note: string;
  kind: 'le' | 'sinh-nhat' | 'custom';
}

export interface CustomEvent {
  id: string;
  name: string;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  /** Chỉ dùng cho sự kiện dương lịch một lần; bỏ trống = lặp hằng năm. */
  year?: number;
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

/** Lần tới (tính cả hôm nay) của ngày dương lịch lặp hằng năm; 29/2 rơi về 28/2 ở năm thường. */
export function nextSolar(day: number, month: number, from: Date): Date {
  const today = startOfDay(from);
  for (let y = from.getFullYear(); ; y++) {
    const d = new Date(y, month - 1, Math.min(day, daysInMonth(y, month)));
    if (d >= today) return d;
  }
}

/** Lần tới (tính cả hôm nay) của ngày âm lịch lặp hằng năm; ngày 30 rơi về 29 nếu tháng thiếu. */
export function nextLunar(day: number, month: number, from: Date): Date {
  const today = startOfDay(from);
  const ly = solarToLunar(from.getDate(), from.getMonth() + 1, from.getFullYear()).year;
  for (let y = ly - 1; y <= ly + 2; y++) {
    const len = lunarMonthLength(month, y, false);
    if (!len) continue;
    const s = lunarToSolar(Math.min(day, len), month, y, false);
    if (!s) continue;
    const d = new Date(s[2], s[1] - 1, s[0]);
    if (d >= today) return d;
  }
  throw new Error('Không tính được ngày âm lịch');
}

export interface Remaining {
  past: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function remaining(target: Date, now: Date): Remaining {
  const totalMs = target.getTime() - now.getTime();
  const abs = Math.abs(totalMs);
  const s = Math.floor(abs / 1000);
  return {
    past: totalMs < 0,
    totalMs,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Số ngày lịch còn lại (0 = hôm nay). */
export function daysUntil(target: Date, now: Date): number {
  return Math.round((startOfDay(target).getTime() - startOfDay(now).getTime()) / 86400000);
}

const LUNAR_MONTH_NAME = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
export const lunarDayLabel = (d: number, m: number) =>
  `${d <= 10 ? 'Mùng ' + d : d === 15 ? 'Rằm' : 'Ngày ' + d} tháng ${LUNAR_MONTH_NAME[m]} âm lịch`;

const LUNAR_HOLIDAYS: [string, string, string, number, number][] = [
  ['tet', 'Tết Nguyên Đán', '🧧', 1, 1],
  ['via-than-tai', 'Vía Thần Tài', '💰', 10, 1],
  ['ram-gieng', 'Rằm tháng Giêng', '🏮', 15, 1],
  ['gio-to', 'Giỗ Tổ Hùng Vương', '🏯', 10, 3],
  ['phat-dan', 'Lễ Phật Đản', '🪷', 15, 4],
  ['doan-ngo', 'Tết Đoan Ngọ', '🍑', 5, 5],
  ['vu-lan', 'Lễ Vu Lan', '🌹', 15, 7],
  ['trung-thu', 'Tết Trung Thu', '🥮', 15, 8],
  ['ong-tao', 'Ông Công ông Táo', '🐟', 23, 12],
];

const SOLAR_HOLIDAYS: [string, string, string, number, number][] = [
  ['tet-duong', 'Tết Dương lịch', '🎆', 1, 1],
  ['valentine', 'Lễ Tình nhân', '💝', 14, 2],
  ['8-3', 'Quốc tế Phụ nữ', '💐', 8, 3],
  ['30-4', 'Giải phóng miền Nam', '🇻🇳', 30, 4],
  ['1-5', 'Quốc tế Lao động', '🛠', 1, 5],
  ['1-6', 'Quốc tế Thiếu nhi', '🎈', 1, 6],
  ['2-9', 'Quốc khánh', '🇻🇳', 2, 9],
  ['20-10', 'Phụ nữ Việt Nam', '🌷', 20, 10],
  ['20-11', 'Nhà giáo Việt Nam', '📚', 20, 11],
  ['noel', 'Giáng sinh', '🎄', 25, 12],
];

export function holidayEvents(now: Date): CountEvent[] {
  return [
    ...LUNAR_HOLIDAYS.map(([id, name, icon, d, m]) => ({ id, name, icon, date: nextLunar(d, m, now), note: lunarDayLabel(d, m), kind: 'le' as const })),
    ...SOLAR_HOLIDAYS.map(([id, name, icon, d, m]) => ({ id, name, icon, date: nextSolar(d, m, now), note: `${d}/${m} dương lịch`, kind: 'le' as const })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function birthdayEvents(p: Profile, now: Date): CountEvent[] {
  const b = resolveBirth(profileToBirthInput(p));
  const solar = nextSolar(b.solar.day, b.solar.month, now);
  const lunar = nextLunar(b.lunar.day, b.lunar.month, now);
  return [
    {
      id: `sn-duong-${p.id}`,
      name: `Sinh nhật ${p.name}`,
      icon: '🎂',
      date: solar,
      note: `${b.solar.day}/${b.solar.month} dương lịch · tròn ${solar.getFullYear() - b.solar.year} tuổi`,
      kind: 'sinh-nhat',
    },
    {
      id: `sn-am-${p.id}`,
      name: `Sinh nhật âm lịch ${p.name}`,
      icon: '🌙',
      date: lunar,
      note: lunarDayLabel(b.lunar.day, b.lunar.month),
      kind: 'sinh-nhat',
    },
  ];
}

export function customToEvent(c: CustomEvent, now: Date): CountEvent {
  const date =
    c.calendar === 'lunar'
      ? nextLunar(c.day, c.month, now)
      : c.year
        ? new Date(c.year, c.month - 1, c.day)
        : nextSolar(c.day, c.month, now);
  const note =
    c.calendar === 'lunar'
      ? `${lunarDayLabel(c.day, c.month)}, hằng năm`
      : c.year
        ? `${c.day}/${c.month}/${c.year}`
        : `${c.day}/${c.month} dương lịch, hằng năm`;
  return { id: c.id, name: c.name, icon: '⭐', date, note, kind: 'custom' };
}
