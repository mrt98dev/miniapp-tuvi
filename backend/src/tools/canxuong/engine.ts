// Cân xương tính số (phép "xưng cốt" tương truyền của Viên Thiên Cương).
// Mọi trọng lượng lưu bằng đơn vị "chỉ" (1/10 lượng) để tránh sai số số thực.
import { CAN, CHI, giapTyIndex } from '../../engine/constants';
import { resolveBirth } from '../../engine/birth';
import type { BirthInput } from '../../engine/chart';

/** Trọng lượng năm theo thứ tự 60 hoa giáp (0 = Giáp Tý), đơn vị chỉ. */
export const YEAR_WEIGHTS = [
  12, 9, 6, 7, 12, 5, 9, 8, 7, 8,
  15, 9, 16, 8, 8, 19, 12, 6, 8, 7,
  5, 15, 6, 16, 15, 7, 9, 12, 10, 7,
  15, 6, 5, 14, 14, 9, 7, 7, 9, 12,
  8, 7, 13, 5, 14, 5, 9, 17, 5, 7,
  12, 8, 8, 6, 19, 6, 8, 16, 10, 6,
];
/** Tháng âm 1–12 (chỉ số 0 = tháng Giêng). Tháng nhuận tính như tháng thường cùng số. */
export const MONTH_WEIGHTS = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];
/** Ngày âm 1–30 (chỉ số 0 = mùng 1). */
export const DAY_WEIGHTS = [
  5, 10, 8, 15, 16, 15, 8, 16, 8, 16,
  9, 17, 8, 17, 10, 8, 9, 18, 5, 15,
  10, 9, 8, 9, 15, 18, 7, 8, 16, 6,
];
/** Giờ Tý..Hợi. */
export const HOUR_WEIGHTS = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6];

/** Thang hiển thị (đơn vị chỉ). */
export const SCALE_MIN = 21;
export const SCALE_MAX = 72;

export interface CanXuongPart {
  label: string;
  detail: string;
  chi: number; // đơn vị chỉ
}

export interface CanXuongResult {
  parts: CanXuongPart[];
  /** Tổng, đơn vị chỉ (21..72). */
  total: number;
  notes: string[];
}

/** 43 chỉ → "4 lượng 3 chỉ"; 50 → "5 lượng". */
export function formatLuong(chi: number): string {
  const l = Math.floor(chi / 10);
  const c = chi % 10;
  if (l === 0) return `${c} chỉ`;
  return c === 0 ? `${l} lượng` : `${l} lượng ${c} chỉ`;
}

/** Tính trực tiếp từ chỉ số: yearIdx 0..59, tháng 1..12, ngày 1..30, giờ 0..11. */
export function weighRaw(yearIdx: number, month: number, day: number, hourChi: number): number {
  return YEAR_WEIGHTS[yearIdx] + MONTH_WEIGHTS[month - 1] + DAY_WEIGHTS[day - 1] + HOUR_WEIGHTS[hourChi];
}

export function canXuong(input: BirthInput): CanXuongResult {
  const b = resolveBirth(input);
  if (b.hourChi === null) throw new Error('Cần giờ sinh để cân xương.');
  const yearIdx = giapTyIndex(b.yearCan, b.yearChi);
  const { month, day, leap } = b.lunar;
  const notes = [...b.notes];
  if (leap) notes.push(`Sinh tháng ${month} nhuận: theo lệ thường, tính như tháng ${month}.`);
  const parts: CanXuongPart[] = [
    { label: 'Năm', detail: `${CAN[b.yearCan]} ${CHI[b.yearChi]}`, chi: YEAR_WEIGHTS[yearIdx] },
    { label: 'Tháng', detail: `Tháng ${month}${leap ? ' nhuận' : ''} âm lịch`, chi: MONTH_WEIGHTS[month - 1] },
    { label: 'Ngày', detail: `Ngày ${day} âm lịch`, chi: DAY_WEIGHTS[day - 1] },
    { label: 'Giờ', detail: `Giờ ${CHI[b.hourChi]}`, chi: HOUR_WEIGHTS[b.hourChi] },
  ];
  return { parts, total: parts.reduce((s, p) => s + p.chi, 0), notes };
}
