// API Kinh Dịch: gieo 3 đồng xu, Mai Hoa Dịch Số, quẻ đầu năm. Dữ liệu 64 quẻ chỉ nằm ở backend.
import { CHI } from '../../engine/constants';
import { canChiOfYear, hourToChi } from '../../engine/birth';
import { currentLunarYear } from '../../engine/chart';
import { handler, qInt, ToolInputError, type ToolReq } from '../types';
import { LEVEL_LABEL, haoLabel, hexName, trigram, type HexData, type Level } from './data';
import {
  castFromLines, castSummary, hexBits, isMoving, isYang, maiHoaFromNumbers, maiHoaFromTime, maiHoaSummary,
  parseLines, readingRule, seededLines, tossCoins, yearSeed, type Cast, type Line, type Relation,
} from './engine';

const pad = (n: number) => String(n).padStart(2, '0');

/** Một quẻ kép đã định dạng sẵn cho giao diện. */
export function hexView(h: HexData) {
  const bits = hexBits(h);
  const up = trigram(h.upper);
  const lo = trigram(h.lower);
  return {
    n: h.n,
    name: hexName(h),
    han: h.han,
    level: h.level,
    levelLabel: LEVEL_LABEL[h.level],
    meaning: h.meaning,
    cv: h.cv,
    tc: h.tc,
    tl: h.tl,
    bits,
    trigrams: `Thượng ${up.name} ${up.symbol} (${up.nature}, ${up.hanh}) · Hạ ${lo.name} ${lo.symbol} (${lo.nature}, ${lo.hanh})`,
    /** Lời 6 hào, từ hào sơ đến hào thượng. */
    hao: h.hao.map((text, i) => ({ label: haoLabel(i, !!bits[i]), text })),
  };
}
export type HexView = ReturnType<typeof hexView>;

function castView(c: Cast) {
  return {
    lines: c.lines as number[],
    moving: c.moving,
    rule: readingRule(c),
    main: hexView(c.main),
    nuclear: hexView(c.nuclear),
    changed: c.changed ? hexView(c.changed) : null,
  };
}

const levelInfo = (level: Level) => ({ level, levelLabel: LEVEL_LABEL[level] });
const relView = (r: Relation) => ({ label: r.label, text: r.text, ...levelInfo(r.level) });

const question = (req: ToolReq) => (req.q.get('q') ?? '').trim().slice(0, 300);

/* ---------- Kinh Dịch ---------- */

function kinhDich(req: ToolReq) {
  const lines = parseLines(req.q.get('l'));
  if (!lines) throw new ToolInputError('Quẻ không hợp lệ: cần đủ 6 hào.');
  const c = castFromLines(lines);
  return { question: question(req), summary: castSummary(c), ...castView(c) };
}

/* ---------- Mai Hoa Dịch Số ---------- */

/** Đọc "YYYY-MM-DDTHH:mm" theo giờ ghi trên đồng hồ (không đổi múi giờ). */
function parseLocal(s: string | null): Date | null {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})[T ](\d{1,2}):(\d{2})/.exec(s ?? '');
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const dt = new Date(y, mo - 1, d, h, mi);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d || h > 23 || mi > 59) return null;
  return dt;
}

