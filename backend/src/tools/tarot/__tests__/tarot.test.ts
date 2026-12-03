import { describe, expect, it } from 'vitest';
import { CARDS, cardLabel } from '../data';
import {
  DEFAULT_POSITIONS, TOPICS, dailyCard, decodeDraw, drawMany, encodeDraw, parseSize, positionsOf, spreadSummary,
  type TarotTopic,
} from '../engine';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

describe('Bộ bài 78 lá', () => {
  it('đủ 78 lá, id và chỉ số không trùng', () => {
    expect(CARDS).toHaveLength(78);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(78);
    CARDS.forEach((c, i) => expect(c.index).toBe(i));
  });
  it('22 ẩn chính, mỗi chất 14 lá', () => {
    const count = (s: string) => CARDS.filter((c) => c.suit === s).length;
    expect(count('major')).toBe(22);
    for (const s of ['gay', 'coc', 'kiem', 'tien']) expect(count(s)).toBe(14);
  });
  it('mọi lá đều có đủ nội dung', () => {
    for (const c of CARDS) {
      for (const k of ['vi', 'en', 'kwUp', 'kwRev', 'up', 'rev', 'love', 'work', 'money', 'advice'] as const) {
        expect(c[k].length, `${c.en}.${k}`).toBeGreaterThan(2);
      }
    }
  });
  it('tên và nhãn đúng', () => {
    expect(CARDS[0].en).toBe('The Fool');
    expect(CARDS[21].vi).toBe('Thế Giới');
    expect(CARDS[22].en).toBe('Ace of Wands');
    expect(CARDS[22].vi).toBe('Át Gậy');
    expect(CARDS[77].en).toBe('King of Pentacles');
    expect(cardLabel(CARDS[13])).toBe('XIII');
    expect(cardLabel(CARDS[22 + 10])).toBe('Thị Đồng');
  });
});

describe('Rút bài', () => {
  it('không trùng lá', () => {
    const ds = drawMany(78, seeded(7));
    expect(new Set(ds.map((d) => d.card.index)).size).toBe(78);
  });
  it('mã hóa ↔ giải mã URL', () => {
    const ds = drawMany(5, seeded(42));
    expect(decodeDraw(encodeDraw(ds))).toEqual(ds);
  });
  it('từ chối chuỗi hỏng hoặc trùng', () => {
    expect(decodeDraw('')).toBeNull();
    expect(decodeDraw('1,1')).toBeNull();
    expect(decodeDraw('99')).toBeNull();
    expect(decodeDraw('abc')).toBeNull();
    expect(decodeDraw('0r,77')?.map((d) => [d.card.index, d.reversed])).toEqual([[0, true], [77, false]]);
  });
  it('parseSize', () => {
    expect(parseSize('3')).toBe(3);
    expect(parseSize('4')).toBeNull();
  });
});

describe('Lá bài hôm nay', () => {
  it('cố định trong ngày, đổi theo hồ sơ', () => {
    const d = new Date(2026, 11, 3, 8);
    expect(dailyCard(d, 'a')).toEqual(dailyCard(new Date(2026, 11, 3, 22), 'a'));
    const many = new Set(Array.from({ length: 30 }, (_, i) => dailyCard(new Date(2026, 0, 1 + i)).card.index));
    expect(many.size).toBeGreaterThan(10);
  });
});

describe('Chủ đề & vị trí', () => {
  it('mỗi chủ đề có vị trí đúng số lá', () => {
    for (const t of Object.keys(TOPICS) as TarotTopic[]) {
      for (const n of [1, 3, 5] as const) expect(positionsOf(t, n)).toHaveLength(n);
    }
    expect(positionsOf('tinh-yeu', 5)).toEqual(DEFAULT_POSITIONS[5]);
    expect(positionsOf('tuan-thang', 3)).toEqual(['Đầu kỳ', 'Giữa kỳ', 'Cuối kỳ']);
  });
  it('tóm tắt cho AI chứa câu hỏi và các lá', () => {
    const ds = decodeDraw('0,13r,19')!;
    const s = spreadSummary('tinh-yeu', 'Người ấy nghĩ gì?', ds);
    expect(s).toContain('Người ấy nghĩ gì?');
    expect(s).toContain('Kẻ Khờ');
    expect(s).toContain('Cái Chết / Death, NGƯỢC');
    expect(s).toContain('Tình cảm:');
  });
});
