import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { ToolInputError } from '../../types';
import { handlers } from '../api';

const PAIR = 'ad=1990-5-12&ag=nam&agio=4&bd=1992-8-20&bg=nu';
const rt = (v: unknown) => expect(JSON.parse(JSON.stringify(v))).toEqual(v);

describe('API tình duyên', () => {
  it('se-duyen', () => {
    const req = makeReq(PAIR, null, []);
    const r = handlers['se-duyen'].run(req);
    expect(r.criteria.length).toBe(5);
    expect(r.score).toBeGreaterThan(0);
    expect(r.a.canChi).toBe('Canh Ngọ');
    rt(r);
    expect(handlers['se-duyen'].context!(r, req)).toContain('Điểm hợp tổng');
  });

  it('xem-tuoi-ket-hon: người thứ hai không bắt buộc', () => {
    const req = makeReq('ad=1995-3-3&ag=nu', null, []);
    const r = handlers['xem-tuoi-ket-hon'].run(req);
    expect(r.years.length).toBeGreaterThan(0);
    expect(r.pairScore).toBeNull();
    rt(r);
    const r2 = handlers['xem-tuoi-ket-hon'].run(makeReq(PAIR, null, []));
    expect(r2.years[0].partner).not.toBeNull();
    expect(handlers['xem-tuoi-ket-hon'].context!(r2, req)).toContain('Bảng 10 năm');
  });

  it('bat-tu-hop-hon', () => {
    const req = makeReq(PAIR, null, []);
    const r = handlers['bat-tu-hop-hon'].run(req);
    expect(r.a.pillars.length).toBe(4);
    expect(r.b.pillars.length).toBe(3);
    expect(r.partial).toBe(true);
    rt(r);
    expect(handlers['bat-tu-hop-hon'].context!(r, req)).toContain('tứ trụ');
  });

  it('thiếu người / ngày sai', () => {
    expect(() => handlers['se-duyen'].run(makeReq('ad=1990-5-12&ag=nam', null, []))).toThrow(ToolInputError);
    expect(() => handlers['se-duyen'].run(makeReq('ad=1990-2-31&ag=nam&bd=1990-1-1&bg=nu', null, []))).toThrow(ToolInputError);
  });

  it('boi-tinh-yeu-theo-ten', () => {
    const req = makeReq('na=Nguyễn Văn An&nb=Trần Thị Bình', null, []);
    const r = handlers['boi-tinh-yeu-theo-ten'].run(req);
    expect(r.flamesList.length).toBe(6);
    rt(r);
    expect(handlers['boi-tinh-yeu-theo-ten'].context!(r, req)).toContain('FLAMES');
    expect(() => handlers['boi-tinh-yeu-theo-ten'].run(makeReq('na=An', null, []))).toThrow(ToolInputError);
  });

  it('cung hoàng đạo', () => {
    const req = makeReq('za=0&zb=4', null, []);
    const r = handlers['cung-hoang-dao-hop-nhau'].run(req);
    expect(r.a.name).toBe('Bạch Dương');
    expect(r.aspect).toBe('Tam hợp');
    rt(r);
    expect(handlers['cung-hoang-dao-hop-nhau'].context!(r, req)).toContain('Góc chiếu');
    expect(handlers['cung-hoang-dao-hop-nhau.data'].run(req).signs.length).toBe(12);
    expect(handlers['cung-hoang-dao-hop-nhau.sign'].run(makeReq('d=1990-5-12&g=nam', null, [])).idx).toBe(1);
    expect(() => handlers['cung-hoang-dao-hop-nhau'].run(makeReq('za=0', null, []))).toThrow(ToolInputError);
  });
});
