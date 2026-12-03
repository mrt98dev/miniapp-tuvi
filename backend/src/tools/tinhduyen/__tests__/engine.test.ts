import { describe, expect, it } from 'vitest';
import {
  cancelLetters, chiPair, cungPhi, duNien, flames, hopHon, lovesPercent, marriageYears, nameLove,
  numberCompat, seDuyen, signOf, zodiacMatch,
} from '../engine';
import { decodeOne, encodePair } from '../pair';
import type { BirthInput } from '../../../engine/chart';

const P = (year: number, month: number, day: number, gender: 'nam' | 'nu', extra: Partial<BirthInput> = {}): BirthInput => ({
  calendar: 'solar', year, month, day, gender, ...extra,
});

describe('Cung phi bát trạch', () => {
  it('Nam 1990 → Khảm, nữ 1990 → Cấn', () => {
    expect(cungPhi(1990, 'nam').name).toBe('Khảm');
    expect(cungPhi(1990, 'nu').name).toBe('Cấn');
  });
  it('Nam 1985 → Càn, nữ 1985 → Ly', () => {
    expect(cungPhi(1985, 'nam').name).toBe('Càn');
    expect(cungPhi(1985, 'nu').name).toBe('Ly');
  });
  it('Nam 2000 → Ly, nữ 2000 → Càn', () => {
    expect(cungPhi(2000, 'nam').name).toBe('Ly');
    expect(cungPhi(2000, 'nu').name).toBe('Càn');
  });
  it('số 5: nam → Khôn, nữ → Cấn', () => {
    expect(cungPhi(1986, 'nam').name).toBe('Khôn');
    expect(cungPhi(1990, 'nu').so).toBe(8);
  });
  it('bảng du niên đầy đủ và đối xứng', () => {
    const ks = [1, 2, 3, 4, 6, 7, 8, 9];
    for (const a of ks) {
      const got = new Set(ks.map((b) => duNien(a, b)));
      expect(got.size).toBe(8);
      for (const b of ks) expect(duNien(a, b)).toBe(duNien(b, a));
    }
    expect(duNien(1, 4)).toBe('Sinh Khí');
    expect(duNien(1, 2)).toBe('Tuyệt Mệnh');
  });
});

describe('Quan hệ con giáp', () => {
  it('Tý–Thìn tam hợp, Tý–Sửu lục hợp, Tý–Ngọ lục xung, Tý–Mão tứ hành xung, Tý–Mùi lục hại', () => {
    expect(chiPair(0, 4)).toBe('tam-hop');
    expect(chiPair(0, 1)).toBe('luc-hop');
    expect(chiPair(0, 6)).toBe('luc-xung');
    expect(chiPair(0, 3)).toBe('tu-hanh-xung');
    expect(chiPair(0, 7)).toBe('luc-hai');
    expect(chiPair(5, 5)).toBe('trung');
  });
});

describe('Se duyên', () => {
  it('cho điểm 0–100 với 5 tiêu chí', () => {
    const r = seDuyen(P(1990, 8, 15, 'nam'), P(1992, 3, 2, 'nu'));
    expect(r.criteria).toHaveLength(5);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });
  it('cặp tam hợp + tương sinh điểm cao hơn cặp lục xung', () => {
    // Canh Ngọ 1990 vs Giáp Tuất 1994 (Ngọ–Tuất tam hợp) / Canh Ngọ vs Mậu Tý 2008 (xung)
    const good = seDuyen(P(1990, 8, 15, 'nam'), P(1994, 6, 1, 'nu'));
    const bad = seDuyen(P(1990, 8, 15, 'nam'), P(1996, 6, 1, 'nu'));
    expect(good.criteria[0].label).toBe('Tam hợp');
    expect(bad.criteria[0].label).toBe('Lục xung');
    expect(good.criteria[0].score).toBeGreaterThan(bad.criteria[0].score);
  });
});

