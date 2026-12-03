import { describe, expect, it } from 'vitest';
import {
  borrowYears, buildMonths, buildYear, canRelation, childYears, chiScore, cungPhi, duNien, hanhRelation,
  partnerFit, xongDatRanking, xongDatScore, QUAI,
} from '../engine';

describe('Cung phi (bát trạch)', () => {
  it.each([
    [1990, 'nam', 'Khảm'], [1990, 'nu', 'Cấn'],
    [1984, 'nam', 'Đoài'], [1995, 'nam', 'Khôn'], [1995, 'nu', 'Khảm'],
    [2000, 'nam', 'Ly'], [2000, 'nu', 'Càn'],
  ] as const)('%i %s → %s', (y, g, name) => expect(cungPhi(y, g).name).toBe(name));

  it('nhóm Đông / Tây tứ mệnh', () => {
    expect(cungPhi(1990, 'nam').group).toBe('Đông tứ mệnh');
    expect(cungPhi(1984, 'nam').group).toBe('Tây tứ mệnh');
  });
});

describe('Du niên', () => {
  const quai = QUAI.filter(Boolean);
  it('đối xứng và đủ 8 sao cho mỗi quái', () => {
    for (const a of quai) {
      const names = new Set(quai.map((b) => duNien(a, b).name));
      expect(names.size).toBe(8);
      for (const b of quai) expect(duNien(a, b).name).toBe(duNien(b, a).name);
    }
  });
  it('cùng quái là Phục Vị, Khảm–Tốn là Sinh Khí, Khảm–Khôn là Tuyệt Mệnh', () => {
    expect(duNien('Ly', 'Ly').name).toBe('Phục Vị');
    expect(duNien('Khảm', 'Tốn').name).toBe('Sinh Khí');
    expect(duNien('Khảm', 'Khôn').name).toBe('Tuyệt Mệnh');
  });
});

describe('Quan hệ cơ bản', () => {
  it('ngũ hành', () => {
    expect(hanhRelation('Thủy', 'Mộc')).toBe('sinh');
    expect(hanhRelation('Mộc', 'Thủy')).toBe('duoc-sinh');
    expect(hanhRelation('Kim', 'Mộc')).toBe('khac');
    expect(hanhRelation('Mộc', 'Kim')).toBe('bi-khac');
    expect(hanhRelation('Thổ', 'Thổ')).toBe('binh');
  });
  it('thiên can', () => {
    expect(canRelation(0, 5)).toBe('hop'); // Giáp – Kỷ
    expect(canRelation(0, 6)).toBe('xung'); // Giáp – Canh
    expect(canRelation(4, 0)).toBe('binh'); // Mậu – Giáp
  });
  it('địa chi', () => {
    expect(chiScore(0, 4).labels).toContain('Tam hợp'); // Tý – Thìn
    expect(chiScore(0, 1).labels).toContain('Lục hợp'); // Tý – Sửu
    expect(chiScore(0, 6).tone).toBe('xau'); // Tý – Ngọ
  });
});

describe('Xem tuổi xây nhà', () => {
  it('năm tốt không vướng gì', () => {
    // 1990 Canh Ngọ, năm 2027: tuổi mụ 38 → không Kim Lâu (38%9=2), Hoang Ốc (3+8)%6=5 Ngũ Thọ Tử → xấu
    const r = buildYear(1990, 2027);
    expect(r.age).toBe(38);
    expect(r.kimLau.pham).toBe(false);
    expect(r.hoangOc?.name).toBe('Ngũ Thọ Tử');
    expect(r.level).toBe('xau');
  });
  it('tuổi mượn đều đạt mức tốt', () => {
    const list = borrowYears(1990, 2027);
    expect(list.length).toBeGreaterThan(0);
    for (const y of list) expect(buildYear(y, 2027).level).toBe('tot');
  });
  it('tháng 7 luôn kiêng, tháng Giêng là Dần', () => {
    const m = buildMonths(1990);
    expect(m[6].level).toBe('xau');
    expect(m[0].chi).toBe('Dần');
  });
});

describe('Xem tuổi sinh con', () => {
  it('trả về 16 năm và có năm đẹp được đánh dấu', () => {
    const list = childYears(1990, 1992, 2027);
    expect(list).toHaveLength(16);
    expect(list.filter((c) => c.best).length).toBeLessThanOrEqual(3);
    for (const c of list) expect(c.score).toBeGreaterThanOrEqual(5);
  });
});

describe('Xem tuổi làm ăn', () => {
  it('Tý – Thìn (tam hợp) điểm cao hơn Tý – Ngọ (xung)', () => {
    const good = partnerFit(1984, 'nam', 1988, 'nam');
    const bad = partnerFit(1984, 'nam', 1990, 'nam');
    expect(good.score).toBeGreaterThan(bad.score);
    expect(good.roles.length).toBeGreaterThan(0);
  });
});

describe('Xem tuổi xông đất', () => {
  it('xếp hạng 10 tuổi, điểm giảm dần, không có người Tam Tai đứng đầu', () => {
    const top = xongDatRanking(1990, 2027);
    expect(top).toHaveLength(10);
    for (let i = 1; i < top.length; i++) expect(top[i - 1].score).toBeGreaterThanOrEqual(top[i].score);
    expect(top[0].warnings.some((w) => w.startsWith('Đang Tam Tai'))).toBe(false);
  });
  it('tuổi xung gia chủ bị cảnh báo', () => {
    // 1990 Ngọ, 1984 Tý → xung
    expect(xongDatScore(1984, 1990, 2027).warnings.join(' ')).toMatch(/xung/i);
  });
});
