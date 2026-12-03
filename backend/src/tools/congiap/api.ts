// API Tử vi theo con giáp (ngày / tuần / tháng / năm). Mọi phép tính lịch âm và chấm điểm ở đây.
import { CHI, CHI_HANH, CON_GIAP, GIO_RANGES } from '../../engine/constants';
import { canChiOfYear, chiOfYear } from '../../engine/birth';
import { currentLunarYear } from '../../engine/chart';
import { jdFromDate, jdToDate, lunarMonthLength, lunarToSolar, solarToLunar } from '../../engine/lunar';
import { handler, qInt, type ToolReq } from '../types';
import {
  LEVEL_TEXT, ZODIAC_EMOJI, dayPillar, dayScore, evaluate, exampleYears, gioHoangDao, hopTuoiHours, levelOf,
  monthPillar, pillarName, yearPillar, type Ky, type Pillar,
} from './engine';
import { SAO_INFO, batHan, saoChieuMenh, tamTai, thaiTue, tuoiMu, type Level } from '../vanhan/engine';

const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const pad = (n: number) => String(n).padStart(2, '0');
const isoOf = (jd: number) => {
  const [d, m, y] = jdToDate(jd);
  return `${y}-${pad(m)}-${pad(d)}`;
};
const dmy = (jd: number) => {
  const [d, m, y] = jdToDate(jd);
  return `${pad(d)}/${pad(m)}/${y}`;
};
const todayJd = () => {
  const n = new Date();
  return jdFromDate(n.getDate(), n.getMonth() + 1, n.getFullYear());
};
function parseJd(s: string | null): number {
  const m = s?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const dt = new Date(y, mo - 1, d);
    if (dt.getMonth() === mo - 1 && y > 1800 && y < 2200) return jdFromDate(d, mo, y);
  }
  return todayJd();
}
const dow = (jd: number) => (jd + 1) % 7; // 0 = Chủ nhật
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

type Tone = 'good' | 'mid' | 'bad';
/** Một nút điều hướng: các tham số cần đổi trên URL (null = xóa). */
type Patch = Record<string, string | null>;

export interface Nav {
  kind: 'year' | 'month' | 'day';
  title: string;
  sub: string;
  prev: Patch;
  next: Patch;
  prevLabel: string;
  nextLabel: string;
  /** Giá trị ô chọn ngày (YYYY-MM-DD) cho kiểu ngày/tuần. */
  iso: string;
  isToday: boolean;
}

function buildNav(ky: Ky, jd: number, viewYear: number): Nav {
  if (ky === 'nam') {
    return {
      kind: 'year', title: `Năm ${canChiOfYear(viewYear)}`, sub: `Âm lịch ${viewYear}`,
      prev: { y: String(viewYear - 1) }, next: { y: String(viewYear + 1) }, prevLabel: 'Năm trước', nextLabel: 'Năm sau',
      iso: isoOf(jd), isToday: true,
    };
  }
  const l = solarToLunar(...jdToDate(jd));
  if (ky === 'thang') {
    const first = jd - l.day + 1;
    const len = lunarMonthLength(l.month, l.year, l.leap) || 30;
    return {
      kind: 'month',
      title: `Tháng ${l.month}${l.leap ? ' nhuận' : ''} âm lịch · ${pillarName(monthPillar(l.month, l.year))}`,
      sub: `Năm ${canChiOfYear(l.year)} · ${dmy(first)} – ${dmy(first + len - 1)}`,
      prev: { d: isoOf(first - 1) }, next: { d: isoOf(first + len) }, prevLabel: 'Tháng trước', nextLabel: 'Tháng sau',
      iso: isoOf(jd), isToday: true,
    };
  }
  const step = ky === 'tuan' ? 7 : 1;
  const mon = jd - ((dow(jd) + 6) % 7);
  return {
    kind: 'day',
    title: '',
    sub: ky === 'tuan'
      ? `Tuần từ thứ Hai ${dmy(mon)} đến Chủ nhật ${dmy(mon + 6)}`
      : `${THU[dow(jd)]}, ngày ${l.day}/${l.month}${l.leap ? ' nhuận' : ''} âm lịch · ngày ${pillarName(dayPillar(jd))}, tháng ${pillarName(monthPillar(l.month, l.year))}, năm ${canChiOfYear(l.year)}`,
    prev: { d: isoOf(jd - step) }, next: { d: isoOf(jd + step) },
    prevLabel: ky === 'tuan' ? 'Tuần trước' : 'Ngày trước', nextLabel: ky === 'tuan' ? 'Tuần sau' : 'Ngày sau',
    iso: isoOf(jd), isToday: jd === todayJd(),
  };
}

