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

describe('API Vận 7 ngày', () => {
  const p = { id: 'a', name: 'A', gender: 'nam' as const, calendar: 'solar' as const, day: 1, month: 1, year: 1999, createdAt: 0 };
  it('chấm 7 ngày theo tuổi trong hồ sơ', () => {
    const req = makeReq('tu=2026-12-04', p, [p]);
    const r = handlers['van-7-ngay'].run(req);
    rt(r);
    expect(r.personal).toBe(true);
    expect(r.days).toHaveLength(7);
    expect(r.days[0].short).toBe('Nay');
    expect(r.days[0].title).toBe('Hôm nay, 4/12');
    expect(r.days[6].iso).toBe('2026-12-10');
    expect(r.days.every((d) => d.score >= 0 && d.score <= 100 && d.rel)).toBe(true);
    expect(r.days[r.best].score).toBe(Math.max(...r.days.map((d) => d.score)));
    expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
    expect(handlers['van-7-ngay'].context!(r, req)).toContain('Ngày đẹp nhất');
  });
  it('chưa có hồ sơ: chấm theo ngày chung, qua được cuối tháng/năm', () => {
    const r = handlers['van-7-ngay'].run(makeReq('tu=2026-12-29', null, []));
    expect(r.personal).toBe(false);
    expect(r.days.map((d) => d.iso)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04']);
    expect(r.days.every((d) => d.rel === null)).toBe(true);
  });
  it('ngày bắt đầu sai', () => {
    expect(() => handlers['van-7-ngay'].run(makeReq('tu=2026-02-30', null, []))).toThrow(ToolInputError);
  });
});
