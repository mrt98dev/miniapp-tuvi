import { describe, expect, it } from 'vitest';
import { makeReq, ToolInputError } from '../../run';
import { handlers } from '../api';

const rt = (x: unknown) => expect(JSON.parse(JSON.stringify(x))).toEqual(x);

describe('API phong thủy', () => {
  it('la-ban', () => {
    const req = makeReq('d=1990-5-12&g=nam&t=8:30', null, []);
    const r = handlers['la-ban'].run(req);
    expect(r.compass).toHaveLength(8);
    expect(r.directions).toHaveLength(8);
    expect(r.advice.length).toBeGreaterThan(3);
    rt(r);
    expect(handlers['la-ban'].context!(r, req)).toContain('Cung phi');
  });
  it('la-ban cần ngày sinh', () => {
    expect(() => handlers['la-ban'].run(makeReq('', null, []))).toThrow(ToolInputError);
  });
  it('thuoc-lo-ban', () => {
    const req = makeReq('cm=127&t=38.8', null, []);
    const r = handlers['thuoc-lo-ban'].run(req);
    expect(r.rulerId).toBe('38.8');
    expect(r.segments.filter((s) => s.on)).toHaveLength(1);
    expect(r.ranges.length).toBeGreaterThan(0);
    rt(r);
    expect(handlers['thuoc-lo-ban'].context!(r, req)).toContain('127');
    expect(handlers['thuoc-lo-ban'].run(makeReq('', null, [])).cm).toBe(127);
  });
  it('giai-ma-ten', () => {
    const req = makeReq('ten=Nguyễn Minh Anh&nam=1990', null, []);
    const r = handlers['giai-ma-ten'].run(req);
    expect(r.report?.words).toHaveLength(3);
    expect(r.report?.menh?.year).toBe(1990);
    rt(r);
    expect(handlers['giai-ma-ten'].context!(r, req)).toContain('Nguyễn Minh Anh');
    expect(handlers['giai-ma-ten'].run(makeReq('', null, [])).report).toBeNull();
  });
  it('boi-so-dien-thoai', () => {
    const req = makeReq('so=0912345678&nam=1990', null, []);
    const r = handlers['boi-so-dien-thoai'].run(req);
    expect(r.report?.display).toBe('0912 345 678');
    expect(r.report?.hanhBars).toHaveLength(5);
    rt(r);
    expect(handlers['boi-so-dien-thoai'].context!(r, req)).toContain('Tổng điểm');
    expect(() => handlers['boi-so-dien-thoai'].run(makeReq('so=12', null, []))).toThrow(ToolInputError);
  });
  it('boi-bien-so-xe', () => {
    const req = makeReq('bien=30A-123.45', null, []);
    const r = handlers['boi-bien-so-xe'].run(req);
    expect(r.report?.plate?.province).toBe('Hà Nội');
    rt(r);
    expect(handlers['boi-bien-so-xe'].context!(r, req)).toContain('Biển số xe');
  });
});
