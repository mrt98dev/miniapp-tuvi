import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { handlers, sanitizeCustom } from '../api';

const rt = (v: unknown) => JSON.parse(JSON.stringify(v));
const prof = { id: 'p1', name: 'An', gender: 'nam' as const, calendar: 'solar' as const, day: 12, month: 5, year: 1990, createdAt: 0 };
const rel = { ...prof, id: 'p2', name: 'Bình', day: 3, month: 9, year: 1960 };

describe('API Giải mộng', () => {
  it('tìm theo từ khóa và giới hạn số mục', () => {
    const r = handlers['giai-mong'].run(makeReq('tim=ran', null, []));
    expect(r.total).toBeGreaterThan(0);
    expect(r.items[0].title.toLowerCase()).toContain('rắn');
    const all = handlers['giai-mong'].run(makeReq('', null, []));
    expect(all.items).toHaveLength(30);
    expect(all.more).toBe(all.total - 30);
    expect(rt(all)).toEqual(all);
  });
  it('khớp hình ảnh trong lời kể', () => {
    const req = makeReq(`mo=${encodeURIComponent('Tôi mơ thấy con rắn và trời mưa')}`, null, []);
    const r = handlers['giai-mong.mo'].run(req);
    expect(r.matched.length).toBeGreaterThan(0);
    expect(handlers['giai-mong.mo'].context!(r, req)).toContain('Lời kể giấc mơ');
    expect(() => handlers['giai-mong.mo'].run(makeReq('mo=a', null, []))).toThrow();
  });
});

describe('API Văn khấn', () => {
  it('danh sách gom nhóm và đọc một bài', () => {
    const l = handlers['van-khan'].run(makeReq('', null, []));
    expect(l.groups.length).toBeGreaterThan(0);
    const id = l.groups[0].items[0].id;
    const v = handlers['van-khan.bai'].run(makeReq(`bai=${id}`, null, []));
    expect(v.text.length).toBeGreaterThan(50);
    expect(() => handlers['van-khan.bai'].run(makeReq('bai=khong-co', null, []))).toThrow();
  });
});

describe('API Đếm ngược', () => {
  it('ngày lễ, sinh nhật mọi hồ sơ, sự kiện riêng; ngày dạng chuỗi ISO', () => {
    const custom = [
      { id: 'a', name: 'Kỷ niệm', calendar: 'solar', day: 1, month: 1 },
      { id: 'b', name: 'Giỗ', calendar: 'lunar', day: 30, month: 12 },
      { id: 'c', name: 'Sai', calendar: 'solar', day: 40, month: 1 },
    ];
    const req = makeReq('', prof, [prof, rel], { custom });
    const r = handlers['dem-nguoc'].run(req);
    expect(r.tet.name).toBe('Tết Nguyên Đán');
    expect(typeof r.tet.at).toBe('string');
    expect(r.tet.days).toBeGreaterThanOrEqual(0);
    expect(r.hasProfile).toBe(true);
    expect(r.birthdays).toHaveLength(4);
    expect(r.custom.map((e) => e.id).sort()).toEqual(['a', 'b']);
    expect(r.holidays.length).toBe(19);
    expect(rt(r)).toEqual(r);
    expect(handlers['dem-nguoc'].context!(r, req)).toContain('Ngày lễ sắp tới');
  });
  it('không có hồ sơ thì không có sinh nhật', () => {
    const r = handlers['dem-nguoc'].run(makeReq('', null, []));
    expect(r.hasProfile).toBe(false);
    expect(r.birthdays).toEqual([]);
  });
  it('lọc dữ liệu sự kiện sai', () => {
    expect(sanitizeCustom('x')).toEqual([]);
    expect(sanitizeCustom([{ id: 'x', name: 'A', calendar: 'solar', day: 1, month: 2, year: 2030 }])[0].year).toBe(2030);
  });
});
