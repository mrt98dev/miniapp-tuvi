import { describe, expect, it } from 'vitest';
import { canXuong, formatLuong, weighRaw, YEAR_WEIGHTS, MONTH_WEIGHTS, DAY_WEIGHTS, HOUR_WEIGHTS, SCALE_MIN, SCALE_MAX } from '../engine';
import { CAN_XUONG_TEXT } from '../data';

describe('Cân xương', () => {
  it('bảng trọng lượng đủ phần tử', () => {
    expect(YEAR_WEIGHTS).toHaveLength(60);
    expect(MONTH_WEIGHTS).toHaveLength(12);
    expect(DAY_WEIGHTS).toHaveLength(30);
    expect(HOUR_WEIGHTS).toHaveLength(12);
  });

  it('ví dụ đã biết: 15/5/1990 dương lịch, 10:00 → Canh Ngọ, 21/4 âm, giờ Tỵ = 4 lượng 4 chỉ', () => {
    const r = canXuong({ calendar: 'solar', year: 1990, month: 5, day: 15, hour: 10, minute: 0, gender: 'nam' });
    expect(r.parts.map((p) => p.chi)).toEqual([9, 9, 10, 16]);
    expect(r.total).toBe(44);
    expect(formatLuong(r.total)).toBe('4 lượng 4 chỉ');
  });

  it('nhập âm lịch, tháng nhuận tính như tháng thường', () => {
    // 2020 có tháng 4 nhuận.
    const a = canXuong({ calendar: 'lunar', year: 2020, month: 4, day: 10, leapMonth: true, hourChi: 0, gender: 'nu' });
    const b = canXuong({ calendar: 'lunar', year: 2020, month: 4, day: 10, hourChi: 0, gender: 'nu' });
    expect(a.total).toBe(b.total);
  });

  it('định dạng lượng chỉ', () => {
    expect(formatLuong(43)).toBe('4 lượng 3 chỉ');
    expect(formatLuong(50)).toBe('5 lượng');
    expect(formatLuong(21)).toBe('2 lượng 1 chỉ');
  });

  it('có diễn giải cho đủ 52 mức 2.1 → 7.2', () => {
    for (let t = SCALE_MIN; t <= SCALE_MAX; t++) {
      const e = CAN_XUONG_TEXT[t];
      expect(e, String(t)).toBeTruthy();
      expect(e.title.length).toBeGreaterThan(3);
      expect(e.text.length).toBeGreaterThan(60);
    }
    expect(Object.keys(CAN_XUONG_TEXT)).toHaveLength(52);
  });

  it('mọi tổ hợp nằm trong thang; nhỏ nhất 2.1, lớn nhất 7.1 theo bảng chuẩn', () => {
    let min = Infinity, max = -Infinity;
    for (let y = 0; y < 60; y++)
      for (let m = 1; m <= 12; m++)
        for (let d = 1; d <= 30; d++)
          for (let h = 0; h < 12; h++) {
            const t = weighRaw(y, m, d, h);
            if (t < min) min = t;
            if (t > max) max = t;
          }
    expect(min).toBe(21);
    expect(max).toBe(71);
    expect(max).toBeLessThanOrEqual(SCALE_MAX);
  });
});
