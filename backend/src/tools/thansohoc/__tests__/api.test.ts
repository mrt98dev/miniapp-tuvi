import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { handlers } from '../api';

const rt = (v: unknown) => JSON.parse(JSON.stringify(v));

describe('API Thần số học', () => {
  it('tính đủ các phần, tuần tự hóa JSON được', () => {
    const req = makeReq('n=Nguyễn Văn An&d=1990-5-12&g=nam', null, []);
    const r = handlers['than-so-hoc'].run(req);
    expect(r.lifePath.value).toBe(9); // 1+9+9+0+5+1+2 = 27 → 9
    expect(r.grid).toHaveLength(9);
    expect(r.digits).toHaveLength(9);
    expect(r.pinnacles).toHaveLength(4);
    expect(r.pinnacles.filter((p) => p.current)).toHaveLength(1);
    expect(r.name?.normalized).toBe('NGUYEN VAN AN');
    expect(rt(r)).toEqual(r);
    const ctx = handlers['than-so-hoc'].context!(r, req);
    expect(ctx).toContain('Số chủ đạo: 9');
    expect(ctx.length).toBeLessThan(6000);
  });

  it('mỗi chủ đề có ngữ cảnh riêng', () => {
    const req = makeReq('d=1990-5-12&g=nam&t=8:30', null, []);
    for (const k of ['con-so-chu-dao', 'bieu-do-ngay-sinh', 'nam-ca-nhan', 'thang-ca-nhan', 'ngay-ca-nhan', 'dinh-cao-cuoc-doi', 'thu-thach-cuoc-doi', 'bieu-do-ten'] as const) {
      const r = handlers[k].run(req);
      expect(handlers[k].context!(r, req).length, k).toBeGreaterThan(10);
    }
    expect(handlers['bieu-do-ten'].run(req).name).toBeNull();
  });

  it('thiếu ngày sinh thì báo lỗi', () => {
    expect(() => handlers['than-so-hoc'].run(makeReq('', null, []))).toThrow();
  });
});
