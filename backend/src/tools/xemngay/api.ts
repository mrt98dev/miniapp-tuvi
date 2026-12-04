// API Xem ngày tốt xấu (theo việc) và Lịch vận trình cá nhân. Mọi phép tính lịch ở đây.
import { CHI, CON_GIAP, GIO_RANGES } from '../../engine/constants';
import { resolveBirth } from '../../engine/birth';
import { profileToBirthInput } from '../../lib/profile';
import { handler, needInput, qInt, ToolInputError, type ToolReq } from '../types';
import { ZODIAC_EMOJI } from '../congiap/engine';
import { CYCLE_INFO } from '../thansohoc/data';
import { nowVN } from '../bazi/view';
import { sapToi, sapToiContext } from './saptoi';
import {
  LEVEL_LABEL, PURPOSES, WEEKDAY, bestDays, dayInfo, daySummary, flagText, isXung, levelOf, monthDays, personalDays, purposeLabel, scoreDay,
  type DayInfo, type Purpose,
} from './engine';

type Tone = 'good' | 'mid' | 'bad' | '';
const pad = (n: number) => String(n).padStart(2, '0');

/** Một ô trong lưới tháng, đã tính sẵn lớp màu. */
export interface Cell {
  d: number;
  cls: string;
  /** Ngày âm hiển thị (ngày mùng 1 kèm tháng). */
  lunar: string;
  aria: string;
  /** Chấm hoàng đạo. */
  dot: boolean;
  /** Số ngày cá nhân (lịch vận trình). */
  num: number | null;
}

export interface MonthView {
  y: number;
  m: number;
  title: string;
  /** Tham số tháng trước / sau (dạng Y-M). */
  prev: string;
  next: string;
  /** Số ô trống đầu lưới (thứ hai đầu tuần). */
  lead: number;
  isThisMonth: boolean;
  /** Ngày hôm nay nếu đang xem tháng hiện tại. */
  today: number | null;
}

export interface DayDetailData {
  sub: string;
  score: number;
  scoreLabel: string;
  pills: { label: string; tone: Tone }[];
  xungNote: string | null;
  rows: { th: string; td: string }[];
  hours: { name: string; range: string }[];
  nen: string[];
  kieng: string[];
  pros: string[];
  cons: string[];
  flagTexts: string[];
}

function parseMonth(s: string | null): [number, number] {
  const now = new Date();
  const m = s?.match(/^(\d{4})-(\d{1,2})$/);
  if (m) {
    const [y, mo] = [Number(m[1]), Number(m[2])];
    if (y >= 1800 && y < 2200 && mo >= 1 && mo <= 12) return [y, mo];
  }
  if (s) throw new ToolInputError('Tháng không hợp lệ.');
  return [now.getFullYear(), now.getMonth() + 1];
}

