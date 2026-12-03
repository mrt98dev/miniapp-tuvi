// API gieo quẻ dân gian: xin xăm, bói bài tây, bói Kiều. Rút thẻ/xào bài theo seed trong URL, tính ở backend.
import { handler, qInt, ToolInputError, type ToolReq } from '../types';
import { drawKieu, drawLot, kieuContext, kieuSummary, lotSummary, parsePicks, readSpread, shuffledDeck, spreadSummary, viecLabel } from './engine';
import { LEVEL_LABEL, LEVEL_TONE, VIEC, type ViecKey } from './xinxam-data';
import { SPREAD_POS } from './baitay-data';
import { KIEU_TONE_LABEL, type KieuCouplet } from './kieu-data';

/** Seed mới cho URL (?s=), cùng miền giá trị với newSeed cũ. */
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;

const seedHandler = handler({ run: () => ({ seed: newSeed() }), context: () => '' });

function needSeed(req: ToolReq): number {
  const s = qInt(req.q, 's', 0, Number.MAX_SAFE_INTEGER);
  if (s === undefined) throw new ToolInputError('Thiếu hoặc sai mã quẻ (s).');
  return s;
}

// Không cắt bớt câu hỏi: seed + câu hỏi quyết định quẻ, phải khớp với link đã chia sẻ.
const question = (req: ToolReq) => (req.q.get('q') ?? '').trim();

/* ---------- Xin xăm ---------- */

function xinXam(req: ToolReq) {
  const seed = needSeed(req);
  const q = question(req);
  const v = req.q.get('v');
  const viec = VIEC.some(([k]) => k === v) ? (v as ViecKey) : null;
  const lot = drawLot(seed, q);
  return {
    seed,
    question: q,
    lot: {
      n: lot.n,
      level: lot.level,
      levelLabel: LEVEL_LABEL[lot.level],
      tone: LEVEL_TONE[lot.level],
      title: lot.title,
      poem: lot.poem,
      meaning: lot.meaning,
    },
    focus: viec ? { key: viec, label: viecLabel(viec) ?? '', answer: lot.answers[viec] } : null,
    answers: VIEC.map(([k, l]) => ({ key: k as string, label: l as string, answer: lot.answers[k], on: k === viec })),
    summary: lotSummary(lot, viec),
  };
}

/* ---------- Bói bài tây ---------- */

function boiBaiTay(req: ToolReq) {
  const seed = needSeed(req);
  const picks = parsePicks(req.q.get('p'));
  const base = { seed, question: question(req), picks, positions: [...SPREAD_POS] as string[] };
  if (picks.length < 3) return { ...base, spread: null };
  const deck = shuffledDeck(seed);
  const r = readSpread(picks.map((i) => deck[i]));
  return {
    ...base,
    spread: {
      verdict: r.verdict,
      tone: r.score > 0 ? 'good' : r.score < 0 ? 'bad' : 'mid',
      cards: r.cards.map(({ pos, card }) => ({
        pos,
        card: { name: card.name, rank: card.rank, symbol: card.symbol, red: card.red, meaning: card.meaning },
      })),
      notes: r.notes,
      summary: spreadSummary(r),
    },
  };
}

/* ---------- Bói Kiều ---------- */

const TONE_CLASS = { T: 'good', B: 'mid', X: 'bad' } as const;
const verse = (c: KieuCouplet | undefined) => (c ? { line: c.line, luc: c.luc, bat: c.bat } : null);

function boiKieu(req: ToolReq) {
  const seed = needSeed(req);
  const q = question(req);
  const { prev, cur, next } = kieuContext(drawKieu(seed, q));
  return {
    seed,
    question: q,
    cur: { line: cur.line, luc: cur.luc, bat: cur.bat },
    prev: verse(prev),
    next: verse(next),
    toneLabel: KIEU_TONE_LABEL[cur.tone],
    tone: TONE_CLASS[cur.tone],
    hint: cur.hint,
    summary: kieuSummary(cur, q),
  };
}

export const handlers = {
  /** q: s (seed), q (câu hỏi), v (việc cần hỏi, tùy chọn). */
  'xin-xam': handler({ run: xinXam, context: (r) => (r.question ? `Câu hỏi: ${r.question}\n` : '') + r.summary }),
  'xin-xam.seed': seedHandler,
  /** q: s (seed), p (vị trí lá đã chọn, "3,17,40"), q (câu hỏi). */
  'boi-bai-tay': handler({
    run: boiBaiTay,
    context: (r) =>
      (r.question ? `Câu hỏi: ${r.question}\n` : '') + (r.spread ? r.spread.summary : 'Người dùng chưa chọn đủ 3 lá bài.'),
  }),
  'boi-bai-tay.seed': seedHandler,
  /** q: s (seed), q (câu hỏi). */
  'boi-kieu': handler({ run: boiKieu, context: (r) => r.summary }),
  'boi-kieu.seed': seedHandler,
};
