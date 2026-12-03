import { describe, expect, it } from 'vitest';
import { hashSeed, mulberry32, shuffle } from '../rng';
import { XAM, VIEC, LEVEL_LABEL } from '../xinxam-data';
import { DECK } from '../baitay-data';
import { KIEU } from '../kieu-data';
import { drawKieu, drawLot, kieuContext, lotSummary, parsePicks, readSpread, shuffledDeck, spreadSummary } from '../engine';

describe('RNG có seed', () => {
  it('cùng seed cho cùng dãy số', () => {
    const a = mulberry32(42), b = mulberry32(42);
    for (let i = 0; i < 10; i++) expect(a()).toBe(b());
  });
  it('giá trị trong [0,1)', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
  it('hashSeed ổn định và phân biệt câu hỏi', () => {
    expect(hashSeed(1, 'a')).toBe(hashSeed(1, 'a'));
    expect(hashSeed(1, 'a')).not.toBe(hashSeed(1, 'b'));
  });
  it('shuffle giữ đủ phần tử', () => {
    const s = shuffle([1, 2, 3, 4, 5], mulberry32(3));
    expect([...s].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('Xin xăm', () => {
  it('đủ 100 quẻ, đánh số 1..100, đủ trường', () => {
    expect(XAM).toHaveLength(100);
    XAM.forEach((l, i) => {
      expect(l.n).toBe(i + 1);
      expect(LEVEL_LABEL[l.level]).toBeTruthy();
      expect(l.title.length).toBeGreaterThan(3);
      expect(l.poem).toHaveLength(4);
      expect(l.meaning.length).toBeGreaterThan(10);
      for (const [k] of VIEC) expect(l.answers[k]).toBeTruthy();
    });
  });
  it('tên điển tích không trùng', () => {
    expect(new Set(XAM.map((l) => l.title)).size).toBe(100);
  });
  it('có đủ các mức quẻ', () => {
    const levels = new Set(XAM.map((l) => l.level));
    expect([...levels].sort()).toEqual(['H', 'HH', 'T', 'TB', 'TT']);
  });
  it('rút quẻ tái lập theo seed + câu hỏi', () => {
    expect(drawLot(123, 'việc làm').n).toBe(drawLot(123, 'việc làm').n);
    const ns = new Set(Array.from({ length: 300 }, (_, i) => drawLot(i).n));
    expect(ns.size).toBeGreaterThan(80);
  });
  it('tóm tắt cho AI có việc hỏi', () => {
    const s = lotSummary(XAM[0], 'tai-loc');
    expect(s).toContain('số 1');
    expect(s).toContain('Tài lộc');
  });
});

describe('Bói bài tây', () => {
  it('52 lá duy nhất, mỗi chất 13 lá', () => {
    expect(DECK).toHaveLength(52);
    expect(new Set(DECK.map((c) => c.name)).size).toBe(52);
    for (const s of ['co', 'ro', 'chuon', 'bich']) expect(DECK.filter((c) => c.suit === s)).toHaveLength(13);
    DECK.forEach((c) => expect(c.meaning.length).toBeGreaterThan(5));
  });
  it('xào bài tái lập theo seed', () => {
    expect(shuffledDeck(9).map((c) => c.id)).toEqual(shuffledDeck(9).map((c) => c.id));
    expect(shuffledDeck(9).map((c) => c.id)).not.toEqual(shuffledDeck(10).map((c) => c.id));
  });
  it('đọc vị trí chọn từ URL an toàn', () => {
    expect(parsePicks('3,3,60,x,7,9,11')).toEqual([3, 7, 9]);
    expect(parsePicks(null)).toEqual([]);
  });
  it('luận trải bài 3 lá', () => {
    const co = DECK.filter((c) => c.suit === 'co');
    const r = readSpread([co[0], co[8], co[9]]);
    expect(r.cards.map((c) => c.pos)).toEqual(['Quá khứ', 'Hiện tại', 'Tương lai']);
    expect(r.score).toBe(3);
    expect(r.verdict).toBe('Rất thuận lợi');
    expect(r.notes.join(' ')).toContain('Cả ba lá đều là Cơ');
    expect(spreadSummary(r)).toContain('Tương lai: 10 Cơ');
    const bich = DECK.filter((c) => c.suit === 'bich');
    expect(readSpread([bich[0], bich[1], bich[8]]).verdict).toBe('Nhiều trở ngại');
  });
});

describe('Bói Kiều', () => {
  it('dữ liệu hợp lệ: số câu lẻ, không trùng, tăng dần', () => {
    expect(KIEU.length).toBeGreaterThanOrEqual(110);
    KIEU.forEach((c, i) => {
      expect(c.line % 2).toBe(1);
      expect(c.line).toBeLessThanOrEqual(3253);
      if (i) expect(c.line).toBeGreaterThan(KIEU[i - 1].line);
      expect(c.hint.length).toBeGreaterThan(5);
    });
    expect(KIEU[0].luc).toBe('Trăm năm trong cõi người ta,');
  });
  it('rút câu tái lập theo seed + câu hỏi', () => {
    expect(drawKieu(5, 'tình duyên')).toBe(drawKieu(5, 'tình duyên'));
    const i = drawKieu(5, 'x');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(i).toBeLessThan(KIEU.length);
  });
  it('ngữ cảnh chỉ lấy câu liền kề', () => {
    const first = kieuContext(0);
    expect(first.prev).toBeUndefined();
    expect(first.next?.line).toBe(3);
    const iJump = KIEU.findIndex((c) => c.line === 619);
    expect(kieuContext(iJump).prev).toBeUndefined();
    expect(kieuContext(iJump).next?.line).toBe(621);
  });
});
