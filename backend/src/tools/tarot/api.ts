// API Tarot: lá bài trong ngày, trải bài theo chủ đề và rút bài (mọi phép rút chạy ở backend).
import { handler, qInt, ToolInputError, type ToolReq } from '../types';
import { cardLabel, cardSymbol, suitLine, type TarotCard } from './data';
import {
  TOPICS, cardName, dailyCard, decodeDraw, drawMany, encodeDraw, focusText, parseSize, positionsOf, spreadSummary,
  type Drawn, type SpreadSize, type TarotTopic,
} from './engine';

/** Lá bài kèm nhãn hiển thị (số La Mã, biểu tượng, dòng chất). */
function cardOut(c: TarotCard) {
  return {
    index: c.index, id: c.id, vi: c.vi, en: c.en, suit: c.suit,
    label: cardLabel(c), symbol: cardSymbol(c), suitLine: suitLine(c),
    kwUp: c.kwUp, kwRev: c.kwRev, up: c.up, rev: c.rev,
    love: c.love, work: c.work, money: c.money, advice: c.advice,
  };
}

const drawnOut = (d: Drawn) => ({ card: cardOut(d.card), reversed: d.reversed });

export type TarotDrawn = ReturnType<typeof drawnOut>;

const fmtDate = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

const topicList = () =>
  (Object.keys(TOPICS) as TarotTopic[]).map((k) => ({ key: k, toolId: TOPICS[k].toolId, title: TOPICS[k].title }));

function daily(req: ToolReq) {
  const now = new Date();
  const d = dailyCard(now, req.profile?.id ?? '');
  const c = d.card;
  return {
    date: fmtDate(now),
    profileName: req.profile?.name ?? null,
    drawn: drawnOut(d),
    name: cardName(d),
    keywords: d.reversed ? c.kwRev : c.kwUp,
    meaning: d.reversed ? c.rev : c.up,
    caution: d.reversed ? `Năng lượng đang bị cản trở: ${c.kwRev}.` : `Coi chừng mặt trái của lá này: ${c.kwRev}.`,
    topics: topicList(),
  };
}

/** Trải bài: q gồm n (1/3/5), c (lá đã rút, "12,5r,77"), q (câu hỏi). Chưa đủ lá → chỉ trả thông tin chủ đề. */
function spread(topic: TarotTopic, req: ToolReq) {
  const t = TOPICS[topic];
  const size = parseSize(req.q.get('n')) ?? 3;
  const question = (req.q.get('q') ?? '').slice(0, 300);
  const drawn = decodeDraw(req.q.get('c'));
  const done = !!drawn && drawn.length === size;
  const positions = positionsOf(topic, size);
  return {
    topic,
    title: t.title,
    focusLabel: t.focusLabel,
    suggestions: t.suggestions,
    size,
    question,
    /** Vị trí theo số lá, để màn rút bài đổi số lá không cần gọi lại. */
    positionsBySize: { 1: positionsOf(topic, 1), 3: positionsOf(topic, 3), 5: positionsOf(topic, 5) } as Record<SpreadSize, string[]>,
    positions,
    cards: done
      ? drawn.map((d, i) => {
          const c = d.card;
          const f = focusText(c, t.focus);
          return {
            position: positions[i],
            drawn: drawnOut(d),
            keywords: (d.reversed ? c.kwRev : c.kwUp).split(', '),
            meaning: d.reversed ? c.rev : c.up,
            focus: f ? f + (d.reversed ? ' (Lá ngược: năng lượng này đang bị cản trở hoặc chưa phát huy.)' : '') : '',
          };
        })
      : null,
    summary: done ? spreadSummary(topic, question, drawn) : '',
  };
}

const spreadHandler = (topic: TarotTopic) =>
  handler({
    run: (req) => spread(topic, req),
    context: (r) => r.summary || `Chủ đề: ${r.title}. Người dùng chưa rút đủ ${r.size} lá.`,
  });

export const handlers = {
  'tarot': handler({
    run: daily,
    context: (r) => {
      const c = r.drawn.card;
      return [
        `Lá bài trong ngày ${r.date}: ${r.name} / ${c.en}.`,
        `Từ khóa: ${r.keywords}. Ý nghĩa: ${r.meaning}`,
        `Cần lưu ý: ${r.caution}`,
        `Tình cảm: ${c.love} Công việc: ${c.work} Tài chính: ${c.money}`,
        `Lời khuyên: ${c.advice}`,
      ].join('\n');
    },
  }),
  /** Rút ngẫu nhiên n lá (1/3/5) không trùng; trả cả chuỗi mã hóa để đưa vào URL. */
  'tarot.draw': handler({
    run(req) {
      const n = qInt(req.q, 'n', 1, 5);
      const size = parseSize(n === undefined ? null : String(n));
      if (!size) throw new ToolInputError('Số lá phải là 1, 3 hoặc 5.');
      const ds = drawMany(size);
      return { cards: ds.map(drawnOut), c: encodeDraw(ds) };
    },
    context: (r) => `Các lá vừa rút: ${r.cards.map((d) => `${d.card.vi}${d.reversed ? ' (ngược)' : ''}`).join(', ')}.`,
  }),
  'tarot-tinh-yeu': spreadHandler('tinh-yeu'),
  'tarot-cong-viec': spreadHandler('cong-viec'),
  'tarot-tai-chinh': spreadHandler('tai-chinh'),
  'tarot-ban-than': spreadHandler('ban-than'),
  'tarot-moi-quan-he': spreadHandler('moi-quan-he'),
  'tarot-tuan-thang': spreadHandler('tuan-thang'),
};