describe('Xem tuổi kết hôn', () => {
  it('nữ phạm Kim Lâu bị đánh dấu nên tránh', () => {
    const ys = marriageYears(P(1997, 5, 5, 'nu'), 2026, 10);
    expect(ys).toHaveLength(10);
    for (const y of ys) if (y.report.kimLau.pham) expect(y.level).toBe('bad');
  });
  it('có người ấy thì kèm hạn của người ấy', () => {
    const ys = marriageYears(P(1995, 5, 5, 'nam'), 2026, 5, P(1997, 5, 5, 'nu'));
    expect(ys.every((y) => y.partner)).toBe(true);
  });
});

describe('Bát tự hợp hôn', () => {
  it('trả về 4 tiêu chí và điểm hợp lệ, kể cả không rõ giờ', () => {
    const r = hopHon(P(1990, 8, 15, 'nam', { hourChi: 4 }), P(1993, 1, 20, 'nu'));
    expect(r.criteria).toHaveLength(4);
    expect(r.score).toBeGreaterThanOrEqual(5);
    expect(r.score).toBeLessThanOrEqual(98);
  });
});

describe('Bói tình yêu theo tên', () => {
  it('gạch chữ trùng', () => {
    const c = cancelLetters('An', 'Anh');
    expect(c.restA).toBe('');
    expect(c.restB).toBe('H');
    expect(c.count).toBe(1);
  });
  it('FLAMES loại vòng', () => {
    expect(flames(1)).toBe('Anh em');
    expect(['Bạn bè', 'Người yêu', 'Thương mến', 'Vợ chồng', 'Oan gia', 'Anh em']).toContain(flames(7));
  });
  it('LOVES ra phần trăm', () => {
    const r = lovesPercent('Love', 'Song');
    expect(r.counts).toEqual([1, 2, 1, 1, 1]);
    expect(r.percent).toBeGreaterThanOrEqual(12);
    expect(r.percent).toBeLessThanOrEqual(99);
  });
  it('tên có dấu tiếng Việt', () => {
    const r = nameLove('Nguyễn Văn Tuấn', 'Trần Thị Hoa');
    expect(r.score).toBeGreaterThan(0);
    expect(() => nameLove('', 'Hoa')).toThrow();
  });
  it('số chủ đạo cùng nhóm hợp hơn cặp căng', () => {
    expect(numberCompat(3, 6).score).toBeGreaterThan(numberCompat(4, 5).score);
  });
});

describe('Cung hoàng đạo', () => {
  it('xác định cung theo ngày', () => {
    expect(signOf(15, 8).name).toBe('Sư Tử');
    expect(signOf(1, 1).name).toBe('Ma Kết');
    expect(signOf(25, 12).name).toBe('Ma Kết');
    expect(signOf(20, 3).name).toBe('Song Ngư');
    expect(signOf(21, 3).name).toBe('Bạch Dương');
  });
  it('mọi ngày trong năm đều có cung', () => {
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) {
      if (new Date(2024, m - 1, d).getMonth() !== m - 1) continue;
      expect(() => signOf(d, m)).not.toThrow();
    }
  });
  it('cùng nguyên tố tam hợp hơn Lửa–Nước vuông góc', () => {
    const fire = zodiacMatch(0, 4); // Bạch Dương – Sư Tử
    const clash = zodiacMatch(0, 3); // Bạch Dương – Cự Giải
    expect(fire.love).toBeGreaterThan(clash.love);
    expect(fire.aspect).toBe('Tam hợp');
  });
});

describe('Mã hóa hai người vào URL', () => {
  it('encodePair / decodeOne giữ nguyên dữ liệu', () => {
    const a = P(1990, 8, 15, 'nam', { name: 'Tuấn', hourChi: 3 });
    const b: BirthInput = { calendar: 'lunar', year: 1993, month: 3, day: 9, gender: 'nu', leapMonth: true };
    const q = encodePair(a, b);
    expect(decodeOne(q, 'a')).toEqual(a);
    expect(decodeOne(q, 'b')).toEqual(b);
    expect(decodeOne(encodePair(a), 'b')).toBeNull();
  });
});
