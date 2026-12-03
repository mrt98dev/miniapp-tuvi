import { describe, expect, it } from 'vitest';
import { HEXAGRAMS, TRIGRAMS, hexName, trigram } from '../data';
import {
  castFromLines, hexBits, hexByTrigrams, hexOf, maiHoaFromNumbers, maiHoaFromTime, nuclearOf,
  parseLines, relate, seededLines, tossCoins, yearSeed, type Line,
} from '../engine';

describe('Dữ liệu 64 quẻ', () => {
  it('đủ 64 quẻ, đánh số liên tục, mỗi cặp quẻ đơn là duy nhất', () => {
    expect(HEXAGRAMS).toHaveLength(64);
    HEXAGRAMS.forEach((h, i) => expect(h.n).toBe(i + 1));
    expect(new Set(HEXAGRAMS.map((h) => h.upper * 10 + h.lower)).size).toBe(64);
    HEXAGRAMS.forEach((h) => expect(h.hao).toHaveLength(6));
  });

  it('tên quẻ khớp với thượng/hạ quái', () => {
    expect(hexName(HEXAGRAMS[0])).toBe('Thuần Càn');
    expect(hexName(HEXAGRAMS[43])).toBe('Thiên Phong Cấu');
    expect(hexName(HEXAGRAMS[10])).toBe('Địa Thiên Thái');
    expect(hexName(HEXAGRAMS[62])).toBe('Thủy Hỏa Ký Tế');
    expect(hexName(HEXAGRAMS[2])).toBe('Thủy Lôi Truân');
  });

  it('8 quẻ đơn khác nhau', () => {
    expect(new Set(TRIGRAMS.map((t) => t.lines.join(''))).size).toBe(8);
  });

  it('hexOf ↔ hexBits', () => {
    for (const h of HEXAGRAMS) expect(hexOf(hexBits(h)).n).toBe(h.n);
    expect(hexOf([1, 1, 1, 1, 1, 1]).n).toBe(1);
    expect(hexOf([0, 0, 0, 0, 0, 0]).n).toBe(2);
    // Thủy Lôi Truân: hạ Chấn (1,0,0), thượng Khảm (0,1,0)
    expect(hexOf([1, 0, 0, 0, 1, 0]).n).toBe(3);
    expect(hexByTrigrams(8, 1).n).toBe(11);
  });
});

describe('Gieo quẻ', () => {
  it('hào động sinh biến quẻ', () => {
    const c = castFromLines([9, 7, 7, 7, 7, 7]);
    expect(c.main.n).toBe(1);
    expect(c.moving).toEqual([1]);
    expect(c.changed?.n).toBe(44); // Càn hào 1 động → Thiên Phong Cấu
  });

  it('không hào động thì không có biến quẻ', () => {
    const c = castFromLines([7, 8, 7, 8, 7, 8]);
    expect(c.changed).toBeNull();
    expect(c.main.n).toBe(63);
  });

  it('hỗ quẻ của Càn là Càn, của Ký Tế là Vị Tế', () => {
    expect(nuclearOf([1, 1, 1, 1, 1, 1]).n).toBe(1);
    expect(nuclearOf([1, 0, 1, 0, 1, 0]).n).toBe(64);
  });

  it('đồng xu cho giá trị 6–9', () => {
    let i = 0;
    const seq = [0.1, 0.1, 0.1, 0.9, 0.9, 0.9, 0.1, 0.9, 0.9];
    const r = () => seq[i++];
    expect(tossCoins(r).value).toBe(9);
    expect(tossCoins(r).value).toBe(6);
    expect(tossCoins(r).value).toBe(7);
  });

  it('seed cố định cho cùng kết quả', () => {
    const a = seededLines('2026|an');
    expect(seededLines('2026|an')).toEqual(a);
    a.forEach((v) => expect([6, 7, 8, 9]).toContain(v));
  });

  it('quẻ đầu năm không phụ thuộc hoa thường, khoảng trắng', () => {
    expect(yearSeed(2026, '  Nguyễn  Văn A ')).toBe(yearSeed(2026, 'nguyễn văn a'));
    expect(seededLines(yearSeed(2026, 'A'))).not.toEqual(seededLines(yearSeed(2027, 'A')));
  });

  it('parseLines', () => {
    expect(parseLines('789678')).toEqual([7, 8, 9, 6, 7, 8] as Line[]);
    expect(parseLines('12345')).toBeNull();
    expect(parseLines(null)).toBeNull();
  });
});

describe('Mai Hoa Dịch Số', () => {
  it('lập quẻ theo hai số', () => {
    // 9 → 1 Càn, 16 → 8 Khôn, (9 + 16 + giờ Tý 1) = 26 → dư 2 → hào 2
    const m = maiHoaFromNumbers(9, 16, 0);
    expect(m.upper).toBe(1);
    expect(m.lower).toBe(8);
    expect(m.moving).toBe(2);
    expect(m.cast.main.n).toBe(12); // Thiên Địa Bĩ
    expect(m.dung.name).toBe('Khôn');
    expect(m.the.name).toBe('Càn');
    expect(m.relation.label).toBe('Dụng sinh Thể'); // Thổ sinh Kim
    expect(m.cast.changed?.n).toBe(6); // Bĩ hào 2 động → Thiên Thủy Tụng
  });

  it('thể dụng đổi khi hào động ở quẻ trên', () => {
    const m = maiHoaFromNumbers(3, 6, 0); // 3+6+1 = 10 → dư 4
    expect(m.moving).toBe(4);
    expect(m.dung.id).toBe(3);
    expect(m.the.id).toBe(6);
    expect(m.relation.label).toBe('Thể khắc Dụng'); // Thủy khắc Hỏa
  });

  it('lập quẻ theo thời gian', () => {
    const m = maiHoaFromTime(new Date(2024, 1, 10, 9, 30)); // mùng 1 Tết Giáp Thìn, giờ Tỵ
    expect(m.lunar).toEqual({ day: 1, month: 1, year: 2024 });
    // Thìn 5 + 1 + 1 = 7 → Cấn; 7 + Tỵ 6 = 13 → dư 5 Tốn; 13 mod 6 = 1
    expect(m.upper).toBe(7);
    expect(m.lower).toBe(5);
    expect(m.moving).toBe(1);
    expect(m.cast.main.n).toBe(18); // Sơn Phong Cổ
  });

  it('quan hệ ngũ hành', () => {
    expect(relate('Kim', 'Kim').label).toBe('Tỷ hòa');
    expect(relate('Kim', 'Thổ').label).toBe('Dụng sinh Thể');
    expect(relate('Kim', 'Mộc').label).toBe('Thể khắc Dụng');
    expect(relate('Kim', 'Thủy').label).toBe('Thể sinh Dụng');
    expect(relate('Kim', 'Hỏa').label).toBe('Dụng khắc Thể');
    expect(trigram(3).hanh).toBe('Hỏa');
  });
});