function yearExtra(cg: number, year: number) {
  const tt = thaiTue(cg, chiOfYear(year));
  const tam = tamTai(cg, year);
  const births = exampleYears(cg, 1948, 2020).filter((y) => y < year);
  const pills: { label: string; tone: Tone }[] = [
    ...(tt.kinds.length ? tt.kinds.map((k) => ({ label: `${cap(k)} Thái Tuế`, tone: 'bad' as Tone })) : [{ label: 'Không phạm Thái Tuế', tone: 'good' as Tone }]),
    tam.pos !== null ? { label: `Tam Tai — ${tam.posLabel}`, tone: 'bad' } : { label: 'Không phạm Tam Tai', tone: 'good' },
  ];
  const tamText =
    `Tam Tai của tuổi ${CHI[cg]} rơi vào các năm ${tam.chis.map((c) => CHI[c]).join(', ')}. ` +
    (tam.pos !== null
      ? `Năm ${year} là ${tam.posLabel} của đợt ${tam.currentStart}–${(tam.currentStart ?? year) + 2}; nên làm việc chắc chắn, tránh khởi sự lớn khi chưa chuẩn bị kỹ.`
      : `Đợt Tam Tai tới bắt đầu từ năm ${tam.nextStart} (${canChiOfYear(tam.nextStart)}).`);
  const star = (a: number, g: 'nam' | 'nu') => {
    const s = saoChieuMenh(a, g);
    return { name: s.name, level: s.level as Level, han: batHan(a, g)?.name ?? '—' };
  };
  const sao = Object.values(SAO_INFO);
  return {
    year,
    pills,
    thaiTueText: tt.text,
    tamTaiText: tamText,
    rows: births.map((y) => {
      const a = tuoiMu(y, year);
      return { year: y, canChi: canChiOfYear(y), age: a, nam: star(a, 'nam'), nu: star(a, 'nu') };
    }),
    saoGood: sao.filter((s) => s.level === 'tot').map((s) => s.name).join(', '),
    saoBad: sao.filter((s) => s.level === 'xau').map((s) => s.name).join(', '),
  };
}

function buildResult(ky: Ky, cg: number, jd: number, viewYear: number) {
  let pillars: Pillar[];
  let key: string;
  let head: string;
  let days: number[] | null = null;
  if (ky === 'ngay') {
    pillars = [dayPillar(jd)];
    key = isoOf(jd);
    head = `Ngày ${pillarName(dayPillar(jd))} (${dmy(jd)})`;
  } else if (ky === 'tuan') {
    const mon = jd - ((dow(jd) + 6) % 7);
    days = Array.from({ length: 7 }, (_, i) => mon + i);
    pillars = days.map(dayPillar);
    key = isoOf(mon);
    head = `Tuần ${dmy(mon)} – ${dmy(mon + 6)}`;
  } else if (ky === 'thang') {
    const l = solarToLunar(...jdToDate(jd));
    const p = monthPillar(l.month, l.year);
    pillars = [p];
    key = `${l.year}-${l.month}${l.leap ? 'n' : ''}`;
    head = `Tháng ${pillarName(p)} (tháng ${l.month}${l.leap ? ' nhuận' : ''} năm ${canChiOfYear(l.year)})`;
  } else {
    pillars = [yearPillar(viewYear)];
    key = String(viewYear);
    head = `Năm ${canChiOfYear(viewYear)} ${viewYear}`;
  }
  const r = evaluate(cg, ky, pillars, key);
  const hoursChi = ky === 'ngay' ? gioHoangDao(dayPillar(jd).chi) : null;
  const hop = hoursChi ? hopTuoiHours(cg, hoursChi) : [];
  return {
    cg,
    emoji: ZODIAC_EMOJI[cg],
    title: `Tuổi ${CHI[cg]} (${CON_GIAP[cg]})`,
    head,
    hanh: CHI_HANH[cg],
    score: r.score,
    scoreLabel: `${r.score}/100 · ${LEVEL_TEXT[r.level]}`,
    relations: r.relations,
    elemNote: r.elemNote,
    aspects: r.aspects.map((a) => ({ key: a.key, name: a.name, score: a.score, text: a.text, level: levelOf(a.score) })),
    colors: r.colors.join(', '),
    avoidColors: r.avoidColors.join(', '),
    numbers: r.numbers.join(', '),
    direction: r.direction,
    hours: hoursChi?.map((h) => ({ chi: h, name: CHI[h], range: GIO_RANGES[h], hop: hop.includes(h) })) ?? null,
    nen: r.nen,
    tranh: r.tranh,
    week: days?.map((d) => {
      const s = dayScore(cg, d);
      const [dd, mm] = jdToDate(d);
      return { jd: d, thu: THU[dow(d)], dm: `${dd}/${mm}`, score: s, level: levelOf(s), title: `${pillarName(dayPillar(d))}: ${s}/100` };
    }) ?? null,
    year: ky === 'nam' ? yearExtra(cg, viewYear) : null,
  };
}

