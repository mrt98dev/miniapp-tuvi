// Dữ liệu cá nhân theo tài khoản: lượt dùng công cụ, phản hồi "vận hôm nay có đúng không",
// công cụ gợi ý ở trang chủ và trang Tổng kết tháng. Mọi phép tính ở đây; client chỉ hiển thị.
import { findTool } from './catalog.js';
import { resolveBirth } from './engine/birth.js';
import { CHI } from './engine/constants.js';
import { profileToBirthInput, type Profile } from './lib/profile.js';
import { nowVN } from './tools/bazi/view.js';
import { levelOf, monthDays, personalDays, WEEKDAY } from './tools/xemngay/engine.js';

export type Answer = 'dung' | 'mot-phan' | 'chua';

/** Phần dữ liệu người dùng (db.ts) mà module này dùng — khai báo riêng để client import type không kéo theo Node. */
export interface UserData {
  homeTools?: string[] | null;
  usage?: Record<string, Record<string, number>>;
  feedback?: Record<string, Answer>;
}
export const ANSWERS: Answer[] = ['dung', 'mot-phan', 'chua'];
const ANSWER_LABEL: Record<Answer, string> = { dung: 'Đúng', 'mot-phan': 'Một phần', chua: 'Chưa đúng' };

/** Mặc định khi chưa có lượt dùng nào. */
export const HOME_DEFAULT = ['la-so-tu-vi', 'xem-ngay', 'tarot', 'than-so-hoc'];
export const HOME_MAX = 8;
const HOME_SIZE = 4;
/** Số câu trả lời tối thiểu trong tháng trước khi đưa ra nhận xét. */
export const MIN_ANSWERS = 7;
/** Được trả lời cho hôm nay và 7 ngày trước. */
const ANSWER_WINDOW = 7;
/** Từ giờ này (giờ VN) trang chủ hỏi "vận hôm nay có đúng không". */
const ASK_FROM_HOUR = 17;
const GOOD_AT = 68;
const CAREFUL_AT = 48;

const pad = (n: number) => String(n).padStart(2, '0');
const isoOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const dayNo = (iso: string) => Date.parse(iso + 'T00:00:00Z') / 86_400_000;

export function todayIso(): string {
  const n = nowVN();
  return isoOf(n.year, n.month, n.day);
}
const monthKey = (iso = todayIso()) => iso.slice(0, 7);

const usable = (id: unknown): id is string => typeof id === 'string' && !!findTool(id)?.ready;

// ---------------------------------------------------------------- lượt dùng
/** Ghi một lượt mở công cụ (chỉ công cụ trong danh mục đã chạy được). Trả về false nếu bỏ qua. */
export function recordUsage(d: UserData, toolId: unknown): boolean {
  if (!usable(toolId)) return false;
  const key = monthKey();
  const usage = (d.usage ??= {});
  const month = (usage[key] ??= {});
  month[toolId] = (month[toolId] ?? 0) + 1;
  // Giữ 13 tháng gần nhất.
  for (const k of Object.keys(usage).sort().slice(0, -13)) delete usage[k];
  return true;
}

function usageList(d: UserData, key: string) {
  return Object.entries(d.usage?.[key] ?? {})
    .filter(([id]) => usable(id))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// ---------------------------------------------------------------- công cụ gợi ý
/** Công cụ gợi ý: danh sách người dùng tự chọn, hoặc mặc định = dùng nhiều nhất tháng này rồi bù bằng HOME_DEFAULT. */
export function homeTools(d: UserData): { tools: string[]; custom: boolean } {
  const custom = d.homeTools?.filter(usable);
  if (custom) return { tools: custom.slice(0, HOME_MAX), custom: true };
  const used = usageList(d, monthKey()).map(([id]) => id);
  return { tools: [...new Set([...used, ...HOME_DEFAULT])].filter(usable).slice(0, HOME_SIZE), custom: false };
}

/** Lưu danh sách tự chọn; null = quay về mặc định. */
export function setHomeTools(d: UserData, list: unknown): void {
  if (list === null) {
    d.homeTools = null;
    return;
  }
  if (!Array.isArray(list)) throw new Error('Danh sách công cụ không hợp lệ.');
  d.homeTools = [...new Set(list.filter(usable))].slice(0, HOME_MAX);
}

// ---------------------------------------------------------------- phản hồi
export function answerable(iso: string, today = todayIso()): boolean {
  const diff = dayNo(today) - dayNo(iso);
  return Number.isFinite(diff) && diff >= 0 && diff <= ANSWER_WINDOW;
}

/** Ghi câu trả lời cho một ngày (null = xóa). */
export function setFeedback(d: UserData, date: unknown, answer: unknown): void {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !answerable(date))
    throw new Error(`Chỉ trả lời được cho hôm nay và ${ANSWER_WINDOW} ngày trước.`);
  const fb = (d.feedback ??= {});
  if (answer === null) delete fb[date];
  else if (ANSWERS.includes(answer as Answer)) fb[date] = answer as Answer;
  else throw new Error('Câu trả lời không hợp lệ.');
  // Giữ khoảng 400 ngày gần nhất.
  for (const k of Object.keys(fb).sort().slice(0, -400)) delete fb[k];
}

