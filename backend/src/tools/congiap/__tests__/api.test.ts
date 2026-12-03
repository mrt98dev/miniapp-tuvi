import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { handlers } from '../api';

const rt = (x: unknown) => expect(JSON.parse(JSON.stringify(x))).toEqual(x);

describe('API Tử vi con giáp', () => {
  for (const key of ['tu-vi-hang-ngay', 'tu-vi-tuan', 'tu-vi-thang', 'tu-vi-nam'] as const) {
    it(key, () => {
      const req = makeReq('cg=6&d=2026-12-03&y=2026', null, []);
      const r = handlers[key].run(req);
      rt(r);
      expect(r.zodiac).toHaveLength(12);
      expect(r.result?.title).toBe('Tuổi Ngọ (Ngựa)');
      expect(r.result?.aspects).toHaveLength(4);
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
      if (key === 'tu-vi-hang-ngay') expect(r.result?.hours).toHaveLength(6);
      if (key === 'tu-vi-tuan') expect(r.result?.week).toHaveLength(7);
      if (key === 'tu-vi-nam') expect(r.result?.year?.rows.length).toBeGreaterThan(0);
      const c = handlers[key].context!(r, req);
      expect(c).toContain('Tuổi Ngọ');
      expect(c.length).toBeLessThan(6000);
    });
  }

  it('năm sinh ns → con giáp và gợi ý Tết', () => {
    const r = handlers['tu-vi-nam'].run(makeReq('ns=1990', null, []));
    expect(r.cg).toBe(6);
    expect(r.birth?.canChi).toBe('Canh Ngọ');
    expect(r.birth?.tet).toBe('27/01/1990');
    expect(r.birth?.prev.cg).toBe(5);
  });

  it('chưa chọn con giáp', () => {
    const r = handlers['tu-vi-thang'].run(makeReq('', null, []));
    expect(r.result).toBeNull();
    expect(r.nav.kind).toBe('month');
  });
});
