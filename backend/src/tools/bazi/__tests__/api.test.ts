import { describe, expect, it } from 'vitest';
import { makeReq, ToolInputError } from '../../run';
import { handlers } from '../api';

const roundTrip = (v: unknown) => expect(JSON.parse(JSON.stringify(v))).toEqual(v);
const KEYS = ['bat-tu', 'van-khi', 'dung-than', 'hy-ky-than', 'vuong-suy-ngu-hanh', 'ngu-hanh-ban-menh', 'thien-can-dia-chi'] as const;

describe('API Bát tự', () => {
  for (const qs of ['d=1990-5-12&g=nam&t=8:30', 'd=1990-5-15&g=nu']) {
    for (const key of KEYS) {
      it(`${key} (${qs})`, () => {
        const req = makeReq(qs, null, []);
        const r = handlers[key].run(req);
        roundTrip(r);
        expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
        const ctx = (handlers[key].context as (r: unknown, q: typeof req) => string)(r, req);
        expect(ctx.length).toBeGreaterThan(50);
        expect(ctx.length).toBeLessThan(6000);
      });
    }
  }

  it('bat-tu: lá số và năm xem', () => {
    const r = handlers['bat-tu'].run(makeReq('d=1990-5-12&g=nam&t=8:30&xem=2026', null, []));
    expect(r.table.pillars).toHaveLength(4);
    expect(r.table.pillars[0].canName).toBe('Canh');
    expect(r.van.year).toBe(2026);
    expect(r.van.luuNien.name).toBe('Bính Ngọ');
    expect(r.gods.roles).toHaveLength(5);
  });

  it('bat-tu.van: năm khác', () => {
    const r = handlers['bat-tu.van'].run(makeReq('d=1990-5-12&g=nam&t=8:30&y=2030', null, []));
    expect(r.year).toBe(2030);
    expect(r.luuNien.name).toBe('Canh Tuất');
    roundTrip(r);
    expect(() => handlers['bat-tu.van'].run(makeReq('d=1990-5-12&g=nam&y=abc', null, []))).toThrow(ToolInputError);
  });

  it('van-khi: 7 ngày', () => {
    const r = handlers['van-khi'].run(makeReq('d=1990-5-12&g=nam&t=8:30', null, []));
    expect(r.week).toHaveLength(7);
    expect(r.overall).toBeGreaterThanOrEqual(0);
    expect(r.overall).toBeLessThanOrEqual(100);
  });

  it('thiếu ngày sinh → lỗi', () => {
    expect(() => handlers['bat-tu'].run(makeReq('', null, []))).toThrow(ToolInputError);
  });
});
