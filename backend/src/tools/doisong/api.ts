// API Đời sống: giải mộng (tra từ điển, khớp lời kể), văn khấn, đếm ngược ngày lễ / sinh nhật / sự kiện riêng.
import type { Profile } from '../../lib/profile';
import { handler, qInt, ToolInputError, type ToolReq } from '../types';
import { birthdayEvents, customToEvent, daysUntil, holidayEvents, type CountEvent, type CustomEvent } from './countdown';
import { DREAM_CATS, dreamPrompt, matchDreams, searchDreams, type Dream, type DreamCat } from './dreams';
import { KHAN_CATS, VAN_KHAN, searchVanKhan, type KhanCat } from './vankhan-data';

// ---------- Giải mộng ----------
const dreamOut = (d: Dream) => ({ key: d.key, title: `Mơ thấy ${d.key.toLowerCase()}`, meaning: d.meaning, numbers: d.numbers });

const asDreamCat = (s: string | null): DreamCat | undefined => DREAM_CATS.find(([id]) => id === s)?.[0];

/** q: tim (từ khóa), loai (nhóm), n (số mục hiển thị, mặc định 30). */
function dreamSearch(req: ToolReq) {
  const tim = (req.q.get('tim') ?? '').slice(0, 100);
  const cat = asDreamCat(req.q.get('loai'));
  const limit = qInt(req.q, 'n', 1, 1000) ?? 30;
  const all = searchDreams(tim, cat);
  return {
    query: tim,
    cat: cat ?? null,
    cats: DREAM_CATS.map(([id, label]) => ({ id, label })),
    total: all.length,
    items: all.slice(0, limit).map(dreamOut),
    /** Số mục còn lại chưa hiện. */
    more: Math.max(0, all.length - limit),
  };
}

/** q: mo (lời kể giấc mơ). */
function dreamStory(req: ToolReq) {
  const story = (req.q.get('mo') ?? '').trim().slice(0, 1500);
  if (story.length < 5) throw new ToolInputError('Hãy kể giấc mơ dài hơn một chút.');
  const matched = matchDreams(story);
  return { story, matched: matched.map(dreamOut), prompt: dreamPrompt(matched) };
}

// ---------- Văn khấn ----------
const asKhanCat = (s: string | null): KhanCat | undefined => KHAN_CATS.find(([id]) => id === s)?.[0];

/** q: tim (từ khóa), loai (nhóm). Trả danh sách đã gom theo nhóm. */
function khanList(req: ToolReq) {
  const tim = (req.q.get('tim') ?? '').slice(0, 100);
  const cat = asKhanCat(req.q.get('loai'));
  const list = searchVanKhan(tim, cat);
  return {
    cat: cat ?? null,
    cats: KHAN_CATS.map(([id, label]) => ({ id, label })),
    total: list.length,
    groups: KHAN_CATS.map(([id, label]) => ({
      id,
      label,
      items: list.filter((v) => v.cat === id).map((v) => ({ id: v.id, title: v.title, when: v.when })),
    })).filter((g) => g.items.length > 0),
  };
}

/** q: bai (mã bài văn khấn). */
function khanOne(req: ToolReq) {
  const v = VAN_KHAN.find((x) => x.id === req.q.get('bai'));
  if (!v) throw new ToolInputError('Không tìm thấy bài văn khấn.');
  return { id: v.id, title: v.title, when: v.when, offerings: v.offerings, text: v.text };
}

