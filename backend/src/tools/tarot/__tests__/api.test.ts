import { describe, expect, it } from 'vitest';
import { makeReq } from '../../run';
import { handlers } from '../api';

const rt = (v: unknown) => JSON.parse(JSON.stringify(v));
const prof = { id: 'p1', name: 'An', gender: 'nam' as const, calendar: 'solar' as const, day: 12, month: 5, year: 1990, createdAt: 0 };

describe('API Tarot', () => {
  it('lá bài trong ngày cố định theo hồ sơ', () => {
    const req = makeReq('', prof, [prof]);
    const a = handlers['tarot'].run(req);
    const b = handlers['tarot'].run(makeReq('', prof, [prof]));
    expect(a.drawn.card.id).toBe(b.drawn.card.id);
    expect(a.profileName).toBe('An');
    expect(a.topics).toHaveLength(6);
    expect(a.drawn.card.label).toBeTruthy();
    expect(rt(a)).toEqual(a);
    expect(handlers['tarot'].context!(a, req)).toContain('Lá bài trong ngày');
  });

  it('rút bài ở backend, không trùng lá', () => {
    const r = handlers['tarot.draw'].run(makeReq('n=5', null, []));
    expect(r.cards).toHaveLength(5);
    expect(new Set(r.cards.map((d) => d.card.index)).size).toBe(5);
    expect(r.c.split(',')).toHaveLength(5);
    expect(() => handlers['tarot.draw'].run(makeReq('n=2', null, []))).toThrow();
  });

  it('trải bài: chưa rút thì chỉ có thông tin chủ đề, rút đủ thì có ý nghĩa từng lá', () => {
    const h = handlers['tarot-moi-quan-he'];
    const empty = h.run(makeReq('n=3', null, []));
    expect(empty.cards).toBeNull();
    expect(empty.positions).toEqual(['Bạn', 'Người kia', 'Mối quan hệ']);
    expect(empty.positionsBySize[5]).toHaveLength(5);

    const { c } = handlers['tarot.draw'].run(makeReq('n=3', null, []));
    const req = makeReq(`n=3&c=${c}&q=${encodeURIComponent('Có nên hòa giải?')}`, null, []);
    const full = h.run(req);
    expect(full.cards).toHaveLength(3);
    expect(full.cards![0].position).toBe('Bạn');
    expect(full.question).toBe('Có nên hòa giải?');
    expect(rt(full)).toEqual(full);
    expect(h.context!(full, req)).toContain('Câu hỏi: Có nên hòa giải?');
  });
});
