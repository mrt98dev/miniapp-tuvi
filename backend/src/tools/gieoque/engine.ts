import { hashSeed, mulberry32, pick, shuffle } from './rng';
import { LEVEL_LABEL, VIEC, XAM, type ViecKey, type XamLot } from './xinxam-data';
import { DECK, SPREAD_POS, SUITS, type PlayingCard } from './baitay-data';
import { KIEU, KIEU_TONE_LABEL, type KieuCouplet } from './kieu-data';

/* ---------- Xin xăm ---------- */

export function drawLot(seed: number, question = ''): XamLot {
  return XAM[pick(XAM.length, mulberry32(hashSeed(seed, question.trim())))];
}

export const viecLabel = (k: string) => VIEC.find(([v]) => v === k)?.[1];

export function lotSummary(lot: XamLot, viec?: ViecKey | null): string {
  return [
    `Xăm Quan Âm số ${lot.n} — ${LEVEL_LABEL[lot.level]} — điển tích: ${lot.title}`,
    `Thơ: ${lot.poem.join(' / ')}`,
    `Ý nghĩa: ${lot.meaning}`,
    viec ? `Việc cần hỏi: ${viecLabel(viec)} → ${lot.answers[viec]}` : '',
    'Lời giải từng việc: ' + VIEC.map(([k, l]) => `${l}: ${lot.answers[k]}`).join('; '),
  ].filter(Boolean).join('\n');
}

/* ---------- Bói bài tây ---------- */

/** Thứ tự 52 lá sau khi xào theo seed. */
export const shuffledDeck = (seed: number): PlayingCard[] => shuffle(DECK, mulberry32(seed));

export interface SpreadReading {
  cards: { pos: string; card: PlayingCard }[];
  score: number;
  verdict: string;
  notes: string[];
}

export function readSpread(cards: PlayingCard[]): SpreadReading {
  const score = cards.reduce((s, c) => s + c.tone, 0);
  const verdict = score >= 2 ? 'Rất thuận lợi' : score >= 1 ? 'Thuận lợi' : score === 0 ? 'Bình hòa' : score === -1 ? 'Có trở ngại' : 'Nhiều trở ngại';
  const notes: string[] = [];
  const bySuit = SUITS.map((s) => ({ s, n: cards.filter((c) => c.suit === s.key).length })).sort((a, b) => b.n - a.n);
  if (bySuit[0].n === 3) notes.push(`Cả ba lá đều là ${bySuit[0].s.name}: mọi chuyện xoay quanh ${bySuit[0].s.theme}.`);
  else if (bySuit[0].n === 2) notes.push(`Hai lá ${bySuit[0].s.name}: chủ đề nổi bật là ${bySuit[0].s.theme}.`);
  const red = cards.filter((c) => c.red).length;
  notes.push(red >= 2 ? 'Lá đỏ chiếm ưu thế: năng lượng tích cực, việc dễ hanh thông.' : 'Lá đen chiếm ưu thế: cần thận trọng, kiên nhẫn hơn.');
  const faces = cards.filter((c) => ['J', 'Q', 'K'].includes(c.rank));
  if (faces.length) notes.push(`Có ${faces.length} lá hình người (${faces.map((c) => c.name).join(', ')}): người xung quanh ảnh hưởng nhiều đến việc này.`);
  const ranks = new Map<string, number>();
  cards.forEach((c) => ranks.set(c.rank, (ranks.get(c.rank) ?? 0) + 1));
  for (const [r, n] of ranks) if (n >= 2) notes.push(`${n} lá cùng số ${r}: sự việc được nhấn mạnh, lặp lại.`);
  if (cards.some((c) => c.rank === '9' && c.suit === 'co')) notes.push('Có 9 Cơ – lá điều ước: điều mong muốn có cơ hội thành.');
  if (cards.some((c) => c.rank === '9' && c.suit === 'bich')) notes.push('Có 9 Bích: nên giữ sức khỏe, tránh lo âu quá mức.');
  return { cards: cards.map((card, i) => ({ pos: SPREAD_POS[i], card })), score, verdict, notes };
}

export function spreadSummary(r: SpreadReading): string {
  return [
    ...r.cards.map(({ pos, card }) => `${pos}: ${card.name} (${card.symbol}) — ${card.meaning}`),
    `Tổng quan: ${r.verdict}.`,
    ...r.notes,
  ].join('\n');
}

/** Đọc danh sách vị trí đã chọn từ URL (chỉ giữ tối đa 3, không trùng, trong 0..51). */
export function parsePicks(p: string | null): number[] {
  if (!p) return [];
  const out: number[] = [];
  for (const x of p.split(',')) {
    const n = Number(x);
    if (Number.isInteger(n) && n >= 0 && n < 52 && !out.includes(n)) out.push(n);
    if (out.length === 3) break;
  }
  return out;
}

/* ---------- Bói Kiều ---------- */

export function drawKieu(seed: number, question = ''): number {
  return pick(KIEU.length, mulberry32(hashSeed('kieu', seed, question.trim())));
}

/** Cặp câu liền trước/sau trong dữ liệu (nếu liên tiếp trong truyện). */
export function kieuContext(i: number): { prev?: KieuCouplet; cur: KieuCouplet; next?: KieuCouplet } {
  const cur = KIEU[i];
  const prev = KIEU[i - 1]?.line === cur.line - 2 ? KIEU[i - 1] : undefined;
  const next = KIEU[i + 1]?.line === cur.line + 2 ? KIEU[i + 1] : undefined;
  return { prev, cur, next };
}

export function kieuSummary(c: KieuCouplet, question: string): string {
  return [
    `Câu hỏi: ${question || '(không ghi)'}`,
    `Bói Kiều được câu ${c.line}–${c.line + 1}:`,
    `"${c.luc} / ${c.bat}"`,
    `Xu hướng: ${KIEU_TONE_LABEL[c.tone]}. Gợi ý: ${c.hint}`,
  ].join('\n');
}
