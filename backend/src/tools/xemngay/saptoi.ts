// "Sắp tới" ở trang chủ (như trang gốc): vài mốc ngày đáng chú ý trong tháng tới theo tuổi
// (rằm / mùng một, ngày đẹp với tuổi, ngày xung tuổi) cùng các việc người dùng tự thêm, kèm xem ngày cho việc đó.
// Việc tự thêm lưu trên máy người dùng và gửi lên qua `extra.events` (giống đếm ngược); backend tự kiểm tra.
import { CHI, GIO_RANGES } from '../../engine/constants';
import { resolveBirth } from '../../engine/birth';
import { profileToBirthInput } from '../../lib/profile';
import { ToolInputError, type ToolReq } from '../types';
import { nowVN } from '../bazi/view';
import { dayInfo, personalDays, scoreDay, type DayInfo } from './engine';

const WD = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
const LUNAR_MONTH = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];
/** Số ngày nhìn tới để tìm mốc. */
const HORIZON = 30;
/** Tối đa việc tự thêm được nhận. */
export const MAX_EVENTS = 20;
const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

export type Tone = 'g' | 'y' | 'r';
export interface UpcomingItem {
  date: string;
  day: number;
  weekday: string;
  tone: Tone;
  title: string;
  note: string;
  /** Có khi là việc người dùng tự thêm. */
  eventId?: string;
  /** "Hôm nay." / "Ngày mai." / "Còn 5 ngày." cho việc tự thêm. */
  remind?: string;
}

interface Ymd { d: number; m: number; y: number }
const iso = (x: Ymd) => `${x.y}-${pad(x.m)}-${pad(x.d)}`;
const utc = (x: Ymd) => Date.UTC(x.y, x.m - 1, x.d);
const fromUtc = (t: number): Ymd => {
  const dt = new Date(t);
  return { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y: dt.getUTCFullYear() };
};

function parseIso(s: unknown): Ymd | null {
  const mt = typeof s === 'string' ? s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/) : null;
  if (!mt) return null;
  const x = { y: +mt[1], m: +mt[2], d: +mt[3] };
  const back = fromUtc(utc(x));
  return back.d === x.d && back.m === x.m && x.y >= 1900 && x.y <= 2199 ? x : null;
}

function today(req: ToolReq): Ymd {
  const tu = req.q.get('tu');
  if (tu) {
    const x = parseIso(tu);
    if (!x) throw new ToolInputError('Ngày bắt đầu không hợp lệ.');
    return x;
  }
  const n = nowVN();
  return { d: n.day, m: n.month, y: n.year };
}

function birthOf(req: ToolReq) {
  try {
    const input = req.input ?? (req.profile ? profileToBirthInput(req.profile) : null);
    return input ? resolveBirth(input) : null;
  } catch {
    return null;
  }
}

type Birth = NonNullable<ReturnType<typeof birthOf>>;

/** Chấm một ngày theo tuổi (hoặc ngày chung khi chưa có ngày sinh). */
function rate(info: DayInfo, birth: Birth | null) {
  if (!birth) return { info, score: scoreDay(info, 'moi-viec').score, rel: 'Bình hòa' };
  const p = personalDays([info], birth.yearChi, birth.solar.day, birth.solar.month)[0];
  return { info, score: p.score, rel: p.rel };
}

const lunarTitle = (info: DayInfo) =>
  `${info.lunar.day === 1 ? 'Mùng một' : 'Rằm'} tháng ${LUNAR_MONTH[info.lunar.month - 1]}${info.lunar.leap ? ' nhuận' : ''}`;

export interface EventIn { id: string; title: string; date: string }

/** Việc tự thêm hợp lệ, bỏ phần thừa. */
export function sanitizeEvents(raw: unknown): EventIn[] {
  if (!Array.isArray(raw)) return [];
  const out: EventIn[] = [];
  for (const e of raw.slice(0, MAX_EVENTS)) {
    const o = (e ?? {}) as Record<string, unknown>;
    const title = String(o.title ?? '').trim().slice(0, 160);
    const id = String(o.id ?? '').slice(0, 40);
    if (!title || !id || !parseIso(o.date)) continue;
    out.push({ id, title, date: iso(parseIso(o.date)!) });
  }
  return out;
}

export interface Verdict {
  date: string;
  /** "Thứ tư 9/12" */
  label: string;
  verdict: 'good' | 'mid' | 'bad';
  verdictLabel: string;
  canChi: string;
  lunar: string;
  reasons: string[];
  hours: { chi: string; range: string }[];
}

const VERDICT_LABEL = { good: 'Ngày tốt cho việc này', mid: 'Ngày tạm được', bad: 'Ngày nên tránh' } as const;
const WEEKDAY_FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

function verdictOf(x: Ymd, birth: Birth | null): Verdict {
  const r = rate(dayInfo(x.d, x.m, x.y), birth);
  const { info } = r;
  const xung = r.rel === 'Xung tuổi';
  const v: Verdict['verdict'] = xung || r.score < 48 ? 'bad' : r.score >= 68 && info.than.good ? 'good' : 'mid';
  const tuoi = birth ? CHI[birth.yearChi] : '';
  const reasons = [
    `${info.than.good ? 'hoàng đạo' : 'hắc đạo'} (${info.than.name})`,
    birth && r.rel !== 'Bình hòa'
      ? r.rel === 'Trùng tuổi' ? `trùng chi tuổi ${tuoi}` : r.rel === 'Xung tuổi' ? `xung tuổi ${tuoi}` : `${r.rel.toLowerCase()} với tuổi ${tuoi}`
      : '',
    ...info.flags.map((f) => `phạm ${f}`),
    `trực ${info.truc.name}`,
  ].filter(Boolean);
  return {
    date: iso(x),
    label: `${WEEKDAY_FULL[info.weekday]} ${x.d}/${x.m}`,
    verdict: v,
    verdictLabel: VERDICT_LABEL[v],
    canChi: info.canChi.day,
    lunar: `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm lịch`,
    reasons: reasons.map((t, i) => (i === 0 ? t.charAt(0).toUpperCase() + t.slice(1) : t)),
    hours: info.gioHoangDao.filter((c) => c >= 3 && c <= 10).slice(0, 2).map((c) => ({ chi: CHI[c], range: GIO_RANGES[c] })),
  };
}

