import { describe, expect, it } from 'vitest';
import { batHan, chiRelation, goodBuildYears, hoangOc, kimLau, saoChieuMenh, tamTai, thaiTue, tuoiMu, yearReport, yearsWithoutKimLau } from '../engine';
import { chiOfYear } from '../../../engine/birth';

const sh = (y: number, g: 'nam' | 'nu', view = 2026) => {
  const a = tuoiMu(y, view);
  return [saoChieuMenh(a, g).name, batHan(a, g)?.name];
};

describe('Sao chiếu mệnh & bát hạn — ví dụ năm 2026 từ các bảng tra phổ biến', () => {
  // dienmayxanh.com (bảng sao hạn 2026)
  it('Nam 1966 Bính Ngọ: Kế Đô, Địa Võng', () => expect(sh(1966, 'nam')).toEqual(['Kế Đô', 'Địa Võng']));
  it('Nữ 1966: Thái Dương, Địa Võng', () => expect(sh(1966, 'nu')).toEqual(['Thái Dương', 'Địa Võng']));
  it('Nam 1996 Bính Tý: Thái Bạch, Thiên Tinh', () => expect(sh(1996, 'nam')).toEqual(['Thái Bạch', 'Thiên Tinh']));
  it('Nữ 1996: Thái Âm, Tam Kheo', () => expect(sh(1996, 'nu')).toEqual(['Thái Âm', 'Tam Kheo']));
  it('Nam 1990 Canh Ngọ: La Hầu, Tam Kheo', () => expect(sh(1990, 'nam')).toEqual(['La Hầu', 'Tam Kheo']));
  it('Nữ 1976 Bính Thìn: La Hầu, Diêm Vương', () => expect(sh(1976, 'nu')).toEqual(['La Hầu', 'Diêm Vương']));
  // hoatieu.vn (bảng tính sao hạn 2026)
  it('Nam 1984 Giáp Tý: Kế Đô, Địa Võng', () => expect(sh(1984, 'nam')).toEqual(['Kế Đô', 'Địa Võng']));
  it('Nữ 1980 Canh Thân: Vân Hán, Ngũ Mộ', () => expect(sh(1980, 'nu')).toEqual(['Vân Hán', 'Ngũ Mộ']));
  it('Nữ 1983 Quý Hợi: Thái Bạch, Thiên La', () => expect(sh(1983, 'nu')).toEqual(['Thái Bạch', 'Thiên La']));

  it('khớp bảng tuổi bát hạn (gồm các tuổi đặc biệt 19/20, 29/30, 89/90)', () => {
    const NAM: Record<string, number[]> = {
      'Huỳnh Tuyền': [18, 27, 36, 45, 54, 63, 72, 81, 89, 90, 98],
      'Tam Kheo': [11, 19, 20, 28, 37, 46, 55, 64, 73, 82, 91],
      'Ngũ Mộ': [12, 21, 29, 30, 38, 47, 56, 65, 74, 83, 92],
      'Thiên Tinh': [13, 22, 31, 39, 40, 48, 57, 66, 75, 84, 93],
      'Toán Tận': [14, 23, 32, 41, 49, 50, 58, 67, 76, 85, 94],
      'Thiên La': [15, 24, 33, 42, 51, 59, 60, 68, 77, 86, 95],
      'Địa Võng': [16, 25, 34, 43, 52, 61, 69, 70, 78, 87, 96],
      'Diêm Vương': [17, 26, 35, 44, 53, 62, 71, 79, 80, 88, 97],
    };
    const NU: Record<string, number[]> = {
      'Huỳnh Tuyền': NAM['Toán Tận'], 'Tam Kheo': NAM['Thiên Tinh'], 'Ngũ Mộ': NAM['Ngũ Mộ'], 'Thiên Tinh': NAM['Tam Kheo'],
      'Toán Tận': NAM['Huỳnh Tuyền'], 'Diêm Vương': NAM['Thiên La'], 'Thiên La': NAM['Diêm Vương'], 'Địa Võng': NAM['Địa Võng'],
    };
    for (const [name, ages] of Object.entries(NAM)) for (const a of ages) expect(batHan(a, 'nam')?.name, `nam ${a}`).toBe(name);
    for (const [name, ages] of Object.entries(NU)) for (const a of ages) expect(batHan(a, 'nu')?.name, `nữ ${a}`).toBe(name);
  });

  it('La Hầu: nam tuổi mụ chia 9 dư 1, nữ dư 6', () => {
    for (let a = 1; a < 100; a++) {
      expect(saoChieuMenh(a, 'nam').name === 'La Hầu').toBe(a % 9 === 1);
      expect(saoChieuMenh(a, 'nu').name === 'La Hầu').toBe(a % 9 === 6);
    }
  });
});