export function todayState(d: UserData) {
  const iso = todayIso();
  const answer = d.feedback?.[iso] ?? null;
  return { iso, answer, ask: !answer && nowVN().hour >= ASK_FROM_HOUR };
}

// ---------------------------------------------------------------- tổng kết tháng
function parseMonthKey(s: string | null | undefined): [number, number] {
  const cur = nowVN();
  const m = /^(\d{4})-(\d{2})$/.exec(s ?? '');
  if (!m) return [cur.year, cur.month];
  const y = +m[1];
  const mo = +m[2];
  if (mo < 1 || mo > 12 || y < 1900) return [cur.year, cur.month];
  // Không xem tháng tương lai.
  if (y * 12 + mo > cur.year * 12 + cur.month) return [cur.year, cur.month];
  return [y, mo];
}

const shift = (y: number, m: number, by: number): [number, number] => {
  const t = y * 12 + (m - 1) + by;
  return [Math.floor(t / 12), (t % 12) + 1];
};

interface Group {
  key: string;
  label: string;
  test: (c: { score: number; rel: string; good: boolean }) => boolean;
}
const GROUPS: Group[] = [
  { key: 'hop', label: 'Ngày hợp tuổi', test: (c) => c.rel === 'Lục hợp' || c.rel === 'Tam hợp' },
  { key: 'xung', label: 'Ngày xung, hình, hại tuổi', test: (c) => ['Xung tuổi', 'Hình', 'Hại', 'Phá'].includes(c.rel) },
  { key: 'cao', label: 'Ngày điểm cao', test: (c) => c.score >= GOOD_AT },
  { key: 'thap', label: 'Ngày điểm thấp', test: (c) => c.score <= CAREFUL_AT },
  { key: 'hoang', label: 'Ngày hoàng đạo', test: (c) => c.good },
  { key: 'hac', label: 'Ngày hắc đạo', test: (c) => !c.good },
];

const rate = (dung: number, phan: number, total: number) => (total ? Math.round(((dung + phan / 2) / total) * 100) : 0);

