import { describe, expect, it } from 'vitest';
import { answerable, homeTools, recordUsage, tongKet, type UserData } from '../tongket';

const blank = (): UserData => ({});
const profile = { id: 'a', name: 'An', gender: 'nam' as const, calendar: 'solar' as const, day: 12, month: 5, year: 1990, createdAt: 1 };

describe('tổng kết', () => {
  it('cửa sổ trả lời', () => {
    expect(answerable('2026-12-04', '2026-12-04')).toBe(true);
    expect(answerable('2026-11-27', '2026-12-04')).toBe(true);
    expect(answerable('2026-11-26', '2026-12-04')).toBe(false);
    expect(answerable('2026-12-05', '2026-12-04')).toBe(false);
  });
  it('gợi ý theo lượt dùng', () => {
    const d = blank();
    recordUsage(d, 'tarot');
    recordUsage(d, 'can-xuong');
    recordUsage(d, 'can-xuong');
    expect(homeTools(d).tools).toEqual(['can-xuong', 'tarot', 'la-so-tu-vi', 'xem-ngay']);
  });
  it('cần hồ sơ', () => {
    expect(tongKet(blank(), null, null).needProfile).toBe(true);
  });
  it('nhận xét khi đủ câu trả lời', () => {
    const d = blank();
    d.feedback = {};
    for (let i = 1; i <= 10; i++) d.feedback[`2025-03-${String(i).padStart(2, '0')}`] = i % 3 ? 'dung' : 'chua';
    const r = tongKet(d, profile, '2025-03');
    if (r.needProfile) throw new Error();
    expect(r.stats.answered).toBe(10);
    expect(r.need).toBe(0);
    expect(r.insights.length).toBeGreaterThan(0);
    expect(r.cells.every((c) => !c.answerable && !c.future)).toBe(true);
    expect(r.aiAsk).toContain('tháng 3/2025');
  });
});