// ---------- Đếm ngược ----------
const WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const fmtDate = (d: Date) => `${WEEKDAY[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

const eventOut = (e: CountEvent, now: Date) => ({
  id: e.id,
  name: e.name,
  icon: e.icon,
  /** Thời điểm 0 giờ ngày sự kiện (giờ Việt Nam), dạng ISO. */
  at: e.date.toISOString(),
  dateText: fmtDate(e.date),
  note: e.note,
  /** Số ngày lịch còn lại (0 = hôm nay, âm = đã qua). */
  days: daysUntil(e.date, now),
});

export type CountdownEvent = ReturnType<typeof eventOut>;

const MAX_CUSTOM = 100;

/** Kiểm tra danh sách sự kiện tự thêm do client gửi (extra.custom); bỏ qua mục sai. */
export function sanitizeCustom(v: unknown): CustomEvent[] {
  if (!Array.isArray(v)) return [];
  const out: CustomEvent[] = [];
  for (const x of v.slice(0, MAX_CUSTOM)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id.slice(0, 64) : '';
    const name = typeof o.name === 'string' ? o.name.trim().slice(0, 60) : '';
    const calendar = o.calendar === 'lunar' ? 'lunar' : o.calendar === 'solar' ? 'solar' : null;
    const day = Number(o.day), month = Number(o.month);
    if (!id || !name || !calendar || !Number.isInteger(day) || !Number.isInteger(month)) continue;
    if (month < 1 || month > 12 || day < 1 || day > (calendar === 'lunar' ? 30 : 31)) continue;
    const c: CustomEvent = { id, name, calendar, day, month };
    if (calendar === 'solar' && o.year !== undefined && o.year !== null) {
      const year = Number(o.year);
      if (!Number.isInteger(year) || year < 1900 || year > 2200) continue;
      c.year = year;
    }
    out.push(c);
  }
  return out;
}

function birthdaysOf(req: ToolReq, now: Date) {
  // Hồ sơ đang dùng trước, rồi đến người thân.
  const list: Profile[] = [];
  if (req.profile) list.push(req.profile);
  for (const p of req.profiles) if (!list.some((x) => x.id === p.id)) list.push(p);
  return list.flatMap((p) => {
    try {
      return birthdayEvents(p, now);
    } catch {
      return []; // hồ sơ lỗi
    }
  });
}

function countdown(req: ToolReq) {
  const now = new Date();
  const holidays = holidayEvents(now);
  const tet = holidays.find((h) => h.id === 'tet')!;
  const hasProfile = !!req.profile || req.profiles.length > 0;
  const custom = sanitizeCustom(req.extra.custom)
    .flatMap((c) => {
      try {
        return [customToEvent(c, now)];
      } catch {
        return [];
      }
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return {
    today: now.toISOString(),
    tet: eventOut(tet, now),
    hasProfile,
    birthdays: birthdaysOf(req, now).map((e) => eventOut(e, now)),
    custom: custom.map((e) => eventOut(e, now)),
    holidays: holidays.map((e) => eventOut(e, now)),
  };
}

const daysText = (e: CountdownEvent) => (e.days < 0 ? 'đã qua' : e.days === 0 ? 'hôm nay' : `còn ${e.days} ngày`);
const evLine = (e: CountdownEvent) => `- ${e.icon} ${e.name}: ${e.dateText} (${e.note}) — ${daysText(e)}`;

export const handlers = {
  'giai-mong': handler({
    run: dreamSearch,
    context: (r) =>
      [
        `Tra từ điển giải mộng${r.query ? ` với từ khóa "${r.query}"` : ''}: ${r.total} mục.`,
        ...r.items.slice(0, 30).map((d) => `- ${d.title}: ${d.meaning} (số: ${d.numbers.join(', ')})`),
      ].join('\n'),
  }),
  'giai-mong.mo': handler({ run: dreamStory, context: (r) => `Lời kể giấc mơ: "${r.story}"\n${r.prompt}` }),
  'van-khan': handler({
    run: khanList,
    context: (r) => r.groups.map((g) => `${g.label}: ${g.items.map((i) => i.title).join('; ')}`).join('\n'),
  }),
  'van-khan.bai': handler({
    run: khanOne,
    context: (r) => `Bài văn khấn: ${r.title}\nKhi nào: ${r.when}\nLễ vật: ${r.offerings}\n\n${r.text}`.slice(0, 6000),
  }),
  'dem-nguoc': handler({
    run: countdown,
    context: (r) =>
      [
        `Hôm nay: ${fmtDate(new Date(r.today))}.`,
        'Sinh nhật:',
        ...(r.birthdays.length ? r.birthdays.map(evLine) : ['- (chưa có hồ sơ)']),
        'Sự kiện riêng:',
        ...(r.custom.length ? r.custom.map(evLine) : ['- (chưa có)']),
        'Ngày lễ sắp tới:',
        ...r.holidays.map(evLine),
      ].join('\n'),
  }),
};