/** Năm sinh người dùng nhập (tham số ns): giải thích Tết Nguyên Đán và tuổi của năm trước. */
function birthHint(by: number | undefined) {
  if (by === undefined) return null;
  const tet = lunarToSolar(1, 1, by, false);
  if (!tet) return null;
  const prev = chiOfYear(by - 1);
  return {
    year: by,
    canChi: canChiOfYear(by),
    conGiap: CON_GIAP[chiOfYear(by)],
    tet: `${pad(tet[0])}/${pad(tet[1])}/${tet[2]}`,
    prev: { cg: prev, label: `${CON_GIAP[prev]} (${canChiOfYear(by - 1)})` },
  };
}

function run(ky: Ky, req: ToolReq) {
  const q = req.q;
  const jd = parseJd(q.get('d'));
  const yParam = Number(q.get('y'));
  const viewYear = yParam > 1800 && yParam < 2200 ? yParam : currentLunarYear();
  const by = qInt(q, 'ns', 1900, 2100);
  const cgRaw = q.get('cg');
  const cg = cgRaw !== null && /^\d+$/.test(cgRaw) && Number(cgRaw) < 12 ? Number(cgRaw) : by !== undefined ? chiOfYear(by) : null;
  return {
    ky,
    zodiac: CON_GIAP.map((name, i) => ({
      cg: i, emoji: ZODIAC_EMOJI[i], label: `${CHI[i]} · ${name}`, years: exampleYears(i, 1972, 2008).slice(-3).join(', '),
    })),
    cg,
    birth: birthHint(by),
    nav: buildNav(ky, jd, viewYear),
    result: cg === null ? null : buildResult(ky, cg, jd, viewYear),
  };
}

type Out = ReturnType<typeof run>;

function context(r: Out): string {
  const x = r.result;
  if (!x) return 'Người dùng chưa chọn con giáp.';
  const lines = [
    `${x.title} · ${x.head} · hành tuổi ${x.hanh}.`,
    `Điểm chung: ${x.scoreLabel}.`,
    x.relations.length ? `Quan hệ: ${x.relations.map((a) => a.label).join(', ')}.` : '',
    x.elemNote,
    ...x.aspects.map((a) => `- ${a.name} ${a.score}/100: ${a.text}`),
    `Màu hợp: ${x.colors}; màu hạn chế: ${x.avoidColors}; con số: ${x.numbers}; hướng tốt: ${x.direction}.`,
    x.hours ? `Giờ hoàng đạo: ${x.hours.map((h) => `${h.name} (${h.range})${h.hop ? ' hợp tuổi' : ''}`).join(', ')}.` : '',
    `Nên: ${x.nen.join(', ')}. Tránh: ${x.tranh.join(', ')}.`,
    x.week ? `Điểm từng ngày: ${x.week.map((d) => `${d.thu} ${d.dm}: ${d.score}`).join(', ')}.` : '',
    x.year ? `Thái Tuế & Tam Tai năm ${x.year.year}: ${x.year.pills.map((p) => p.label).join(', ')}. ${x.year.thaiTueText} ${x.year.tamTaiText}` : '',
  ];
  return lines.filter(Boolean).join('\n');
}

const make = (ky: Ky) => handler({ run: (req) => run(ky, req), context: (r) => context(r) });

export const handlers = {
  'tu-vi-hang-ngay': make('ngay'),
  'tu-vi-tuan': make('tuan'),
  'tu-vi-thang': make('thang'),
  'tu-vi-nam': make('nam'),
};