function maiHoa(req: ToolReq) {
  const { q } = req;
  let m: ReturnType<typeof maiHoaFromNumbers>;
  let source: string;
  if (q.get('m') === 'so') {
    const a = qInt(q, 'a', 1, Number.MAX_SAFE_INTEGER);
    const b = qInt(q, 'b', 1, Number.MAX_SAFE_INTEGER);
    const h = qInt(q, 'h', 0, 11);
    if (a === undefined || b === undefined || h === undefined) throw new ToolInputError('Hãy nhập hai số nguyên dương và chọn giờ.');
    m = maiHoaFromNumbers(a, b, h);
    source = `Hai số ${a} và ${b}, giờ ${CHI[h]}`;
  } else if (q.get('m') === 'tg') {
    const d = parseLocal(q.get('t'));
    if (!d) throw new ToolInputError('Thời gian không hợp lệ.');
    const mt = maiHoaFromTime(d);
    m = mt;
    source = `${pad(d.getHours())}:${pad(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} (âm lịch ${mt.lunar.day}/${mt.lunar.month}, giờ ${CHI[mt.hourChi]})`;
  } else {
    throw new ToolInputError('Chưa chọn cách lập quẻ.');
  }
  const { cast } = m;
  const changed = cast.changed!;
  const tri = (t: { symbol: string; name: string; hanh: string; trait: string }) => ({ symbol: t.symbol, name: t.name, hanh: t.hanh, trait: t.trait });
  return {
    question: question(req),
    source,
    steps: m.steps,
    trio: ([['Quẻ chủ', cast.main, cast.moving], ['Hỗ quẻ', cast.nuclear, []], ['Biến quẻ', changed, []]] as [string, HexData, number[]][]).map(
      ([label, h, mv]) => ({ label, bits: hexBits(h), moving: mv, name: hexName(h) }),
    ),
    theSide: m.moving <= 3 ? 'trên' : 'dưới',
    the: tri(m.the),
    dung: tri(m.dung),
    relation: relView(m.relation),
    hoRelations: m.hoRelations.map((r, i) => ({ side: i === 0 ? 'trên' : 'dưới', name: r.trigram.name, hanh: r.trigram.hanh, label: r.relation.label })),
    bien: { name: m.bienDung.name, hanh: m.bienDung.hanh, label: m.bienRelation.label, text: m.bienRelation.text },
    lines: cast.lines as number[],
    moving: cast.moving,
    main: hexView(cast.main),
    changed: hexView(changed),
    summary: `Khởi quẻ: ${source}\n${maiHoaSummary(m)}`,
  };
}

/* ---------- Quẻ đầu năm ---------- */

const ADVICE: Record<Level, string> = {
  cat: 'Năm thuận lợi: mạnh dạn khởi sự những việc đã chuẩn bị, mở rộng quan hệ; khi thành công nhớ giữ khiêm tốn.',
  binh: 'Năm bình ổn: tiến chắc từng bước, ưu tiên củng cố nền tảng hơn mở rộng; kiên nhẫn sẽ có kết quả.',
  hung: 'Năm cần thận trọng: giữ sức khỏe, hạn chế mạo hiểm và vay mượn, kiên nhẫn chờ thời — khó khăn là dịp rèn luyện.',
};

function queDauNam(req: ToolReq) {
  const year = qInt(req.q, 'y', 1901, 2199);
  if (year === undefined) throw new ToolInputError('Năm không hợp lệ.');
  const name = (req.q.get('n') ?? '').trim().slice(0, 80);
  const c = castFromLines(seededLines(yearSeed(year, name)));
  const canChi = canChiOfYear(year);
  const advice = ADVICE[c.main.level];
  return {
    year,
    name,
    canChi,
    title: advice.split(':')[0],
    advice,
    summary: `Quẻ đầu năm ${canChi} (${year})${name ? ` cho ${name}` : ''}.\n${castSummary(c, 'Quẻ của năm')}`,
    ...castView(c),
  };
}

export const handlers = {
  'kinh-dich': handler({ run: kinhDich, context: (r) => (r.question ? `Câu hỏi: ${r.question}\n` : '') + r.summary }),
  /** Gieo đồng xu ở backend; q: n = số lần gieo (1–6). */
  'kinh-dich.toss': handler({
    run(req) {
      const n = qInt(req.q, 'n', 1, 6) ?? 1;
      const buf = new Uint32Array(3 * n);
      crypto.getRandomValues(buf);
      let k = 0;
      const rand = () => buf[k++] / 2 ** 32;
      return {
        tosses: Array.from({ length: n }, () => {
          const t = tossCoins(rand);
          return { coins: t.coins, value: t.value as number, yang: isYang(t.value as Line), moving: isMoving(t.value as Line) };
        }),
      };
    },
    context: () => '',
  }),
  'mai-hoa-dich-so': handler({ run: maiHoa, context: (r) => (r.question ? `Câu hỏi: ${r.question}\n` : '') + r.summary }),
  /** Giờ chi mặc định của form; q: t = "YYYY-MM-DDTHH:mm" giờ trên máy người dùng. */
  'mai-hoa-dich-so.gio': handler({
    run(req) {
      const d = parseLocal(req.q.get('t'));
      return { hourChi: d ? hourToChi(d.getHours()) : null };
    },
    context: () => '',
  }),
  'gieo-que-dau-nam': handler({ run: queDauNam, context: (r) => r.summary }),
  /** Hai năm âm lịch để chọn trong form (năm nay và năm sau). */
  'gieo-que-dau-nam.years': handler({
    run() {
      const cur = currentLunarYear();
      return { current: cur, years: [cur, cur + 1].map((year) => ({ year, canChi: canChiOfYear(year) })) };
    },
    context: () => '',
  }),
};