/** Ngày tốt hơn gần đó (±5 ngày, không trước hôm nay): hoàng đạo, không xung tuổi, điểm cao hơn. */
function alternative(x: Ymd, from: Ymd, birth: Birth | null, base: number) {
  let best: { date: string; label: string; canChi: string; score: number; dist: number } | null = null;
  for (let k = -5; k <= 5; k++) {
    if (!k) continue;
    const t = utc(x) + k * DAY;
    if (t < utc(from)) continue;
    const y = fromUtc(t);
    const r = rate(dayInfo(y.d, y.m, y.y), birth);
    if (!r.info.than.good || r.rel === 'Xung tuổi' || r.score < 68 || r.score <= base) continue;
    const cand = { date: iso(y), label: `${y.d}/${y.m}`, canChi: r.info.canChi.day, score: r.score, dist: Math.abs(k) };
    if (!best || cand.dist < best.dist || (cand.dist === best.dist && cand.score > best.score)) best = cand;
  }
  return best && { date: best.date, label: best.label, canChi: best.canChi };
}

export function sapToi(req: ToolReq) {
  const from = today(req);
  const birth = birthOf(req);
  const tuoi = birth ? CHI[birth.yearChi] : null;
  const items: UpcomingItem[] = [];
  const base = (x: Ymd, info: DayInfo) => ({ date: iso(x), day: x.d, weekday: WD[info.weekday] });

  // Mốc tự động: từ ngày mai, mỗi loại lấy ngày gần nhất.
  let lunarDone = false, goodDone = !birth, badDone = !birth;
  for (let k = 1; k <= HORIZON && !(lunarDone && goodDone && badDone); k++) {
    const x = fromUtc(utc(from) + k * DAY);
    const info = dayInfo(x.d, x.m, x.y);
    if (!lunarDone && (info.lunar.day === 1 || info.lunar.day === 15)) {
      items.push({ ...base(x, info), tone: 'y', title: lunarTitle(info), note: `Ngày ${info.canChi.day}.` });
      lunarDone = true;
    }
    if (!birth) continue;
    const r = rate(info, birth);
    if (!goodDone && info.than.good && (r.rel === 'Tam hợp' || r.rel === 'Lục hợp') && !info.flags.length) {
      items.push({ ...base(x, info), tone: 'g', title: `Ngày ${info.canChi.day}`, note: `Hoàng đạo, ${r.rel.toLowerCase()} với tuổi ${tuoi}. Hợp khởi sự việc mới.` });
      goodDone = true;
    }
    if (!badDone && r.rel === 'Xung tuổi') {
      items.push({ ...base(x, info), tone: 'r', title: `Ngày ${info.canChi.day}`, note: `${CHI[info.dayChi]} xung tuổi ${tuoi}. Tránh việc lớn, đi xa.` });
      badDone = true;
    }
  }

  // Việc tự thêm (từ hôm nay trở đi).
  for (const e of sanitizeEvents(req.extra.events)) {
    const x = parseIso(e.date)!;
    const left = Math.round((utc(x) - utc(from)) / DAY);
    if (left < 0) continue;
    const v = verdictOf(x, birth);
    const info = dayInfo(x.d, x.m, x.y);
    items.push({
      ...base(x, info),
      tone: v.verdict === 'good' ? 'g' : v.verdict === 'bad' ? 'r' : 'y',
      title: e.title,
      note: `${v.verdictLabel}, ngày ${v.canChi}.`,
      eventId: e.id,
      remind: left === 0 ? 'Hôm nay.' : left === 1 ? 'Ngày mai.' : `Còn ${left} ngày.`,
    });
  }
  items.sort((a, b) => a.date.localeCompare(b.date) || (a.eventId ? -1 : 1));

  // Xem ngày cho việc sắp thêm: ?xem=YYYY-MM-DD
  let check: { verdict: Verdict; alt: ReturnType<typeof alternative> } | null = null;
  const xem = req.q.get('xem');
  if (xem) {
    const x = parseIso(xem);
    if (!x || utc(x) < utc(from)) throw new ToolInputError('Bạn chọn một ngày từ hôm nay trở đi nhé.');
    if (utc(x) - utc(from) > 3 * 366 * DAY) throw new ToolInputError('Chỉ xem được ngày trong 3 năm tới.');
    const v = verdictOf(x, birth);
    const score = rate(dayInfo(x.d, x.m, x.y), birth).score;
    check = { verdict: v, alt: v.verdict === 'good' ? null : alternative(x, from, birth, score) };
  }

  return {
    title: tuoi && birth ? `Sắp tới · tuổi ${birth.canChi.year}` : 'Sắp tới',
    hasBirth: !!birth,
    today: iso(from),
    items: items.slice(0, 8),
    check,
  };
}

export function sapToiContext(r: ReturnType<typeof sapToi>): string {
  return [`${r.title}:`, ...r.items.map((i) => `- ${i.date}: ${i.title}${i.eventId ? ' (việc của người dùng)' : ''}. ${i.note}`)].join('\n');
}
