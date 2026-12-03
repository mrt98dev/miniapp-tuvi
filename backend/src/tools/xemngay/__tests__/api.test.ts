import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';

const rt = (x: unknown) => expect(JSON.parse(JSON.stringify(x))).toEqual(x);

describe('API Xem ngày', () => {
  for (const key of ['xem-ngay', 'xem-ngay-cuoi-hoi', 'xem-ngay-khai-truong', 'xem-ngay-xuat-hanh', 'xem-ngay-nhap-trach'] as const) {
    it(key, () => {
      const req = makeReq('m=2026-12&t=6&ng=15', null, []);
      const r = handlers[key].run(req);
      rt(r);
      expect(r.month.title).toBe('Tháng 12/2026');
      expect(r.cells).toHaveLength(31);
      expect(r.tuoiChi).toBe(6);
      expect(r.selected?.detail.hours).toHaveLength(6);
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
      const c = handlers[key].context!(r, req);
      expect(c).toContain('Ngày người dùng đang xem');
      expect(c.length).toBeLessThan(6000);
    });
  }

  it('tuổi lấy từ hồ sơ khi không có t', () => {
    const p = { id: 'a', name: 'A', gender: 'nam' as const, calendar: 'solar' as const, day: 12, month: 5, year: 1990, createdAt: 0 };
    const r = handlers['xem-ngay'].run(makeReq('m=2026-12', p, [p]));
    expect(r.tuoiChi).toBe(6);
    expect(r.selected).toBeNull();
  });

  it('tháng sai', () => {
    expect(() => handlers['xem-ngay'].run(makeReq('m=2026-13', null, []))).toThrow(ToolInputError);
  });

  it('Lịch vận trình + chi tiết ngày', () => {
    const req = makeReq('c=duong&d=1990-8-15&g=nam&th=2026-12&ng=3', null, []);
    const r = handlers['lich-van-trinh'].run(req);
    rt(r);
    expect(r.title).toBe('Lịch vận trình tháng 12/2026');
    expect(r.cells.every((c) => c.num !== null)).toBe(true);
    expect(handlers['lich-van-trinh'].context!(r, req)).toContain('Tuổi Canh Ngọ');
    const d = handlers['lich-van-trinh.ngay'].run(req);
    rt(d);
    expect(d.pills[1].label).toContain('Ngày cá nhân');
    expect(JSON.stringify([r, d])).not.toMatch(/undefined|NaN/);
    expect(handlers['lich-van-trinh.ngay'].context!(d, req).length).toBeGreaterThan(0);
  });
});