export function tongKet(d: UserData, profile: Profile | null, m: string | null) {
  const [y, mo] = parseMonthKey(m);
  const today = todayIso();
  const key = `${y}-${pad(mo)}`;
  const cur = nowVN();
  const [py, pm] = shift(y, mo, -1);
  const [ny, nm] = shift(y, mo, 1);
  const isCurrent = y === cur.year && mo === cur.month;
  const usedTools = usageList(d, key).map(([id, count]) => {
    const t = findTool(id)!;
    return { id, title: t.title, icon: t.icon, count };
  });
  const base = {
    month: key,
    title: `Tháng ${mo}/${y}`,
    isCurrent,
    prev: y * 12 + mo > 2000 * 12 + 1 ? `${py}-${pad(pm)}` : null,
    next: isCurrent ? null : `${ny}-${pad(nm)}`,
    today,
    tools: usedTools,
    toolCount: usedTools.reduce((s, t) => s + t.count, 0),
  };

  let birth: ReturnType<typeof resolveBirth> | null = null;
  try {
    if (profile) birth = resolveBirth(profileToBirthInput(profile));
  } catch {
    birth = null;
  }
  if (!profile || !birth) return { ...base, needProfile: true as const };
  const b = birth;

  const fb = d.feedback ?? {};
  const scored = personalDays(monthDays(y, mo), b.yearChi, b.solar.day, b.solar.month);
  const cells = scored.map(({ info, score, rel, relTone }) => {
    const iso = isoOf(info.y, info.m, info.d);
    const future = iso > today;
    return {
      iso,
      d: info.d,
      score,
      level: levelOf(score),
      rel,
      relTone,
      good: info.than.good,
      future,
      answer: (fb[iso] ?? null) as Answer | null,
      answerable: answerable(iso, today),
      title: `${WEEKDAY[info.weekday]}, ${info.d}/${info.m}/${info.y}`,
      lunar: `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm · ${info.canChi.day}`,
      than: `${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}`,
    };
  });

  const answered = cells.filter((c) => c.answer);
  const count = (a: Answer, list = answered) => list.filter((c) => c.answer === a).length;
  const stats = {
    answered: answered.length,
    dung: count('dung'),
    motPhan: count('mot-phan'),
    chua: count('chua'),
    accuracy: rate(count('dung'), count('mot-phan'), answered.length),
    goodDays: cells.filter((c) => c.score >= GOOD_AT).length,
    carefulDays: cells.filter((c) => c.score <= CAREFUL_AT).length,
    xungDays: cells.filter((c) => c.rel === 'Xung tuổi').length,
  };

  const need = Math.max(0, MIN_ANSWERS - answered.length);
  const insights = need
    ? []
    : GROUPS.map((g) => {
        const list = answered.filter((c) => g.test(c));
        const pct = rate(count('dung', list), count('mot-phan', list), list.length);
        return { key: g.key, label: g.label, total: list.length, dung: count('dung', list), pct };
      })
        .filter((g) => g.total >= 2)
        .map((g) => ({
          ...g,
          text: `${g.label}: ${g.dung}/${g.total} ngày bạn thấy đúng${g.pct >= 70 ? ' — khá khớp với bạn.' : g.pct <= 40 ? ' — ít khớp, nên tham khảo nhẹ.' : '.'}`,
        }));

  // Ngày đáng chú ý tháng sau (theo tuổi).
  const nextDays = personalDays(monthDays(ny, nm), b.yearChi, b.solar.day, b.solar.month);
  const pick = (p: (typeof nextDays)[number]) => ({
    iso: isoOf(p.info.y, p.info.m, p.info.d),
    label: `${WEEKDAY[p.info.weekday]} ${p.info.d}/${p.info.m}`,
    score: p.score,
    note: p.rel === 'Bình hòa' || p.rel === 'Trùng tuổi' ? (p.info.than.good ? `Hoàng đạo ${p.info.than.name}` : p.info.than.name) : p.rel,
  });
  const nextGood = nextDays.filter((p) => p.relTone !== 'bad').sort((a, b2) => b2.score - a.score || a.info.d - b2.info.d).slice(0, 3).sort((a, b2) => a.info.d - b2.info.d).map(pick);
  const nextBad = nextDays.filter((p) => p.rel === 'Xung tuổi').map(pick);

  const avg = Math.round(cells.reduce((s, c) => s + c.score, 0) / cells.length);
  const aiAsk =
    `Nhận xét tháng ${mo}/${y} của tôi (tuổi ${b.canChi.year}): điểm vận trung bình ${avg}/100, ${stats.goodDays} ngày tốt, ${stats.carefulDays} ngày cần cẩn trọng, ${stats.xungDays} ngày xung tuổi.` +
    (answered.length ? ` Tôi đã đánh giá ${answered.length} ngày: ${stats.dung} đúng, ${stats.motPhan} một phần, ${stats.chua} chưa đúng.` : '') +
    (insights.length ? ' ' + insights.map((i) => `${i.label}: ${i.dung}/${i.total} đúng.`).join(' ') : '') +
    ` Tháng tới tôi nên chú ý điều gì?`;

  return {
    ...base,
    needProfile: false as const,
    profileName: profile.name || 'Bạn',
    tuoi: `Tuổi ${b.canChi.year} (${CHI[b.yearChi]})`,
    // Ô trống đầu lịch: tuần bắt đầu thứ hai.
    lead: (scored[0].info.weekday + 6) % 7,
    goodAt: GOOD_AT,
    carefulAt: CAREFUL_AT,
    avg,
    cells,
    stats,
    need,
    minAnswers: MIN_ANSWERS,
    insights,
    nextTitle: `Tháng ${nm}/${ny}`,
    nextGood,
    nextBad,
    answerLabels: ANSWER_LABEL,
    aiAsk,
  };
}

export type TongKetData = ReturnType<typeof tongKet>;