describe('Tam Tai', () => {
  it('2026 (Ngọ) là năm giữa Tam Tai của Hợi Mão Mùi', () => {
    for (const y of [1963, 1967, 1971]) {
      const t = tamTai(chiOfYear(y), 2026);
      expect(t.pos).toBe(1);
      expect(t.currentStart).toBe(2025);
    }
  });
  it('Thân Tý Thìn gặp Tam Tai các năm Dần Mão Thìn; kỳ kế tiếp', () => {
    const t = tamTai(chiOfYear(1984), 2026);
    expect(t.pos).toBeNull();
    expect(t.nextStart).toBe(2034); // Giáp Dần
    expect(tamTai(chiOfYear(1984), 2036).pos).toBe(2);
  });
});

describe('Thái Tuế', () => {
  it('2026 Ngọ', () => {
    expect(thaiTue(6, 6).kinds).toEqual(['trực', 'hình']); // Ngọ tự hình
    expect(thaiTue(0, 6).kinds).toEqual(['xung']);
    expect(thaiTue(1, 6).kinds).toEqual(['hại']);
    expect(thaiTue(3, 6).kinds).toEqual(['phá']);
    expect(thaiTue(2, 6).kinds).toEqual([]);
  });
  it('quan hệ chi', () => {
    expect(chiRelation(2, 5)).toMatchObject({ hinh: true, hai: true });
    expect(chiRelation(0, 3)).toMatchObject({ hinh: true });
    expect(chiRelation(0, 4)).toMatchObject({ tamHop: true });
    expect(chiRelation(0, 1)).toMatchObject({ lucHop: true });
  });
});

describe('Kim Lâu & Hoang Ốc', () => {
  it('Kim Lâu', () => {
    expect(kimLau(37).kind).toBe('Kim Lâu Thân');
    expect(kimLau(39).kind).toBe('Kim Lâu Thê'); // 1988 xem 2026 (vtcnews)
    expect(kimLau(60).kind).toBe('Kim Lâu Tử');
    expect(kimLau(71).kind).toBe('Kim Lâu Lục Súc');
    expect(kimLau(70).pham).toBe(false);
    expect(kimLau(36).pham).toBe(false);
  });
  it('Hoang Ốc: 10 Nhất Cát, 20 Nhì Nghi, 21 Tam Địa Sát, 70 Nhất Cát (chogia.vn: 1964→2033, 1962→2031)', () => {
    expect(hoangOc(10)?.name).toBe('Nhất Cát');
    expect(hoangOc(20)?.name).toBe('Nhì Nghi');
    expect(hoangOc(21)?.name).toBe('Tam Địa Sát');
    expect(hoangOc(25)?.name).toBe('Nhất Cát');
    expect(hoangOc(37)?.name).toBe('Tứ Tấn Tài');
    expect(hoangOc(tuoiMu(1964, 2033))?.name).toBe('Nhất Cát');
    expect(hoangOc(tuoiMu(1962, 2031))?.name).toBe('Nhất Cát');
    expect(hoangOc(9)).toBeNull();
  });
  it('danh sách năm tốt', () => {
    const k = yearsWithoutKimLau(1990, 2026, 5);
    expect(k.every((y) => !kimLau(tuoiMu(1990, y)).pham)).toBe(true);
    expect(goodBuildYears(1990, 2026, 3).length).toBe(3);
  });
});

describe('Tổng hợp', () => {
  it('không lỗi cho nhiều năm sinh', () => {
    for (let y = 1930; y <= 2025; y++)
      for (const g of ['nam', 'nu'] as const) {
        const r = yearReport(y, g, 2026);
        expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
        expect(r.score).toBeGreaterThanOrEqual(0);
      }
  });
});
