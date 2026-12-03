import { describe, expect, it } from 'vitest';
import { DREAMS, DREAM_CATS, dreamPrompt, matchDreams, searchDreams } from '../dreams';
import { VAN_KHAN, KHAN_CATS, khan, searchVanKhan } from '../vankhan-data';
import { customToEvent, daysUntil, holidayEvents, lunarDayLabel, nextLunar, nextSolar, remaining } from '../countdown';
import { fold } from '../util';
import { solarToLunar } from '../../../engine/lunar';

describe('Giải mộng', () => {
  it('có khoảng 200 mục, không trùng, đủ dữ liệu', () => {
    expect(DREAMS.length).toBeGreaterThanOrEqual(190);
    expect(new Set(DREAMS.map((d) => d.key)).size).toBe(DREAMS.length);
    const cats = new Set(DREAM_CATS.map(([c]) => c));
    for (const d of DREAMS) {
      expect(cats.has(d.cat)).toBe(true);
      expect(d.meaning.length).toBeGreaterThan(10);
      for (const n of d.numbers) expect(n).toMatch(/^\d{2}$/);
    }
  });
  it('tìm không dấu', () => {
    expect(fold('Đường Rắn')).toBe('duong ran');
    expect(searchDreams('ran').map((d) => d.key)).toContain('Rắn');
    expect(searchDreams('rang')[0].key).toMatch(/răng/i);
    expect(searchDreams('', 'tam-linh').every((d) => d.cat === 'tam-linh')).toBe(true);
  });
  it('khớp hình ảnh trong lời kể theo cụm từ', () => {
    const keys = matchDreams('Đêm qua tôi mơ thấy con rắn cắn vào chân rồi trời mưa to').map((d) => d.key);
    expect(keys).toContain('Rắn cắn');
    expect(keys).toContain('Mưa');
    // "cá" không được khớp nhầm trong "các"
    expect(matchDreams('các bạn của tôi').map((d) => d.key)).not.toContain('Cá');
    expect(dreamPrompt([])).toContain('Không tra được');
  });
});

describe('Văn khấn', () => {
  it('đủ ~20 bài, id không trùng, đủ bố cục truyền thống', () => {
    expect(VAN_KHAN.length).toBeGreaterThanOrEqual(20);
    expect(new Set(VAN_KHAN.map((v) => v.id)).size).toBe(VAN_KHAN.length);
    const cats = new Set(KHAN_CATS.map(([c]) => c));
    for (const v of VAN_KHAN) {
      expect(cats.has(v.cat)).toBe(true);
      expect(v.text.startsWith('Nam mô A Di Đà Phật')).toBe(true);
      expect(v.text).toContain('Con kính lạy');
      expect(v.text).toContain('Tín chủ (chúng) con là');
      expect(v.text).toContain('Ngụ tại');
    }
  });
  it('khấn Phật không lạy chín phương Trời', () => {
    expect(khan({ lay: ['Phật'], body: ['x'], noChinPhuong: true })).not.toContain('chín phương');
  });
  it('tìm kiếm', () => {
    expect(searchVanKhan('than tai').length).toBeGreaterThanOrEqual(2);
    expect(searchVanKhan('', 'tet').every((v) => v.cat === 'tet')).toBe(true);
  });
});

describe('Đếm ngược', () => {
  const at = (y: number, m: number, d: number, h = 9) => new Date(y, m - 1, d, h);

  it('Tết Nguyên Đán tiếp theo', () => {
    // Tết Bính Ngọ 2026 là 17/2/2026, Tết Đinh Mùi 2027 là 6/2/2027.
    expect(nextLunar(1, 1, at(2026, 1, 10)).toDateString()).toBe(at(2026, 2, 17).toDateString());
    expect(nextLunar(1, 1, at(2026, 2, 17, 20)).toDateString()).toBe(at(2026, 2, 17).toDateString());
    expect(nextLunar(1, 1, at(2026, 12, 3)).toDateString()).toBe(at(2027, 2, 6).toDateString());
  });
  it('ngày âm cuối năm (ông Táo) và ngày 30 tháng thiếu', () => {
    const d = nextLunar(23, 12, at(2026, 12, 3));
    const l = solarToLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
    expect([l.day, l.month]).toEqual([23, 12]);
    expect(d >= at(2026, 12, 3, 0)).toBe(true);
    const d30 = nextLunar(30, 1, at(2026, 1, 1));
    const l30 = solarToLunar(d30.getDate(), d30.getMonth() + 1, d30.getFullYear());
    expect(l30.month).toBe(1);
    expect(l30.day).toBeGreaterThanOrEqual(29);
  });
  it('ngày dương lặp hằng năm, 29/2', () => {
    expect(nextSolar(25, 12, at(2026, 12, 26)).getFullYear()).toBe(2027);
    expect(nextSolar(29, 2, at(2027, 1, 1)).getDate()).toBe(28);
    expect(nextSolar(29, 2, at(2028, 1, 1)).getDate()).toBe(29);
  });
  it('thời gian còn lại', () => {
    const r = remaining(new Date(2026, 0, 2, 1, 2, 3), new Date(2026, 0, 1, 0, 0, 0));
    expect([r.days, r.hours, r.minutes, r.seconds, r.past]).toEqual([1, 1, 2, 3, false]);
    expect(daysUntil(at(2026, 1, 2, 0), at(2026, 1, 1, 23))).toBe(1);
  });
  it('danh sách ngày lễ sắp xếp tăng dần, không ở quá khứ', () => {
    const now = at(2026, 12, 3);
    const hs = holidayEvents(now);
    expect(hs.length).toBeGreaterThanOrEqual(15);
    for (let i = 1; i < hs.length; i++) expect(hs[i].date >= hs[i - 1].date).toBe(true);
    expect(hs.every((h) => daysUntil(h.date, now) >= 0)).toBe(true);
  });
  it('sự kiện tự thêm', () => {
    const now = at(2026, 12, 3);
    expect(customToEvent({ id: 'a', name: 'X', calendar: 'solar', day: 1, month: 1, year: 2026 }, now).date.getFullYear()).toBe(2026);
    expect(customToEvent({ id: 'b', name: 'Y', calendar: 'solar', day: 1, month: 1 }, now).date.getFullYear()).toBe(2027);
    expect(lunarDayLabel(15, 8)).toBe('Rằm tháng Tám âm lịch');
  });
});
