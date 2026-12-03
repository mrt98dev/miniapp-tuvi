import { CARDS, type TarotCard } from './data';

export type TarotTopic = 'tinh-yeu' | 'cong-viec' | 'tai-chinh' | 'ban-than' | 'moi-quan-he' | 'tuan-thang';
export type Focus = 'love' | 'work' | 'money' | 'general';
export type SpreadSize = 1 | 3 | 5;

export interface TopicInfo {
  toolId: string;
  title: string;
  focus: Focus;
  focusLabel: string;
  suggestions: string[];
  positions?: Partial<Record<SpreadSize, string[]>>;
}

export const DEFAULT_POSITIONS: Record<SpreadSize, string[]> = {
  1: ['Thông điệp'],
  3: ['Quá khứ', 'Hiện tại', 'Tương lai'],
  5: ['Hiện tại', 'Trở ngại', 'Gốc rễ', 'Lời khuyên', 'Kết quả'],
};

export const TOPICS: Record<TarotTopic, TopicInfo> = {
  'tinh-yeu': {
    toolId: 'tarot-tinh-yeu', title: 'Tình yêu & tình cảm', focus: 'love', focusLabel: 'Tình cảm',
    suggestions: ['Người ấy nghĩ gì về tôi?', 'Mối quan hệ này sẽ đi về đâu?', 'Khi nào tôi gặp được người phù hợp?', 'Tôi có nên quay lại với người cũ?'],
  },
  'cong-viec': {
    toolId: 'tarot-cong-viec', title: 'Công việc & sự nghiệp', focus: 'work', focusLabel: 'Công việc',
    suggestions: ['Tôi có nên đổi việc không?', 'Công việc sắp tới của tôi thế nào?', 'Dự án này có thành công không?', 'Làm sao để được thăng tiến?'],
  },
  'tai-chinh': {
    toolId: 'tarot-tai-chinh', title: 'Tài chính & tiền bạc', focus: 'money', focusLabel: 'Tài chính',
    suggestions: ['Tài chính của tôi sắp tới ra sao?', 'Có nên đầu tư khoản này không?', 'Làm sao để cải thiện thu nhập?', 'Khi nào tôi trả hết nợ?'],
  },
  'ban-than': {
    toolId: 'tarot-ban-than', title: 'Bản thân & tương lai', focus: 'general', focusLabel: 'Ý nghĩa',
    suggestions: ['Tôi cần thay đổi điều gì ở bản thân?', 'Tương lai gần của tôi thế nào?', 'Điều gì đang cản trở tôi?', 'Thế mạnh của tôi là gì?'],
  },
  'moi-quan-he': {
    toolId: 'tarot-moi-quan-he', title: 'Mối quan hệ', focus: 'love', focusLabel: 'Quan hệ',
    suggestions: ['Quan hệ của tôi với gia đình thế nào?', 'Đồng nghiệp này có đáng tin không?', 'Làm sao để hòa giải với bạn tôi?', 'Tôi nên ứng xử ra sao với người này?'],
    positions: {
      3: ['Bạn', 'Người kia', 'Mối quan hệ'],
      5: ['Bạn', 'Người kia', 'Điều gắn kết', 'Thử thách', 'Hướng đi'],
    },
  },
  'tuan-thang': {
    toolId: 'tarot-tuan-thang', title: 'Tuần / tháng tới', focus: 'general', focusLabel: 'Ý nghĩa',
    suggestions: ['Tuần này của tôi sẽ thế nào?', 'Tháng tới tôi cần lưu ý gì?', 'Tuần này có tin vui không?', 'Tháng này tài lộc ra sao?'],
    positions: {
      1: ['Năng lượng chính'],
      3: ['Đầu kỳ', 'Giữa kỳ', 'Cuối kỳ'],
      5: ['Tổng quan', 'Công việc', 'Tình cảm', 'Tài chính', 'Lời khuyên'],
    },
  },
};

export const positionsOf = (topic: TarotTopic, n: SpreadSize) => TOPICS[topic].positions?.[n] ?? DEFAULT_POSITIONS[n];

export interface Drawn {
  card: TarotCard;
  reversed: boolean;
}

export type Rand = () => number;

/** Số ngẫu nhiên [0,1) dùng crypto. */
export const cryptoRand: Rand = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 2 ** 32;
};

/** Rút một lá chưa có trong `taken`. Tỷ lệ lá ngược ~35%. */
export function drawOne(taken: Drawn[], rand: Rand = cryptoRand): Drawn {
  const used = new Set(taken.map((d) => d.card.index));
  const left = CARDS.filter((c) => !used.has(c.index));
  const card = left[Math.floor(rand() * left.length)];
  return { card, reversed: rand() < 0.35 };
}

export function drawMany(n: number, rand: Rand = cryptoRand): Drawn[] {
  const out: Drawn[] = [];
  for (let i = 0; i < n; i++) out.push(drawOne(out, rand));
  return out;
}

/** "12,5r,77" ↔ danh sách lá (r = ngược). */
export const encodeDraw = (ds: Drawn[]) => ds.map((d) => `${d.card.index}${d.reversed ? 'r' : ''}`).join(',');

export function decodeDraw(s: string | null): Drawn[] | null {
  if (!s) return null;
  const out: Drawn[] = [];
  for (const part of s.split(',')) {
    const m = /^(\d{1,2})(r?)$/.exec(part);
    if (!m) return null;
    const card = CARDS[Number(m[1])];
    if (!card || out.some((d) => d.card === card)) return null;
    out.push({ card, reversed: m[2] === 'r' });
  }
  return out.length ? out : null;
}

export const parseSize = (s: string | null): SpreadSize | null => (s === '1' ? 1 : s === '3' ? 3 : s === '5' ? 5 : null);

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Lá bài trong ngày: cố định theo ngày (và hồ sơ đang dùng nếu có). */
export function dailyCard(date: Date, seed = ''): Drawn {
  const h = fnv(`${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}|${seed}`);
  return { card: CARDS[h % CARDS.length], reversed: (h >>> 8) % 4 === 0 };
}

export function focusText(c: TarotCard, f: Focus): string {
  return f === 'love' ? c.love : f === 'work' ? c.work : f === 'money' ? c.money : '';
}

export const cardName = (d: Drawn) => `${d.card.vi}${d.reversed ? ' (ngược)' : ''}`;

/** Văn bản tóm tắt trải bài cho AI. */
export function spreadSummary(topic: TarotTopic, question: string, ds: Drawn[]): string {
  const pos = positionsOf(topic, ds.length as SpreadSize);
  const t = TOPICS[topic];
  const lines = [
    `Chủ đề: ${t.title}. Bộ bài Rider-Waite 78 lá, trải ${ds.length} lá.`,
    `Câu hỏi: ${question || '(không đặt câu hỏi cụ thể)'}`,
  ];
  ds.forEach((d, i) => {
    const c = d.card;
    lines.push(
      `${i + 1}. Vị trí "${pos[i]}": ${c.vi} / ${c.en}, ${d.reversed ? 'NGƯỢC' : 'xuôi'}. Từ khóa: ${d.reversed ? c.kwRev : c.kwUp}. ` +
        `Ý nghĩa: ${d.reversed ? c.rev : c.up}${t.focus !== 'general' ? ` ${t.focusLabel}: ${focusText(c, t.focus)}` : ''} Lời khuyên: ${c.advice}`,
    );
  });
  return lines.join('\n');
}
