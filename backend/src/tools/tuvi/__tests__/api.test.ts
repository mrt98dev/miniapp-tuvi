import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';
import { CHU_DE_TOPICS } from '../chude';

const Q = 'd=1990-5-12&g=nam&t=8:30';
const roundTrip = (x: unknown) => expect(JSON.parse(JSON.stringify(x))).toEqual(x);

describe('API tử vi', () => {
  it('la-so-tu-vi trả lá số, luận giải và dữ liệu từng cung', () => {
    const h = handlers['la-so-tu-vi'];
    const r = h.run(makeReq(Q, null, []));
    expect(r.chart.palaces).toHaveLength(12);
    expect(r.palaces).toHaveLength(12);
    expect(r.palaces[0].tp).toHaveLength(4);
    expect(r.reading.palaces).toHaveLength(12);
    expect(r.historyLabel).toContain('12/5/1990');
    roundTrip(r);
    const ctx = h.context!(r, makeReq(Q, null, []));
    expect(ctx).toContain('Điểm 12 cung');
    expect(ctx.length).toBeLessThan(6000);
  });

  it('tu-vi-tron-doi', () => {
    const h = handlers['tu-vi-tron-doi'];
    const r = h.run(makeReq(Q, null, []));
    expect(r.advice).toHaveLength(4);
    expect(r.decades.length).toBeGreaterThan(5);
    roundTrip(r);
    expect(h.context!(r, makeReq(Q, null, []))).toContain('Sự nghiệp');
  });

  it('giai-doan-cuoc-doi', () => {
    const h = handlers['giai-doan-cuoc-doi'];
    const r = h.run(makeReq(Q, null, []));
    expect(r.phases.length).toBeGreaterThan(0);
    expect(['good', 'mid', 'bad']).toContain(r.rows[0].tone);
    roundTrip(r);
    expect(h.context!(r, makeReq(Q, null, []))).toContain('Tiền vận');
  });

  it('doan-gio-sinh chấm điểm theo câu trả lời và khoảng giờ', () => {
    const h = handlers['doan-gio-sinh'];
    const q = 'd=1990-5-12&g=nam';
    const base = h.run(makeReq(q, null, []));
    expect(base.hours).toHaveLength(12);
    expect(base.top).toEqual([]);
    const r = h.run(makeReq(q + '&ans=0,1,0,0,,,,&win=2', null, []));
    expect(r.answered).toBe(4);
    expect(r.top).toHaveLength(3);
    expect(r.top.every((t) => [3, 4, 5].includes(t.h))).toBe(true);
    roundTrip(r);
    expect(h.context!(r, makeReq(q, null, []))).toContain('Giờ khả dĩ nhất');
    expect(() => h.run(makeReq(q + '&ans=9', null, []))).toThrow(ToolInputError);
  });

  it.each(CHU_DE_TOPICS)('chủ đề %s', (t) => {
    const h = handlers[t];
    const r = h.run(makeReq(Q, null, []));
    expect(r.topic).toBe(t);
    expect(r.body.kind).toBeTruthy();
    roundTrip(r);
    const ctx = h.context!(r, makeReq(Q, null, []));
    expect(ctx.length).toBeGreaterThan(50);
    expect(ctx.length).toBeLessThan(6000);
  });

  it('thiếu ngày sinh → lỗi nhập', () => {
    expect(() => handlers['la-so-tu-vi'].run(makeReq('', null, []))).toThrow(ToolInputError);
  });
});
