// API Thần số học: tính toàn bộ chỉ số, biểu đồ, chu kỳ, đỉnh cao, thử thách và biểu đồ tên.
import { resolveBirth } from '../../engine/birth';
import type { BirthInput } from '../../engine/chart';
import { handler, needInput, ToolInputError, type ToolReq } from '../types';
import { NUMBER_INFO } from '../vanmenh/data';
import {
  ATTITUDE_INFO, ARROW_INFO, CHALLENGE_INFO, CYCLE_INFO, DIGIT_INFO, PERSONA_INFO, PINNACLE_INFO, SOUL_INFO,
} from './data';
import { GRID_LAYOUT, periodAt, personalDay, personalMonth, personalYear, profile, type Arrow, type Period } from './engine';

export type ThanSoTopicId =
  | 'con-so-chu-dao' | 'bieu-do-ngay-sinh'
  | 'nam-ca-nhan' | 'thang-ca-nhan' | 'ngay-ca-nhan'
  | 'dinh-cao-cuoc-doi' | 'thu-thach-cuoc-doi' | 'bieu-do-ten';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function solarOf(input: BirthInput) {
  try {
    return resolveBirth(input).solar;
  } catch (e) {
    throw new ToolInputError((e as Error).message);
  }
}

const cycleOut = (value: number) => {
  const i = CYCLE_INFO[value];
  return { value, title: i?.title ?? '', theme: i?.theme ?? '', do: i?.do ?? '', avoid: i?.avoid ?? '' };
};

const arrowOut = (a: Arrow, kind: 'full' | 'empty') => ({
  id: a.id,
  name: kind === 'full' ? a.full : a.empty,
  digits: a.digits.join('-'),
  text: ARROW_INFO[a.id]?.[kind] ?? '',
});

function periodsOut(ps: Period[], age: number, info: Record<number, string>, sep: string) {
  const cur = periodAt(ps, age);
  return ps.map((pe) => {
    const text = info[pe.value];
    return {
      index: pe.index,
      value: pe.value,
      range: `${pe.from}–${pe.to ?? '…'} tuổi`,
      current: pe === cur,
      /** Phần trước dấu ":" (tên ngắn ở trang tổng hợp). */
      head: text ? text.split(':')[0] : '',
      /** Cụm đầu sau dấu ": " (trang chủ đề). */
      brief: text?.split(': ')[1]?.split(sep)[0] ?? '',
      text: text ?? null,
    };
  });
}

/** Toàn bộ kết quả thần số học, đã định dạng sẵn cho giao diện. */
function numerology(input: BirthInput, now = new Date()) {
  const s = solarOf(input);
  const p = profile(s.day, s.month, s.year, input.name);
  const lp = NUMBER_INFO[p.lifePath] ?? NUMBER_INFO[p.lifePath > 9 ? 9 : p.lifePath];
  const y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
  const py = personalYear(s.day, s.month, y);
  const pm = personalMonth(py, m);
  const pd = personalDay(pm, d);
  const age = y - s.year;
  const pinnacles = periodsOut(p.pinnacles, age, PINNACLE_INFO, ', ');
  const challenges = periodsOut(p.challenges, age, CHALLENGE_INFO, '; ');
  const n = p.name;

  return {
    solarText: `${s.day}/${s.month}/${s.year}`,
    birthDay: s.day,
    lifePath: {
      value: p.lifePath,
      title: lp?.title ?? '',
      summary: lp?.summary ?? '',
      career: lp?.career ?? '',
      love: lp?.love ?? '',
      challenge: lp?.challenge ?? '',
    },
    birthday: p.birthday,
    attitude: { value: p.attitude, text: ATTITUDE_INFO[p.attitude] ?? null },
    grid: GRID_LAYOUT.flat().map((dg) => ({
      digit: dg,
      text: p.counts[dg] > 0 ? String(dg).repeat(p.counts[dg]) : String(dg),
      empty: p.counts[dg] === 0,
      label: DIGIT_INFO[dg].theme.split(',')[0],
    })),
    arrows: { full: p.arrows.full.map((a) => arrowOut(a, 'full')), empty: p.arrows.empty.map((a) => arrowOut(a, 'empty')) },
    digits: DIGITS.map((dg) => {
      const info = DIGIT_INFO[dg];
      const count = p.counts[dg];
      return {
        digit: dg,
        count,
        title: `Số ${dg} ${count === 0 ? '(vắng)' : `× ${count}`}`,
        theme: info.theme,
        text: count === 0 ? info.missing : count === 1 ? info.one : count === 2 ? info.two : info.many,
      };
    }),
    cycles: {
      year: y,
      month: m,
      day: d,
      labels: { nam: `Năm cá nhân ${y}`, thang: `Tháng ${m}/${y}`, ngay: `Ngày ${d}/${m}/${y}` },
      py: cycleOut(py),
      pm: cycleOut(pm),
      pd: cycleOut(pd),
    },
    pinnacles,
    challenges,
    name: n
      ? {
          normalized: n.normalized,
          letters: n.letters,
          expression: n.expression,
          soul: n.soul,
          personality: n.personality,
          maturity: n.maturity,
          soulText: SOUL_INFO[n.soul] ?? null,
          personaText: PERSONA_INFO[n.personality] ?? null,
          expressionText: NUMBER_INFO[n.expression]?.summary ?? null,
          missing: n.missing.map((dg) => ({ digit: dg, text: DIGIT_INFO[dg]?.missing ?? '' })),
        }
      : null,
  };
}

