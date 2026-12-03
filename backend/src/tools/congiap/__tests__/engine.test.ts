import { describe, expect, it } from 'vitest';
import { dayPillar, evaluate, exampleYears, gioHoangDao, monthPillar, yearPillar, pillarName, dayScore } from '../engine';
import { jdFromDate } from '../../../engine/lunar';

describe('Giờ hoàng đạo theo chi ngày (bảng truyền thống)', () => {
  const T: [number[], number[]][] = [
    [[0, 6], [0, 1, 3, 6, 8, 9]], // Tý, Ngọ: Tý Sửu Mão Ngọ Thân Dậu
    [[1, 7], [2, 3, 5, 8, 10, 11]], // Sửu, Mùi: Dần Mão Tỵ Thân Tuất Hợi
    [[2, 8], [0, 1, 4, 5, 7, 10]], // Dần, Thân: Tý Sửu Thìn Tỵ Mùi Tuất
    [[3, 9], [0, 2, 3, 6, 7, 9]], // Mão, Dậu: Tý Dần Mão Ngọ Mùi Dậu
    [[4, 10], [2, 4, 5, 8, 9, 11]], // Thìn, Tuất: Dần Thìn Tỵ Thân Dậu Hợi
    [[5, 11], [1, 4, 6, 7, 10, 11]], // Tỵ, Hợi: Sửu Thìn Ngọ Mùi Tuất Hợi
  ];
  it('khớp bảng', () => {
    for (const [days, hours] of T) for (const d of days) expect(gioHoangDao(d)).toEqual(hours);
  });
});

describe('Trụ kỳ xem', () => {
  it('can chi năm/tháng/ngày', () => {
    expect(pillarName(yearPillar(2026))).toBe('Bính Ngọ');
    expect(pillarName(monthPillar(1, 2026))).toBe('Canh Dần'); // năm Bính: tháng Giêng Canh Dần
    expect(pillarName(monthPillar(1, 2024))).toBe('Bính Dần'); // năm Giáp: tháng Giêng Bính Dần
    expect(pillarName(dayPillar(jdFromDate(1, 1, 2000)))).toBe('Mậu Ngọ');
  });
  it('ví dụ năm', () => expect(exampleYears(0).slice(-3)).toEqual([1996, 2008, 2020]));
});

describe('Đánh giá', () => {
  it('xác định và hợp lệ', () => {
    for (let cg = 0; cg < 12; cg++) {
      const jd = jdFromDate(3, 12, 2026);
      const a = evaluate(cg, 'ngay', [dayPillar(jd)], '2026-12-03');
      const b = evaluate(cg, 'ngay', [dayPillar(jd)], '2026-12-03');
      expect(a).toEqual(b);
      expect(a.score).toBeGreaterThanOrEqual(0);
      expect(a.score).toBeLessThanOrEqual(100);
      expect(a.aspects).toHaveLength(4);
      expect(a.nen.length).toBeGreaterThan(0);
      expect(new Set(a.nen).size).toBe(a.nen.length);
      expect(JSON.stringify(a)).not.toMatch(/undefined|NaN|\{k\}/);
      const w = evaluate(cg, 'tuan', Array.from({ length: 7 }, (_, i) => dayPillar(jd + i)), 'w');
      expect(JSON.stringify(w)).not.toMatch(/undefined|NaN/);
      expect(dayScore(cg, jd)).toBe(a.score);
    }
  });
  it('xung thấp hơn tam hợp', () => {
    // năm Ngọ: tuổi Tý xung, tuổi Dần tam hợp
    const xung = evaluate(0, 'nam', [yearPillar(2026)], '2026');
    const hop = evaluate(2, 'nam', [yearPillar(2026)], '2026');
    expect(hop.score).toBeGreaterThan(xung.score);
    expect(xung.relations.map((r) => r.label).join()).toMatch(/xung/);
  });
});
