import { describe, expect, it } from 'vitest';
import { makeReq, ToolInputError } from '../../run';
import { handlers } from '../api';

describe('API Luận vận mệnh', () => {
  it('luan-van-menh', () => {
    const req = makeReq('d=1990-5-12&g=nam&t=8:30', null, []);
    const r = handlers['luan-van-menh'].run(req);
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    expect(r.napAm.name).toBe('Lộ Bàng Thổ');
    expect(r.pillars).toHaveLength(3);
    expect(r.bars).toHaveLength(5);
    expect(r.lifePath.title).toBeTruthy();
    const ctx = handlers['luan-van-menh'].context!(r, req);
    expect(ctx).toContain('Lộ Bàng Thổ');
    expect(ctx.length).toBeLessThan(6000);
  });
  it('thiếu ngày sinh → lỗi', () => {
    expect(() => handlers['luan-van-menh'].run(makeReq('', null, []))).toThrow(ToolInputError);
  });
});
