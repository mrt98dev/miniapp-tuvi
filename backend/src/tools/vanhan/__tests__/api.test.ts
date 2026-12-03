import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';

const rt = (x: unknown) => expect(JSON.parse(JSON.stringify(x))).toEqual(x);

describe('API Vận hạn', () => {
  for (const key of ['xem-van-han-nam', 'han-tam-tai', 'han-thai-tue', 'han-kim-lau', 'han-hoang-oc'] as const) {
    it(key, () => {
      const req = makeReq('c=duong&d=1990-1-20&g=nam&xem=2026', null, []);
      const r = handlers[key].run(req);
      rt(r);
      expect(r.birthCanChi).toBe('Kỷ Tỵ'); // sinh trước Tết 1990 → năm Kỷ Tỵ 1989
      expect(r.tetNote).toContain('1990');
      expect(r.age).toBe(38);
      if (key === 'xem-van-han-nam') expect(r.tenYear).toHaveLength(10);
      else expect(r.flags?.length).toBeGreaterThanOrEqual(10);
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
      const c = handlers[key].context!(r, req);
      expect(c).toContain('Kỷ Tỵ');
      expect(c.length).toBeLessThan(6000);
    });
  }

  it('năm xem trước năm sinh → lỗi đầu vào', () => {
    expect(() => handlers['xem-van-han-nam'].run(makeReq('d=1990-5-12&g=nam&xem=1980', null, []))).toThrow(ToolInputError);
  });
});
