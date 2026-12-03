import { describe, expect, it } from 'vitest';
import { SAO_28, TRUC, bestDays, dayInfo, isXung, monthDays, personalDays, scoreDay, type DayInfo } from '../engine';

const year = (y: number): DayInfo[] => Array.from({ length: 12 }, (_, i) => monthDays(y, i + 1)).flat();

describe('Thông tin ngày', () => {
  it('Mùng 1 Tết Giáp Thìn 10/2/2024', () => {
    const x = dayInfo(10, 2, 2024);
    expect(x.lunar.day).toBe(1);
    expect(x.lunar.month).toBe(1);
    expect(x.canChi.day).toBe('Giáp Thìn');
    expect(x.canChi.year).toBe('Giáp Thìn');
    expect(x.canChi.month).toBe('Bính Dần');
    expect(x.weekday).toBe(6);
    expect(x.xungChi).toBe(10); // Thìn xung Tuất
  });

  it('Lập xuân 2024 rơi vào 4/2', () => {
    expect(dayInfo(4, 2, 2024).tietKhi).toEqual({ name: 'Lập xuân', starts: true });
    expect(dayInfo(5, 2, 2024).tietKhi.starts).toBe(false);
  });

  it('Trực đi tuần tự, chỉ lặp lại vào ngày giao tiết (tiết lệnh)', () => {
    const days = year(2024);
    let repeats = 0;
    for (let i = 1; i < days.length; i++) {
      const a = days[i - 1].truc.idx;
      const b = days[i];
      const jieStart = b.tietKhi.starts && ['Lập xuân', 'Kinh trập', 'Thanh minh', 'Lập hạ', 'Mang chủng', 'Tiểu thử', 'Lập thu', 'Bạch lộ', 'Hàn lộ', 'Lập đông', 'Đại tuyết', 'Tiểu hàn'].includes(b.tietKhi.name);
      if (jieStart) {
        expect(b.truc.idx).toBe(a);
        repeats++;
      } else expect(b.truc.idx).toBe((a + 1) % 12);
    }
    expect(repeats).toBe(12);
  });

  it('Ngày Kiến có chi trùng chi tháng tiết (Dần tháng Giêng)', () => {
    const feb = monthDays(2024, 2).filter((x) => x.d >= 5 && x.d <= 28 && x.truc.name === TRUC[0]);
    expect(feb.length).toBeGreaterThan(0);
    for (const x of feb) expect(x.dayChi).toBe(2);
  });

  it('Nhị thập bát tú khớp thứ trong tuần (Giác = thứ năm, Phòng = chủ nhật)', () => {
    for (const x of year(2025)) {
      const idx = SAO_28.findIndex((s) => s[0] === x.sao.name);
      expect(x.weekday).toBe((4 + (idx % 7)) % 7);
    }
  });

  it('Mỗi tháng âm có cả ngày hoàng đạo và hắc đạo; tháng Giêng ngày Tý là Thanh Long', () => {
    const days = year(2024);
    const tyInJan = days.find((x) => x.lunar.month === 1 && !x.lunar.leap && x.dayChi === 0)!;
    expect(tyInJan.than).toEqual({ name: 'Thanh Long', good: true });
    const ratio = days.filter((x) => x.than.good).length / days.length;
    expect(ratio).toBeGreaterThan(0.45);
    expect(ratio).toBeLessThan(0.55);
  });

  it('Ngày kỵ dân gian', () => {
    const days = year(2024);
    const tn = days.find((x) => x.lunar.day === 3)!;
    expect(tn.flags).toContain('Tam nương');
    const nk = days.find((x) => x.lunar.day === 14)!;
    expect(nk.flags).toContain('Nguyệt kỵ');
    const dc = days.find((x) => x.lunar.month === 1 && x.lunar.day === 13 && !x.lunar.leap)!;
    expect(dc.flags).toContain('Dương Công kỵ');
  });
});

describe('Chấm điểm', () => {
  it('Ngày Tam nương bị trừ điểm cưới hỏi nặng hơn mọi việc', () => {
    const x = year(2024).find((d) => d.flags.includes('Tam nương') && d.flags.length === 1)!;
    const clean = { ...x, flags: [] };
    expect(scoreDay(clean, 'cuoi-hoi').score - scoreDay(x, 'cuoi-hoi').score).toBeGreaterThan(
      scoreDay(clean, 'moi-viec').score - scoreDay(x, 'moi-viec').score,
    );
  });

  it('Điểm trong khoảng 0–100, ngày đẹp không xung tuổi và xếp giảm dần', () => {
    const days = monthDays(2026, 12);
    for (const d of days) for (const p of ['moi-viec', 'cuoi-hoi', 'nhap-trach'] as const) {
      const s = scoreDay(d, p).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
    const best = bestDays(days, 'khai-truong', 6);
    expect(best.length).toBeGreaterThan(0);
    for (const b of best) expect(isXung(b.info, 6)).toBe(false);
    for (let i = 1; i < best.length; i++) expect(best[i - 1].score).toBeGreaterThanOrEqual(best[i].score);
  });

  it('Lịch vận trình: ngày xung tuổi luôn bị đánh dấu', () => {
    const list = personalDays(monthDays(2026, 12), 6, 15, 8);
    for (const p of list) {
      if (p.info.xungChi === 6) expect(p.rel).toBe('Xung tuổi');
      expect(p.number).toBeGreaterThanOrEqual(1);
    }
  });
});
