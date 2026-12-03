import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { handlers } from '../api';

describe('API xem bói qua ảnh', () => {
  it('chi-tay', () => {
    const req = makeReq('hand=phai', null, []);
    const r = handlers['chi-tay'].run(req);
    expect(r.lines.length).toBe(4);
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    expect(handlers['chi-tay'].context!(r, req)).toContain('PHẢI');
  });
  it('nhan-tuong', () => {
    const req = makeReq('', null, []);
    const r = handlers['nhan-tuong'].run(req);
    expect(r.knowledge.length).toBeGreaterThan(0);
    expect(handlers['nhan-tuong'].context!(r, req)).toContain('Tam đình');
  });
  it('xem-not-ruoi', () => {
    const req = makeReq('g=nu&ids=dau-mui,khong-co&img=1', null, []);
    const r = handlers['xem-not-ruoi'].run(req);
    expect(r.face.length).toBeGreaterThanOrEqual(40);
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    const c = handlers['xem-not-ruoi'].context!(r, req);
    expect(c).toContain('Với nữ');
    expect(c).toContain('Có ảnh đính kèm');
    expect(handlers['xem-not-ruoi'].context!(r, makeReq('', null, []))).toContain('chưa chọn');
  });
  it('xem-chu-ky', () => {
    const req = makeReq('ten=An', null, []);
    const r = handlers['xem-chu-ky'].run(req);
    expect(handlers['xem-chu-ky'].context!(r, req)).toContain('tên: An');
  });
});
