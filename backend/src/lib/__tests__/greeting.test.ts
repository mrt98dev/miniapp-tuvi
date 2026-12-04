import { describe, expect, it } from 'vitest';
import { greeting, partOfDay } from '../greeting';

describe('greeting', () => {
  it('tính theo giờ Việt Nam', () => {
    // 04/12/2026 07:30 UTC = 14:30 giờ Việt Nam
    const g = greeting(new Date(Date.UTC(2026, 11, 4, 7, 30)));
    expect(g.date).toBe('Thứ sáu, 04/12/2026');
    expect(g.hello).toBe('Chào buổi chiều');
    expect(g.lunar).toBe('Âm lịch 26 tháng Mười năm Bính Ngọ · ngày Nhâm Tý');
  });
  it('qua nửa đêm giờ Việt Nam thì sang ngày mới', () => {
    expect(greeting(new Date(Date.UTC(2026, 11, 4, 17, 30))).date).toBe('Thứ bảy, 05/12/2026');
  });
  it('buổi trong ngày', () => {
    expect([2, 6, 12, 15, 20].map(partOfDay)).toEqual(['tối', 'sáng', 'trưa', 'chiều', 'tối']);
  });
});