type R = ReturnType<typeof numerology>;

// ---------- Ngữ cảnh AI ----------
const ctxLifePath = (r: R) =>
  [
    `Số chủ đạo: ${r.lifePath.value} — ${r.lifePath.title}. ${r.lifePath.summary}`,
    `Sự nghiệp: ${r.lifePath.career}`,
    `Tình cảm: ${r.lifePath.love}`,
    `Thử thách: ${r.lifePath.challenge}`,
    `Số ngày sinh: ${r.birthday}. Số thái độ: ${r.attitude.value}${r.attitude.text ? ` — ${r.attitude.text}` : ''}`,
  ];
const ctxGrid = (r: R) => [
  `Biểu đồ ngày sinh (${r.solarText}): ${r.digits.map((d) => `${d.digit}×${d.count}`).join(', ')}.`,
  ...r.arrows.full.map((a) => `- ${a.name} (${a.digits}): ${a.text}`),
  ...r.arrows.empty.map((a) => `- ${a.name} (${a.digits}): ${a.text}`),
  ...r.digits.map((d) => `- ${d.title} (${d.theme}): ${d.text}`),
];
const ctxCycle = (label: string, c: R['cycles']['py']) => `${label}: ${c.value} — ${c.title}. ${c.theme} Nên: ${c.do} Tránh: ${c.avoid}`;
const ctxCycles = (r: R) => [
  ctxCycle(r.cycles.labels.nam, r.cycles.py),
  ctxCycle(`Tháng cá nhân ${r.cycles.month}`, r.cycles.pm),
  ctxCycle(`Ngày cá nhân ${r.cycles.day}/${r.cycles.month}`, r.cycles.pd),
];
const ctxPeriods = (title: string, ps: R['pinnacles']) => [
  `${title}:`,
  ...ps.map((p) => `- ${p.index}. Số ${p.value} (${p.range})${p.current ? ' [hiện tại]' : ''}: ${p.text ?? ''}`),
];
const ctxName = (r: R) =>
  r.name
    ? [
        `Biểu đồ tên "${r.name.normalized}": biểu đạt ${r.name.expression}, linh hồn ${r.name.soul}, nhân cách ${r.name.personality}, trưởng thành ${r.name.maturity}.`,
        r.name.soulText ? `Linh hồn ${r.name.soul}: ${r.name.soulText}` : '',
        r.name.personaText ? `Nhân cách ${r.name.personality}: ${r.name.personaText}` : '',
        r.name.expressionText ? `Biểu đạt ${r.name.expression}: ${r.name.expressionText}` : '',
        r.name.missing.length ? `Số thiếu trong tên: ${r.name.missing.map((m) => m.digit).join(', ')}.` : '',
      ]
    : ['Chưa nhập họ tên nên chưa có biểu đồ tên.'];

const join = (lines: string[]) => lines.filter(Boolean).join('\n');

const run = (req: ToolReq) => numerology(needInput(req));

const topic = (ctx: (r: R) => string[]) => handler({ run, context: (r) => join(ctx(r)) });

export const handlers = {
  'than-so-hoc': handler({
    run,
    context: (r) =>
      join([
        ...ctxLifePath(r),
        `Biểu đồ ngày sinh: ${r.digits.map((d) => `${d.digit}×${d.count}`).join(', ')}. Mũi tên: ${[...r.arrows.full, ...r.arrows.empty].map((a) => a.name).join(', ') || 'không có'}.`,
        ...ctxCycles(r),
        ...ctxPeriods('4 đỉnh cao', r.pinnacles),
        ...ctxPeriods('4 thử thách', r.challenges),
        ...(r.name ? ctxName(r) : []),
      ]),
  }),
  'con-so-chu-dao': topic(ctxLifePath),
  'bieu-do-ngay-sinh': topic(ctxGrid),
  'nam-ca-nhan': topic(ctxCycles),
  'thang-ca-nhan': topic(ctxCycles),
  'ngay-ca-nhan': topic(ctxCycles),
  'dinh-cao-cuoc-doi': topic((r) => [`Số chủ đạo ${r.lifePath.value}.`, ...ctxPeriods('4 đỉnh cao cuộc đời', r.pinnacles)]),
  'thu-thach-cuoc-doi': topic((r) => [`Số chủ đạo ${r.lifePath.value}.`, ...ctxPeriods('4 thử thách cuộc đời', r.challenges)]),
  'bieu-do-ten': topic(ctxName),
} satisfies Record<'than-so-hoc' | ThanSoTopicId, unknown>;