function monthView(y: number, m: number, days: DayInfo[]): MonthView {
  const now = new Date();
  const isThisMonth = y === now.getFullYear() && m === now.getMonth() + 1;
  const shift = (delta: number) => {
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${dt.getMonth() + 1}`;
  };
  return {
    y, m, title: `Tháng ${m}/${y}`, prev: shift(-1), next: shift(1),
    lead: (days[0].weekday + 6) % 7,
    isThisMonth,
    today: isThisMonth ? now.getDate() : null,
  };
}

const cellBase = (x: DayInfo) => ({
  d: x.d,
  lunar: x.lunar.day === 1 ? `${x.lunar.day}/${x.lunar.month}` : String(x.lunar.day),
  aria: `Ngày ${x.d}/${x.m}, âm lịch ${x.lunar.day}/${x.lunar.month}`,
});

/** Chi tiết một ngày (bottom sheet). */
export function dayDetail(info: DayInfo, purpose: Purpose, tuoiChi: number | null): DayDetailData {
  const sc = scoreDay(info, purpose);
  const lv = levelOf(sc.score);
  const xung = isXung(info, tuoiChi);
  const pills: { label: string; tone: Tone }[] = [
    { label: `${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} · ${info.than.name}`, tone: info.than.good ? 'good' : 'bad' },
    { label: `Trực ${info.truc.name}`, tone: '' },
    { label: `Sao ${info.sao.name}`, tone: info.sao.good ? 'good' : 'bad' },
    ...info.flags.map((f) => ({ label: f as string, tone: 'bad' as Tone })),
  ];
  if (xung) pills.push({ label: `Xung tuổi ${CHI[tuoiChi!]}`, tone: 'bad' });
  return {
    sub: `${WEEKDAY[info.weekday]} · Âm lịch ${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} năm ${info.canChi.year}`,
    score: sc.score,
    scoreLabel: `${LEVEL_LABEL[lv]} cho ${purposeLabel(purpose).toLowerCase()} · ${sc.score}/100`,
    pills,
    xungNote: xung ? `Ngày ${info.canChi.day} xung với tuổi ${CHI[tuoiChi!]} (${CON_GIAP[tuoiChi!]}) — nên tránh việc quan trọng.` : null,
    rows: [
      { th: 'Ngày', td: `${info.canChi.day} (${info.napAm})` },
      { th: 'Tháng', td: info.canChi.month },
      { th: 'Tiết khí', td: `${info.tietKhi.name}${info.tietKhi.starts ? ' (bắt đầu hôm nay)' : ''}` },
      { th: 'Nhị thập bát tú', td: `${info.sao.full} — ${info.sao.good ? 'cát tú' : 'hung tú'}` },
      { th: 'Tuổi xung', td: `${CHI[info.xungChi]} (${CON_GIAP[info.xungChi]})` },
      { th: 'Hướng', td: `Hỷ thần ${info.hyThan} · Tài thần ${info.taiThan}` },
    ],
    hours: info.gioHoangDao.map((c) => ({ name: CHI[c], range: GIO_RANGES[c] })),
    nen: info.nen,
    kieng: info.kieng,
    pros: sc.pros,
    cons: sc.cons,
    flagTexts: info.flags.map(flagText),
  };
}

const dayTitle = (x: DayInfo) => `${WEEKDAY[x.weekday]}, ${x.d}/${x.m}/${x.y}`;

function profileChi(req: ToolReq): number | null {
  if (!req.profile) return null;
  try {
    return resolveBirth(profileToBirthInput(req.profile)).yearChi;
  } catch {
    return null;
  }
}

// ---------------- Xem ngày theo việc ----------------
function xemNgay(preset: Purpose, req: ToolReq) {
  const q = req.q;
  const [y, m] = parseMonth(q.get('m'));
  const v = q.get('v');
  const purpose = (PURPOSES.some((p) => p.id === v) ? v : preset) as Purpose;
  const t = q.has('t') ? (qInt(q, 't', -1, 11) ?? -1) : (profileChi(req) ?? -1);
  const tuoiChi = t >= 0 ? t : null;
  const ng = qInt(q, 'ng', 1, 31);

  const days = monthDays(y, m);
  const view = monthView(y, m, days);
  const best = bestDays(days, purpose, tuoiChi, view.isThisMonth ? view.today! : 1);
  const sel = ng !== undefined ? days.find((d) => d.d === ng) : undefined;
  const pl = purposeLabel(purpose);

  return {
    purposes: PURPOSES,
    purpose,
    purposeLabel: pl,
    tuoiChi,
    tuoiOptions: CHI.map((c, i) => ({ value: i, label: `${ZODIAC_EMOJI[i]} ${c} (${CON_GIAP[i]})` })),
    month: view,
    cells: days.map((x): Cell => ({
      ...cellBase(x),
      cls: isXung(x, tuoiChi) ? 'xung' : levelOf(scoreDay(x, purpose).score),
      dot: x.than.good,
      num: null,
    })),
    bestTitle: `Ngày đẹp nhất cho ${pl.toLowerCase()} ${view.isThisMonth ? 'còn lại trong tháng' : `tháng ${m}`}`,
    best: best.map(({ info, score, pros }) => ({
      d: info.d,
      dm: `${info.d}/${info.m}`,
      weekday: WEEKDAY[info.weekday],
      line1: `Âm ${info.lunar.day}/${info.lunar.month} · ${info.canChi.day} · trực ${info.truc.name}`,
      line2: pros.slice(0, 2).join(' · '),
      score,
    })),
    selected: sel
      ? { d: sel.d, title: dayTitle(sel), iso: `${y}-${pad(m)}-${pad(sel.d)}`, detail: dayDetail(sel, purpose, tuoiChi), summary: daySummary(sel, purpose) }
      : null,
    /** Tóm tắt các ngày đẹp cho AI. */
    bestSummary: best.map((b) => daySummary(b.info, purpose)),
  };
}

type XemNgayOut = ReturnType<typeof xemNgay>;

function xemNgayContext(r: XemNgayOut): string {
  return [
    `Việc cần chọn ngày: ${r.purposeLabel}. Tháng ${r.month.m}/${r.month.y}.`,
    r.tuoiChi !== null ? `Tuổi người xem: ${CHI[r.tuoiChi]} (${CON_GIAP[r.tuoiChi]}); đã loại các ngày xung tuổi.` : 'Chưa chọn tuổi.',
    r.bestSummary.length
      ? 'Các ngày đẹp nhất:\n' + r.bestSummary.join('\n---\n')
      : 'Không có ngày nào đạt mức tốt trong phần còn lại của tháng.',
    r.selected ? `Ngày người dùng đang xem:\n${r.selected.summary}` : '',
  ].filter(Boolean).join('\n\n');
}

const xn = (p: Purpose) => handler({ run: (req) => xemNgay(p, req), context: (r) => xemNgayContext(r) });

// ---------------- Lịch vận trình ----------------
function personal(req: ToolReq) {
  const input = needInput(req);
  let b;
  try {
    b = resolveBirth(input);
  } catch (e) {
    throw new ToolInputError((e as Error).message);
  }
  const [y, m] = parseMonth(req.q.get('th'));
  const days = monthDays(y, m);
  const list = personalDays(days, b.yearChi, b.solar.day, b.solar.month);
  return { b, y, m, days, list };
}

function lichVanTrinh(req: ToolReq) {
  const { b, y, m, days, list } = personal(req);
  const good = list.filter((x) => x.score >= 68 && x.relTone !== 'bad').sort((a, c) => c.score - a.score).slice(0, 6);
  const bad = list.filter((x) => x.relTone === 'bad' || x.score < 40);
  return {
    title: `Lịch vận trình tháng ${m}/${y}`,
    tuoi: `Tuổi ${b.canChi.year} (${CON_GIAP[b.yearChi]})`,
    month: monthView(y, m, days),
    cells: list.map((p): Cell => ({
      ...cellBase(p.info),
      cls: p.rel === 'Xung tuổi' ? 'xung' : levelOf(p.score),
      dot: false,
      num: p.number,
    })),
    good: good.map((x) => ({
      d: x.info.d,
      dm: `${x.info.d}/${x.info.m}`,
      weekday: WEEKDAY[x.info.weekday],
      line1: `${x.info.canChi.day} · ${x.rel} · ngày số ${x.number}`,
      line2: CYCLE_INFO[x.number]?.title ?? '',
      score: x.score,
    })),
    bad: bad.map((x) => ({ d: x.info.d, label: `${x.info.d}/${x.info.m} · ${x.rel === 'Bình hòa' ? 'ngày xấu' : x.rel}`, score: x.score })),
  };
}

function lichNgay(req: ToolReq) {
  const { b, list } = personal(req);
  const ng = qInt(req.q, 'ng', 1, 31);
  const p = ng !== undefined ? list.find((x) => x.info.d === ng) : undefined;
  if (!p) throw new ToolInputError('Ngày không hợp lệ.');
  const cyc = CYCLE_INFO[p.number];
  return {
    d: p.info.d,
    title: dayTitle(p.info),
    pills: [
      { label: `${p.rel} với tuổi ${CHI[b.yearChi]}`, tone: p.relTone as Tone },
      { label: `Ngày cá nhân ${p.number}`, tone: '' as Tone },
      { label: `Điểm ${p.score}/100`, tone: levelOf(p.score) as Tone },
    ],
    cycle: cyc ? { number: p.number, title: cyc.title, theme: cyc.theme } : null,
    detail: dayDetail(p.info, 'moi-viec', b.yearChi),
  };
}


// ---------------- Vận 7 ngày (trang chủ) ----------------
const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const GOOD_AT = 68;
const CAREFUL_AT = 48;
/** "Ngọ 11–13h" cho một canh giờ. */
/** Viết thường chữ đầu để nối thành câu ("cưới hỏi, đi xa"). */
const lowerFirst = (t: string) => t.charAt(0).toLocaleLowerCase('vi') + t.slice(1);
const gioNgan = (c: number) => `${CHI[c]} ${(2 * c + 23) % 24}–${(2 * c + 1) % 24}h`;

function verdict(score: number, rel: string | null): string {
  if (rel === 'Xung tuổi') return 'Ngày xung tuổi — giữ nhịp chậm, hoãn quyết định lớn và đi xa.';
  if (score >= 80) return 'Ngày rất thuận — thời điểm tốt để khởi sự việc quan trọng.';
  if (score >= GOOD_AT) return 'Ngày thuận lợi, có thể chủ động xúc tiến việc đang ấp ủ.';
  if (score >= CAREFUL_AT) return 'Ngày bình ổn, hợp với việc thường nhật và chuẩn bị.';
  return 'Ngày kém thuận — làm chắc từng việc nhỏ, chưa nên mở việc lớn.';
}

function startDate(req: ToolReq): { d: number; m: number; y: number } {
  const tu = req.q.get('tu');
  if (tu) {
    const mt = tu.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    const dt = mt && new Date(Date.UTC(+mt[1], +mt[2] - 1, +mt[3]));
    if (!dt || dt.getUTCDate() !== +mt![3] || +mt![1] < 1800 || +mt![1] > 2199) throw new ToolInputError('Ngày bắt đầu không hợp lệ.');
    return { d: +mt![3], m: +mt![2], y: +mt![1] };
  }
  const n = nowVN();
  return { d: n.day, m: n.month, y: n.year };
}

function van7Ngay(req: ToolReq) {
  const start = startDate(req);
  const base = Date.UTC(start.y, start.m - 1, start.d);
  const infos = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(base + i * 86_400_000);
    return dayInfo(dt.getUTCDate(), dt.getUTCMonth() + 1, dt.getUTCFullYear());
  });
  // Ngày sinh: ưu tiên query của trang, sau đó hồ sơ đang chọn.
  let birth: ReturnType<typeof resolveBirth> | null = null;
  try {
    const input = req.input ?? (req.profile ? profileToBirthInput(req.profile) : null);
    if (input) birth = resolveBirth(input);
  } catch { birth = null; }
  const scored = birth
    ? personalDays(infos, birth.yearChi, birth.solar.day, birth.solar.month).map((p) => ({ info: p.info, score: p.score, rel: p.rel as string | null, relTone: p.relTone as Tone }))
    : infos.map((info) => ({ info, score: scoreDay(info, 'moi-viec').score, rel: null as string | null, relTone: '' as Tone }));

  const best = scored.reduce((b, x, i) => (x.score > scored[b].score ? i : b), 0);
  const days = scored.map(({ info, score, rel, relTone }, i) => ({
    iso: `${info.y}-${pad(info.m)}-${pad(info.d)}`,
    d: info.d,
    dm: `${info.d}/${info.m}`,
    short: i === 0 ? 'Nay' : WD_SHORT[info.weekday],
    title: i === 0 ? `Hôm nay, ${info.d}/${info.m}` : `${WEEKDAY[info.weekday]} ${info.d}/${info.m}`,
    lunar: `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''} âm · ${info.canChi.day}`,
    score,
    level: levelOf(score),
    verdict: verdict(score, rel),
    rel: rel && birth ? { label: rel === 'Trùng tuổi' ? `Trùng chi tuổi ${CHI[birth.yearChi]}` : `${rel} với tuổi ${CHI[birth.yearChi]}`, tone: relTone } : null,
    than: `${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}`,
    // Ưu tiên giờ hoàng đạo ban ngày (Mão–Tuất, 5h–21h), thiếu mới lấy giờ đêm.
    hours: [...info.gioHoangDao.filter((c) => c >= 3 && c <= 10), ...info.gioHoangDao.filter((c) => c < 3 || c > 10)].slice(0, 3).map(gioNgan).join(' · '),
    nen: info.nen.map(lowerFirst),
    kieng: info.kieng.map(lowerFirst),
  }));
  return {
    personal: !!birth,
    tuoi: birth ? `Tuổi ${birth.canChi.year}` : null,
    goodAt: GOOD_AT,
    carefulAt: CAREFUL_AT,
    best,
    bestLabel: `Đẹp nhất ${days[best].dm}`,
    days,
    aria: 'Điểm vận 7 ngày: ' + days.map((x, i) => `${i === 0 ? 'hôm nay' : x.dm} ${x.score}`).join(', '),
  };
}

export const handlers = {
  'sap-toi': handler({ run: sapToi, context: sapToiContext }),
  'van-7-ngay': handler({
    run: van7Ngay,
    context: (r) =>
      [
        `Vận 7 ngày tới${r.tuoi ? ` (${r.tuoi})` : ' (chưa có hồ sơ, chấm theo ngày chung)'}. Ngày đẹp nhất: ${r.days[r.best].title}.`,
        ...r.days.map((x) => `- ${x.title} (${x.lunar}): ${x.score}/100, ${x.than}${x.rel ? `, ${x.rel.label}` : ''}. Giờ tốt: ${x.hours}. Nên: ${x.nen.join(', ')}. Tránh: ${x.kieng.join(', ')}.`),
      ].join('\n'),
  }),
  'xem-ngay': xn('moi-viec'),
  'xem-ngay-cuoi-hoi': xn('cuoi-hoi'),
  'xem-ngay-khai-truong': xn('khai-truong'),
  'xem-ngay-xuat-hanh': xn('xuat-hanh'),
  'xem-ngay-nhap-trach': xn('nhap-trach'),
  'lich-van-trinh': handler({
    run: lichVanTrinh,
    context: (r) =>
      [
        `${r.title}. ${r.tuoi}.`,
        r.good.length ? 'Ngày hợp với tuổi:\n' + r.good.map((x) => `- ${x.weekday} ${x.dm}: ${x.line1}${x.line2 ? ` (${x.line2})` : ''}, điểm ${x.score}/100`).join('\n') : 'Tháng này không có ngày nổi bật.',
        r.bad.length ? 'Ngày nên thận trọng: ' + r.bad.map((x) => `${x.label} (điểm ${x.score})`).join(', ') + '.' : '',
      ].filter(Boolean).join('\n\n'),
  }),
  'lich-van-trinh.ngay': handler({
    run: lichNgay,
    context: (r) =>
      [
        r.title,
        r.pills.map((p) => p.label).join(' · '),
        r.cycle ? `Ngày số ${r.cycle.number} — ${r.cycle.title}: ${r.cycle.theme}` : '',
        r.detail.sub,
        r.detail.rows.map((x) => `${x.th}: ${x.td}`).join('; '),
        `Nên: ${r.detail.nen.join(', ')}. Kiêng: ${r.detail.kieng.join(', ')}.`,
      ].filter(Boolean).join('\n'),
  }),
};
