import { describe, expect, it } from 'vitest';
import {
  arrowsOf, birthDigits, challenges, countDigits, expressionNumber, firstPeakEnd, normalizeName, personalDay,
  personalMonth, personalYear, personalityNumber, pinnacles, profile, single, soulNumber,
} from '../engine';
import { ARROW_INFO, CHALLENGE_INFO, CYCLE_INFO, DIGIT_INFO, PINNACLE_INFO, SOUL_INFO, PERSONA_INFO } from '../data';

describe('Thần số học — ngày sinh', () => {
  it('đếm chữ số và mũi tên', () => {
    const c = countDigits(birthDigits(15, 5, 1990));
    expect(c).toEqual({ 1: 2, 2: 0, 3: 0, 4: 0, 5: 2, 6: 0, 7: 0, 8: 0, 9: 2 });
    const a = arrowsOf(c);
    expect(a.full.map((x) => x.id)).toEqual(['159']);
    expect(a.empty).toEqual([]);
    expect(arrowsOf(countDigits(birthDigits(28, 6, 2004))).empty.map((x) => x.id)).toEqual(['159', '357']);
  });
  it('chu kỳ cá nhân', () => {
    // 15/5, năm 2026: 6 + 5 + 1 = 12 → 3
    expect(personalYear(15, 5, 2026)).toBe(3);
    expect(personalMonth(3, 12)).toBe(6);
    expect(personalDay(6, 3)).toBe(9);
    expect(single(0)).toBe(0);
  });
  it('đỉnh cao và thử thách', () => {
    // 15/5/1990: d=6 m=5 y=1, số chủ đạo 3 → đỉnh 1 kết thúc 33 tuổi
    expect(firstPeakEnd(3)).toBe(33);
    expect(firstPeakEnd(11)).toBe(34);
    const p = pinnacles(15, 5, 1990);
    expect(p.map((x) => x.value)).toEqual([11, 7, 9, 6]);
    expect(p.map((x) => [x.from, x.to])).toEqual([[0, 33], [34, 42], [43, 51], [52, null]]);
    expect(challenges(15, 5, 1990).map((x) => x.value)).toEqual([1, 5, 4, 4]);
  });
});

describe('Thần số học — tên', () => {
  it('bỏ dấu tiếng Việt', () => {
    expect(normalizeName('Nguyễn Thị Đào')).toBe('NGUYEN THI DAO');
  });
  it('chỉ số tên', () => {
    // NGUYEN: 5+7+3+7+5+5=32→5 ; AN: 1+5=6 → 11
    expect(expressionNumber('Nguyễn An')).toBe(11);
    // nguyên âm UYE=3+7+5=15→6 ; A=1 → 7
    expect(soulNumber('Nguyễn An')).toBe(7);
    // phụ âm NGN=5+7+5=17→8 ; N=5 → 13→4
    expect(personalityNumber('Nguyễn An')).toBe(4);
  });
  it('hồ sơ tổng hợp', () => {
    const p = profile(15, 5, 1990, 'Nguyễn An');
    expect(p.lifePath).toBe(3);
    expect(p.attitude).toBe(2);
    expect(p.name?.maturity).toBe(5);
    expect(p.name?.missing).toEqual([2, 4, 6, 8, 9]);
    expect(profile(1, 1, 2000, '!!!').name).toBeUndefined();
  });
});

describe('Dữ liệu luận giải đủ khóa', () => {
  it('đủ nội dung', () => {
    for (let d = 1; d <= 9; d++) {
      expect(DIGIT_INFO[d]).toBeTruthy();
      expect(CYCLE_INFO[d]).toBeTruthy();
    }
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]) {
      expect(PINNACLE_INFO[n]).toBeTruthy();
      expect(SOUL_INFO[n]).toBeTruthy();
      expect(PERSONA_INFO[n]).toBeTruthy();
    }
    for (let c = 0; c <= 8; c++) expect(CHALLENGE_INFO[c]).toBeTruthy();
    for (const id of ['123', '456', '789', '147', '258', '369', '159', '357']) expect(ARROW_INFO[id]?.full && ARROW_INFO[id]?.empty).toBeTruthy();
  });
});
