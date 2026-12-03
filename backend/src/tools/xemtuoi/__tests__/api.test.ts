import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import type { Profile } from '../../../lib/profile';
import { handlers } from '../api';

const rt = (v: unknown) => expect(JSON.parse(JSON.stringify(v))).toEqual(v);
const profiles: Profile[] = [
  { id: 'p1', name: 'Bố', gender: 'nam', calendar: 'solar', day: 1, month: 1, year: 1960, relation: 'Bố', createdAt: 0 },
  { id: 'p2', name: 'Em', gender: 'nu', calendar: 'solar', day: 5, month: 6, year: 1998, relation: 'Em', createdAt: 0 },
];
const pairQ = (a: string, b: string) => new URLSearchParams({ a, b }).toString();

describe('API xem tuổi', () => {
  it('xem-tuoi-xay-nha', () => {
    const req = makeReq('d=1990-5-12&g=nam&xem=2026', null, profiles);
    const r = handlers['xem-tuoi-xay-nha'].run(req);
    expect(r.year).toBe(2026);
    expect(r.months.length).toBe(12);
    expect(r.years.length).toBe(11);
    rt(r);
    expect(handlers['xem-tuoi-xay-nha'].context!(r, req)).toContain('Xây nhà năm 2026');
  });

  it('xem-tuoi-xong-dat', () => {
    const req = makeReq('d=1990-5-12&g=nam&xem=2027', null, profiles);
    const r = handlers['xem-tuoi-xong-dat'].run(req);
    expect(r.top.length).toBe(10);
    expect(r.family.length).toBe(2);
    rt(r);
    expect(handlers['xem-tuoi-xong-dat'].context!(r, req)).toContain('Xông đất');
  });

  it('xem-tuoi-sinh-con', () => {
    const req = makeReq(pairQ('d=1990-5-12&g=nam', 'd=1992-8-20&g=nu'), null, []);
    const r = handlers['xem-tuoi-sinh-con'].run(req);
    expect(r.list.length).toBe(16);
    rt(r);
    expect(handlers['xem-tuoi-sinh-con'].context!(r, req)).toContain('Bố tuổi');
  });

  it('xem-tuoi-lam-an', () => {
    const req = makeReq(pairQ('d=1990-5-12&g=nam&n=An', 'd=1984-1-20&g=nam'), null, []);
    const r = handlers['xem-tuoi-lam-an'].run(req);
    expect(r.a.name).toBe('An');
    expect(r.chips.length).toBe(4);
    rt(r);
    expect(handlers['xem-tuoi-lam-an'].context!(r, req)).toContain('Điểm hợp làm ăn');
  });

  it('thiếu dữ liệu', () => {
    expect(() => handlers['xem-tuoi-lam-an'].run(makeReq('a=d%3D1990-5-12%26g%3Dnam', null, []))).toThrow(ToolInputError);
    expect(() => handlers['xem-tuoi-xay-nha'].run(makeReq('', null, []))).toThrow(ToolInputError);
  });
});
