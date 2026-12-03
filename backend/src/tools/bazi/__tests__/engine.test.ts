import { describe, expect, it } from 'vitest';
import {
  computeBazi, evaluatePeriod, jdToLocal, khongVongOf, luuNien, pillarsAt, tenGod, termInYear, truongSinh,
  CAN, CHI, HANH_LIST,
} from '../engine';
import type { BirthInput } from '../../../engine/chart';

const cc = (p: [number, number] | null) => (p ? `${CAN[p[0]]} ${CHI[p[1]]}` : null);
const solar = (y: number, m: number, d: number, extra: Partial<BirthInput> = {}): BirthInput => ({
  calendar: 'solar', year: y, month: m, day: d, gender: 'nam', ...extra,
});

describe('Tiết khí', () => {
  it('Lập Xuân 2024 ≈ 15:27 ngày 4/2/2024 (giờ VN)', () => {
    const l = jdToLocal(termInYear(315, 2024));
    expect([l.day, l.month, l.year]).toEqual([4, 2, 2024]);
    const mins = l.hour * 60 + l.minute;
    expect(Math.abs(mins - (15 * 60 + 27))).toBeLessThan(20);
  });
  it('Đông Chí 2024 vào 21/12/2024', () => {
    const l = jdToLocal(termInYear(270, 2024));
    expect([l.day, l.month, l.year]).toEqual([21, 12, 2024]);
  });
  it('Lập Xuân 2025 vào 3/2/2025', () => {
    const l = jdToLocal(termInYear(315, 2025));
    expect([l.day, l.month, l.year]).toEqual([3, 2, 2025]);
  });
});

describe('Tứ trụ', () => {
  it('Tết Giáp Thìn 10/2/2024 là ngày Giáp Thìn', () => {
    expect(cc(pillarsAt(10, 2, 2024, 12).day)).toBe('Giáp Thìn');
  });
  it('Trước / sau Lập Xuân 2024', () => {
    const a = pillarsAt(1, 2, 2024, 12);
    expect(cc(a.year)).toBe('Quý Mão');
    expect(cc(a.month)).toBe('Ất Sửu');
    const b = pillarsAt(5, 2, 2024, 12);
    expect(cc(b.year)).toBe('Giáp Thìn');
    expect(cc(b.month)).toBe('Bính Dần');
  });
  it('Ngày Lập Xuân 2024: 15:00 còn năm Quý Mão, 16:00 đã sang Giáp Thìn', () => {
    expect(cc(pillarsAt(4, 2, 2024, 15, 0).year)).toBe('Quý Mão');
    expect(cc(pillarsAt(4, 2, 2024, 16, 0).year)).toBe('Giáp Thìn');
    expect(cc(pillarsAt(4, 2, 2024, 16, 0).month)).toBe('Bính Dần');
  });
  it('15/5/1990 14:30 → Canh Ngọ, Tân Tỵ, Canh Thìn, Quý Mùi', () => {
    const c = computeBazi(solar(1990, 5, 15, { hour: 14, minute: 30 }));
    expect(c.pillars.map((p) => `${p.canName} ${p.chiName}`)).toEqual(['Canh Ngọ', 'Tân Tỵ', 'Canh Thìn', 'Quý Mùi']);
  });
  it('Lá số đã biết: 26/12/1893 → Quý Tỵ, Giáp Tý, Đinh Dậu (giờ Thìn → Giáp Thìn)', () => {
    const c = computeBazi(solar(1893, 12, 26, { hourChi: 4 }));
    expect(c.pillars.map((p) => `${p.canName} ${p.chiName}`)).toEqual(['Quý Tỵ', 'Giáp Tý', 'Đinh Dậu', 'Giáp Thìn']);
    // Nam, năm âm (Quý) → đại vận nghịch, vận đầu Quý Hợi
    expect(c.daiVan.forward).toBe(false);
    expect(c.daiVan.pillars[0].name).toBe('Quý Hợi');
  });
  it('Lá số đã biết: 27/11/1940 → Canh Thìn, Đinh Hợi, Giáp Tuất', () => {
    const c = computeBazi(solar(1940, 11, 27, { hour: 7, minute: 12 }));
    expect(c.pillars.slice(0, 3).map((p) => `${p.canName} ${p.chiName}`)).toEqual(['Canh Thìn', 'Đinh Hợi', 'Giáp Tuất']);
    expect(c.daiVan.forward).toBe(true);
    expect(c.daiVan.pillars[0].name).toBe('Mậu Tý');
  });
  it('Giờ Tý muộn: mặc định sang ngày hôm sau, same_day giữ ngày', () => {
    const next = computeBazi(solar(2024, 2, 9, { hour: 23, minute: 30 }));
    expect(`${next.pillars[2].canName} ${next.pillars[2].chiName}`).toBe('Giáp Thìn');
    expect(`${next.pillars[3].canName} ${next.pillars[3].chiName}`).toBe('Giáp Tý');
    const same = computeBazi(solar(2024, 2, 9, { hour: 23, minute: 30, lateZiRule: 'same_day' }));
    expect(`${same.pillars[2].canName} ${same.pillars[2].chiName}`).toBe('Quý Mão');
    expect(`${same.pillars[3].canName} ${same.pillars[3].chiName}`).toBe('Giáp Tý');
  });
  it('Không rõ giờ → 3 trụ', () => {
    const c = computeBazi(solar(1990, 5, 15));
    expect(c.pillars).toHaveLength(3);
    expect(c.hasHour).toBe(false);
  });
  it('Nhập âm lịch cho cùng kết quả', () => {
    const c = computeBazi({ calendar: 'lunar', year: 2024, month: 1, day: 1, gender: 'nu', hour: 10 });
    expect(`${c.pillars[2].canName} ${c.pillars[2].chiName}`).toBe('Giáp Thìn');
  });
});

