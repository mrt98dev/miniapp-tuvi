// Chuẩn hóa thông tin ngày sinh dùng chung cho mọi công cụ (kể cả công cụ không cần giờ sinh).
import { CAN, CHI, mod12 } from './constants';
import type { BirthInput } from './chart';
import { jdFromDate, jdToDate, lunarToSolar, solarToLunar, type LunarDate } from './lunar';

export interface ResolvedBirth {
  /** Ngày dương lịch người dùng sinh (trước khi xét giờ Tý muộn). */
  solar: { day: number; month: number; year: number; hour?: number; minute?: number };
  /** Ngày âm lịch dùng để tính (đã xét giờ Tý muộn nếu có). */
  lunar: LunarDate;
  /** Giờ địa chi 0–11, null nếu không rõ giờ sinh. */
  hourChi: number | null;
  /** Julian day number của ngày dùng để tính can chi ngày. */
  jd: number;
  yearCan: number;
  yearChi: number;
  canChi: { year: string; month: string; day: string; hour: string | null };
  notes: string[];
}

export const canOfYear = (y: number) => (((y + 6) % 10) + 10) % 10;
export const chiOfYear = (y: number) => mod12(y + 8);
export const canChiOfYear = (y: number) => `${CAN[canOfYear(y)]} ${CHI[chiOfYear(y)]}`;
export const hourToChi = (hour: number) => Math.floor((hour + 1) / 2) % 12;
export const dayCanChi = (jd: number) => ({ can: (jd + 9) % 10, chi: (jd + 1) % 12 });

export function hasHour(input: BirthInput): boolean {
  return input.hour !== undefined || (input.hourChi !== undefined && input.hourChi >= 0);
}

export function resolveBirth(input: BirthInput): ResolvedBirth {
  const notes: string[] = [];
  let sd: number, sm: number, sy: number;
  if (input.calendar === 'solar') {
    [sd, sm, sy] = [input.day, input.month, input.year];
    const dt = new Date(sy, sm - 1, sd);
    if (dt.getMonth() !== sm - 1) throw new Error(`Tháng ${sm}/${sy} không có ngày ${sd}`);
  } else {
    const s = lunarToSolar(input.day, input.month, input.year, !!input.leapMonth);
    if (!s) throw new Error(`Năm ${input.year} không có tháng ${input.month} nhuận`);
    [sd, sm, sy] = s;
    const back = solarToLunar(sd, sm, sy);
    if (back.day !== input.day) throw new Error(`Tháng ${input.month} âm lịch năm ${input.year} không có ngày ${input.day}`);
  }
  let hourChi: number | null = null;
  let jd = jdFromDate(sd, sm, sy);
  if (input.hour !== undefined) {
    hourChi = hourToChi(input.hour);
    if (input.hour === 23 && (input.lateZiRule ?? 'next_day') === 'next_day') {
      jd += 1;
      notes.push('Sinh sau 23:00 (giờ Tý muộn): ngày âm được tính sang ngày hôm sau.');
    }
  } else if (input.hourChi !== undefined && input.hourChi >= 0) hourChi = input.hourChi;
  const lunar = solarToLunar(...jdToDate(jd));
  const yearCan = canOfYear(lunar.year);
  const yearChi = chiOfYear(lunar.year);
  const mCan = (yearCan * 2 + 2 + (lunar.month - 1)) % 10;
  const d = dayCanChi(jd);
  return {
    solar: { day: sd, month: sm, year: sy, hour: input.hour, minute: input.minute },
    lunar,
    hourChi,
    jd,
    yearCan,
    yearChi,
    canChi: {
      year: `${CAN[yearCan]} ${CHI[yearChi]}`,
      month: `${CAN[mCan]} ${CHI[mod12(lunar.month + 1)]}`,
      day: `${CAN[d.can]} ${CHI[d.chi]}`,
      hour: hourChi === null ? null : `${CAN[((d.can % 5) * 2 + hourChi) % 10]} ${CHI[hourChi]}`,
    },
    notes,
  };
}
