import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';

const req = (qs: string) => makeReq(qs, null, []);
const roundTrip = (r: unknown) => expect(JSON.parse(JSON.stringify(r))).toEqual(r);

describe('kinhdich api', () => {
  it('kinh-dich: lập quẻ từ 6 hào', () => {
    const r = handlers['kinh-dich'].run(req('l=777777&q=Hỏi việc'));
    expect(r.main.n).toBe(1);
    expect(r.main.hao).toHaveLength(6);
    expect(r.changed).toBeNull();
    expect(r.question).toBe('Hỏi việc');
    roundTrip(r);
    const ctx = handlers['kinh-dich'].context!(r, req(''));
    expect(ctx).toContain('Càn');
    expect(ctx.length).toBeLessThan(6000);
    const m = handlers['kinh-dich'].run(req('l=977776'));
    expect(m.moving).toEqual([1, 6]);
    expect(m.changed).not.toBeNull();
    expect(() => handlers['kinh-dich'].run(req('l=12'))).toThrow(ToolInputError);
  });

  it('kinh-dich.toss: gieo xu ở backend', () => {
    const r = handlers['kinh-dich.toss'].run(req('n=6'));
    expect(r.tosses).toHaveLength(6);
    for (const t of r.tosses) {
      expect([6, 7, 8, 9]).toContain(t.value);
      expect(t.coins).toHaveLength(3);
    }
    roundTrip(r);
  });

  it('mai-hoa-dich-so: theo số và theo thời gian', () => {
    const s = handlers['mai-hoa-dich-so'].run(req('m=so&a=15&b=27&h=3'));
    expect(s.trio).toHaveLength(3);
    expect(s.steps).toHaveLength(3);
    roundTrip(s);
    expect(handlers['mai-hoa-dich-so'].context!(s, req(''))).toContain('Thể');
    const t = handlers['mai-hoa-dich-so'].run(req('m=tg&t=2024-02-10T09:30'));
    expect(t.source).toContain('âm lịch 1/1');
    expect(t.source).toContain('giờ Tỵ');
    expect(() => handlers['mai-hoa-dich-so'].run(req('m=tg&t=abc'))).toThrow(ToolInputError);
    expect(() => handlers['mai-hoa-dich-so'].run(req('m=so&a=0&b=1&h=1'))).toThrow(ToolInputError);
    expect(handlers['mai-hoa-dich-so.gio'].run(req('t=2024-02-10T09:30')).hourChi).toBe(5);
  });

  it('gieo-que-dau-nam: cố định theo năm + tên', () => {
    const a = handlers['gieo-que-dau-nam'].run(req('y=2025&n=An'));
    const b = handlers['gieo-que-dau-nam'].run(req('y=2025&n=%20an%20'));
    expect(a.main.n).toBe(b.main.n);
    expect(a.canChi).toBe('Ất Tỵ');
    roundTrip(a);
    expect(handlers['gieo-que-dau-nam'].context!(a, req(''))).toContain('Ất Tỵ');
    const y = handlers['gieo-que-dau-nam.years'].run(req(''));
    expect(y.years).toHaveLength(2);
    expect(() => handlers['gieo-que-dau-nam'].run(req('y=abc'))).toThrow(ToolInputError);
  });
});
