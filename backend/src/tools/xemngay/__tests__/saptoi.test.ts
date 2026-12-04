import { describe, expect, it } from 'vitest';
import { makeReq, runTool } from '../../run';

type R = { title: string; hasBirth: boolean; items: { date: string; tone: string; title: string; note: string; eventId?: string; remind?: string }[]; check: { verdict: { verdict: string; canChi: string }; alt: { date: string } | null } | null };
const run = (q: string, extra: Record<string, unknown> = {}) => runTool('sap-toi', makeReq(q, null, [], extra)) as R;
// Nam sinh 19/11/1998 (tuổi Mậu Dần), xem từ 04/12/2026 — đối chiếu với trang gốc.
const Q = 'c=duong&d=1998-11-19&gio=0&g=nam&tu=2026-12-04';

describe('sắp tới', () => {
  it('ba mốc như trang gốc: mùng một, ngày hợp tuổi, ngày xung tuổi', () => {
    const r = run(Q);
    expect(r.title).toBe('Sắp tới · tuổi Mậu Dần');
    expect(r.items.map((i) => [i.date, i.tone, i.title])).toEqual([
      ['2026-12-09', 'y', 'Mùng một tháng Mười một'],
      ['2026-12-10', 'g', 'Ngày Mậu Ngọ'],
      ['2026-12-12', 'r', 'Ngày Canh Thân'],
    ]);
    expect(r.items[1].note).toBe('Hoàng đạo, tam hợp với tuổi Dần. Hợp khởi sự việc mới.');
    expect(r.items[2].note).toBe('Thân xung tuổi Dần. Tránh việc lớn, đi xa.');
  });
  it('chưa có ngày sinh: chỉ mốc âm lịch', () => {
    const r = run('tu=2026-12-04');
    expect(r.hasBirth).toBe(false);
    expect(r.items.map((i) => i.tone)).toEqual(['y']);
  });
  it('việc tự thêm: xếp theo ngày, có nhắc, bỏ việc đã qua và dữ liệu sai', () => {
    const r = run(Q, { events: [
      { id: 'a', title: 'Ký hợp đồng', date: '2026-12-05' },
      { id: 'b', title: 'Đã qua', date: '2026-12-01' },
      { id: 'c', title: '', date: '2026-12-06' },
      { id: 'd', title: 'Ngày sai', date: '2026-02-30' },
    ] });
    expect(r.items[0]).toMatchObject({ eventId: 'a', title: 'Ký hợp đồng', remind: 'Ngày mai.' });
    expect(r.items.filter((i) => i.eventId)).toHaveLength(1);
  });
  it('xem ngày: ngày xung tuổi là xấu và gợi ý ngày tốt gần đó', () => {
    const r = run(Q + '&xem=2026-12-12');
    expect(r.check!.verdict).toMatchObject({ verdict: 'bad', canChi: 'Canh Thân' });
    expect(r.check!.alt).not.toBeNull();
    expect(() => run(Q + '&xem=2026-12-01')).toThrow();
  });
});