describe('Đại vận', () => {
  it('15/5/1990 nam: thuận, khởi vận ≈ 7 tuổi (Mang Chủng 6/6/1990)', () => {
    const c = computeBazi(solar(1990, 5, 15, { hour: 14, minute: 30 }));
    expect(c.daiVan.forward).toBe(true);
    expect(c.daiVan.termName).toBe('Mang Chủng');
    expect(c.daiVan.startYears).toBe(7);
    expect(c.daiVan.pillars[0].name).toBe('Nhâm Ngọ');
    expect(c.daiVan.pillars).toHaveLength(10);
  });
  it('Nữ năm dương → nghịch', () => {
    const c = computeBazi(solar(1990, 5, 15, { hour: 14, minute: 30, gender: 'nu' }));
    expect(c.daiVan.forward).toBe(false);
    expect(c.daiVan.termName).toBe('Lập Hạ');
    expect(c.daiVan.pillars[0].name).toBe('Canh Thìn');
  });
});

describe('Thành phần', () => {
  it('Thập thần', () => {
    expect(tenGod(0, 0)).toBe('Tỷ Kiên');
    expect(tenGod(0, 1)).toBe('Kiếp Tài');
    expect(tenGod(0, 2)).toBe('Thực Thần');
    expect(tenGod(0, 3)).toBe('Thương Quan');
    expect(tenGod(0, 4)).toBe('Thiên Tài');
    expect(tenGod(0, 5)).toBe('Chính Tài');
    expect(tenGod(0, 6)).toBe('Thất Sát');
    expect(tenGod(0, 7)).toBe('Chính Quan');
    expect(tenGod(0, 8)).toBe('Thiên Ấn');
    expect(tenGod(0, 9)).toBe('Chính Ấn');
  });
  it('Trường sinh: Giáp sinh Hợi, vượng Mão; Ất sinh Ngọ, vượng Dần', () => {
    expect(truongSinh(0, 11)).toBe('Trường Sinh');
    expect(truongSinh(0, 3)).toBe('Đế Vượng');
    expect(truongSinh(1, 6)).toBe('Trường Sinh');
    expect(truongSinh(1, 2)).toBe('Đế Vượng');
    expect(truongSinh(6, 9)).toBe('Đế Vượng');
  });
  it('Không vong: Giáp Tý tuần không Tuất Hợi; Giáp Thìn tuần không Dần Mão', () => {
    expect(khongVongOf(0, 0)).toEqual([10, 11]);
    expect(khongVongOf(0, 4)).toEqual([2, 3]);
    expect(khongVongOf(6, 4)).toEqual([8, 9]); // Canh Thìn thuộc tuần Giáp Tuất
  });
  it('Quan hệ: Ngọ–Tỵ không xung; 1990 có Thìn & Ngọ, ... chart sinh quan hệ hợp lệ', () => {
    const c = computeBazi(solar(1990, 5, 15, { hour: 14, minute: 30 }));
    // Ngọ – Mùi lục hợp (năm – giờ)
    expect(c.relations.some((r) => r.kind === 'Lục hợp' && r.members.includes('year') && r.members.includes('hour'))).toBe(true);
    // Canh – Canh không xung; Tân – Canh? không
    expect(c.relations.every((r) => r.members.length >= 2)).toBe(true);
  });
});

describe('Ngẫu nhiên', () => {
  it('2000 lá số không lỗi, dụng/hỷ/kỵ/cừu/nhàn khác nhau', () => {
    let seed = 7;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    const levels: Record<string, number> = {};
    for (let k = 0; k < 2000; k++) {
      const hourKnown = rnd(4) > 0;
      const c = computeBazi(solar(1920 + rnd(110), 1 + rnd(12), 1 + rnd(28), {
        hour: hourKnown ? rnd(24) : undefined, minute: rnd(60), gender: rnd(2) ? 'nam' : 'nu',
      }));
      const g = c.gods;
      expect(new Set([g.dung, g.hy, g.ky, g.cuu, g.nhan]).size).toBe(5);
      expect(JSON.stringify(c)).not.toMatch(/undefined|NaN/);
      expect(HANH_LIST.reduce((s, h) => s + c.tallyPct[h], 0)).toBeGreaterThan(97);
      levels[c.strength.level] = (levels[c.strength.level] ?? 0) + 1;
      const ln = luuNien(c, 2026);
      expect(ln.score).toBeGreaterThanOrEqual(5);
      expect(evaluatePeriod(c, 0, 0).score).toBeLessThanOrEqual(95);
      expect(c.daiVan.startYears).toBeLessThanOrEqual(11);
    }
    // phân bố không lệch hẳn về một mức
    for (const l of ['Vượng', 'Hơi vượng', 'Trung hòa', 'Hơi nhược', 'Nhược']) expect(levels[l] ?? 0).toBeGreaterThan(100);
  });
});
