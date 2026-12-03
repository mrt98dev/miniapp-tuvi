import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';
import { drawLot, drawKieu } from '../engine';

const req = (qs: string) => makeReq(qs, null, []);
const roundTrip = (r: unknown) => expect(JSON.parse(JSON.stringify(r))).toEqual(r);

describe('gieoque api', () => {
  it('seed mới', () => {
    for (const k of ['xin-xam.seed', 'boi-bai-tay.seed', 'boi-kieu.seed'] as const) {
      const { seed } = handlers[k].run(req(''));
      expect(Number.isInteger(seed) && seed >= 0 && seed < 2 ** 31).toBe(true);
    }
  });

  it('xin-xam: cùng seed + câu hỏi → cùng quẻ như trước', () => {
    const r = handlers['xin-xam'].run(req('s=12345&q=Công việc&v=tai-loc'));
    expect(r.lot.n).toBe(drawLot(12345, 'Công việc').n);
    expect(r.focus?.label).toBe('Tài lộc');
    expect(r.answers).toHaveLength(7);
    roundTrip(r);
    expect(handlers['xin-xam'].context!(r, req(''))).toContain(`số ${r.lot.n}`);
    expect(() => handlers['xin-xam'].run(req('q=x'))).toThrow(ToolInputError);
  });

  it('boi-bai-tay: chỉ giải khi đủ 3 lá', () => {
    const half = handlers['boi-bai-tay'].run(req('s=99&p=1,2'));
    expect(half.spread).toBeNull();
    expect(handlers['boi-bai-tay'].context!(half, req(''))).toContain('chưa chọn đủ');
    const r = handlers['boi-bai-tay'].run(req('s=99&p=1,2,3&q=Tình'));
    expect(r.spread?.cards).toHaveLength(3);
    expect(['good', 'mid', 'bad']).toContain(r.spread?.tone);
    roundTrip(r);
    expect(handlers['boi-bai-tay'].context!(r, req(''))).toContain('Quá khứ');
  });

  it('boi-kieu', () => {
    const r = handlers['boi-kieu'].run(req('s=777&q=Duyên'));
    expect(r.cur.line).toBeGreaterThan(0);
    expect(['good', 'mid', 'bad']).toContain(r.tone);
    expect(drawKieu(777, 'Duyên')).toBeGreaterThanOrEqual(0);
    roundTrip(r);
    expect(handlers['boi-kieu'].context!(r, req(''))).toContain('Duyên');
  });
});
