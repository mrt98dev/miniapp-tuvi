// API Vận hạn năm: sao chiếu mệnh, bát hạn, Tam Tai, Thái Tuế, Kim Lâu, Hoang Ốc.
import { CHI, CON_GIAP } from '../../engine/constants';
import { canChiOfYear, chiOfYear, resolveBirth } from '../../engine/birth';
import { currentLunarYear } from '../../engine/chart';
import { handler, needInput, ToolInputError, type ToolReq } from '../types';
import {
  HOANG_OC, goodBuildYears, multiYear, tamTai, thaiTue, yearReport, yearsWithoutKimLau, type Level, type YearReport,
} from './engine';

export type VanHanMode = 'tong-hop' | 'tam-tai' | 'thai-tue' | 'kim-lau' | 'hoang-oc';
type Tone = 'good' | 'mid' | 'bad';

const tone = (l: Level): Tone => (l === 'tot' ? 'good' : l === 'xau' ? 'bad' : 'mid');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const withCanChi = (ys: number[]) => ys.map((y) => `${y} (${canChiOfYear(y)})`).join(', ');

const GROUPS = ['Thân – Tý – Thìn', 'Tỵ – Dậu – Sửu', 'Dần – Ngọ – Tuất', 'Hợi – Mão – Mùi'];
function groupName(chi: number) {
  if ([8, 0, 4].includes(chi)) return GROUPS[0];
  if ([5, 9, 1].includes(chi)) return GROUPS[1];
  if ([2, 6, 10].includes(chi)) return GROUPS[2];
  return GROUPS[3];
}

function saoCard(r: YearReport) {
  const s = r.sao;
  return { name: s.name, tone: tone(s.level), label: s.label, effect: s.effect, advice: s.advice, watchNote: s.watchNote, cung: s.cung };
}

function hanCard(r: YearReport) {
  return r.han ? { name: r.han.name, tone: tone(r.han.level), label: r.han.label, effect: r.han.effect, advice: r.han.advice } : null;
}

function tamTaiCard(r: YearReport) {
  const t = r.tamTai;
  const bc = chiOfYear(r.birthYear);
  const periods = [t.currentStart ?? t.nextStart];
  if (t.currentStart !== null) periods.push(t.nextStart);
  while (periods.length < 3) periods.push(periods[periods.length - 1] + 12);
  return {
    pham: t.pos !== null,
    posLabel: t.posLabel,
    text:
      `Tuổi ${CHI[bc]} thuộc nhóm tam hợp ${groupName(bc)}, gặp Tam Tai vào ba năm liên tiếp ${t.chis.map((c) => CHI[c]).join(', ')}.` +
      (t.pos !== null
        ? ` Năm ${r.viewYear} (${r.canChi}) là ${t.posLabel} của đợt ${t.currentStart}–${(t.currentStart ?? 0) + 2}.`
        : ` Năm ${r.viewYear} không nằm trong Tam Tai; đợt tới bắt đầu năm ${t.nextStart} (${canChiOfYear(t.nextStart)}).`),
    periods: periods.map((p) => `${p}–${p + 2}: ${canChiOfYear(p)}, ${canChiOfYear(p + 1)}, ${canChiOfYear(p + 2)}`),
  };
}

function thaiTueCard(r: YearReport) {
  const t = r.thaiTue;
  return {
    kinds: t.kinds as string[],
    text: `Tuổi ${CHI[chiOfYear(r.birthYear)]} trong năm ${CHI[chiOfYear(r.viewYear)]}: ${t.text}`,
  };
}

function kimLauCard(r: YearReport) {
  return { pham: r.kimLau.pham, kind: r.kimLau.kind, text: r.kimLau.text, free: withCanChi(yearsWithoutKimLau(r.birthYear, r.viewYear, 6)) };
}

function hoangOcCard(r: YearReport) {
  const ho = r.hoangOc;
  const good = goodBuildYears(r.birthYear, r.viewYear, 5);
  return {
    name: ho?.name ?? null,
    good: ho?.good ?? false,
    index: ho?.index ?? null,
    text: ho ? `Tuổi mụ ${r.age} rơi vào cung ${ho.text}` : 'Phép Hoang Ốc tính từ 10 tuổi trở lên.',
    cells: HOANG_OC.map((n, i) => ({ name: n, good: i === 0 || i === 1 || i === 3 })),
    goodYears: good.length ? withCanChi(good) : 'chưa tìm thấy trong các năm tới',
  };
}

function summaryPills(r: YearReport): { label: string; tone: Tone }[] {
  const out: { label: string; tone: Tone }[] = [{ label: `Sao ${r.sao.name}`, tone: tone(r.sao.level) }];
  if (r.han) out.push({ label: `Hạn ${r.han.name}`, tone: tone(r.han.level) });
  out.push({ label: r.tamTai.pos !== null ? `Tam Tai (${r.tamTai.posLabel})` : 'Không Tam Tai', tone: r.tamTai.pos !== null ? 'bad' : 'good' });
  out.push({
    label: r.thaiTue.kinds.length ? r.thaiTue.kinds.map(cap).join(', ') + ' Thái Tuế' : 'Không phạm Thái Tuế',
    tone: tone(r.thaiTue.level),
  });
  out.push({ label: r.kimLau.pham ? r.kimLau.kind! : 'Không Kim Lâu', tone: r.kimLau.pham ? 'bad' : 'good' });
  if (r.hoangOc) out.push({ label: r.hoangOc.name, tone: r.hoangOc.good ? 'good' : 'bad' });
  return out;
}

/** Bảng 10 năm: mỗi ô đã có chữ và lớp CSS. */
function tenYear(r: YearReport) {
  return multiYear(r.birthYear, r.gender, r.viewYear, 10).map((x) => ({
    year: x.viewYear,
    canChi: x.canChi,
    age: x.age,
    cur: x.viewYear === r.viewYear,
    cells: [
      { text: x.sao.name, cls: `lv-${x.sao.level}` },
      { text: x.han?.name ?? '—', cls: x.han ? `lv-${x.han.level}` : '' },
      { text: x.tamTai.pos !== null ? x.tamTai.posLabel! : '—', cls: x.tamTai.pos !== null ? 'lv-xau' : '' },
      { text: x.thaiTue.kinds.join(', ') || '—', cls: x.thaiTue.kinds.length ? 'lv-xau' : '' },
      { text: x.kimLau.pham ? (x.kimLau.kind ?? '').replace('Kim Lâu ', '') : '—', cls: x.kimLau.pham ? 'lv-xau' : '' },
      { text: x.hoangOc?.name ?? '—', cls: x.hoangOc ? (x.hoangOc.good ? 'lv-tot' : 'lv-xau') : '' },
    ],
  }));
}

/** Các năm tới theo một loại hạn. */
function yearFlags(r: YearReport, kind: Exclude<VanHanMode, 'tong-hop'>) {
  const n = kind === 'thai-tue' || kind === 'tam-tai' ? 12 : 10;
  const bc = chiOfYear(r.birthYear);
  return Array.from({ length: n }, (_, i) => r.viewYear + i).map((y) => {
    let bad = false;
    let text = '—';
    if (kind === 'tam-tai') {
      const t = tamTai(bc, y);
      bad = t.pos !== null;
      text = t.posLabel ?? 'Không';
    } else if (kind === 'thai-tue') {
      const t = thaiTue(bc, chiOfYear(y));
      bad = t.kinds.length > 0;
      text = t.kinds.join(', ') || 'Không';
    } else {
      const x = yearReport(r.birthYear, r.gender, y);
      if (kind === 'kim-lau') {
        bad = x.kimLau.pham;
        text = x.kimLau.kind ?? 'Không';
      } else {
        bad = !!x.hoangOc && !x.hoangOc.good;
        text = x.hoangOc?.name ?? 'Chưa xét';
      }
    }
    return { year: y, canChi: canChiOfYear(y), age: y - r.birthYear + 1, bad, text, cur: y === r.viewYear };
  });
}

function run(mode: VanHanMode, req: ToolReq) {
  const input = needInput(req);
  let rb;
  try {
    rb = resolveBirth(input);
  } catch (e) {
    throw new ToolInputError((e as Error).message);
  }
  const birthYear = rb.lunar.year;
  const viewYear = input.viewYear ?? currentLunarYear();
  if (viewYear - birthYear + 1 < 1) throw new ToolInputError('Năm xem phải từ năm sinh trở đi.');
  const r = yearReport(birthYear, input.gender, viewYear);
  return {
    mode,
    viewYear,
    birthYear,
    age: r.age,
    canChi: r.canChi,
    birthCanChi: r.birthCanChi,
    genderLabel: input.gender === 'nam' ? 'Nam' : 'Nữ',
    conGiap: CON_GIAP[chiOfYear(birthYear)],
    /** Ghi chú khi sinh trước Tết (năm dương khác năm âm). */
    tetNote: rb.solar.year !== birthYear ? `Bạn sinh trước Tết Nguyên Đán năm ${rb.solar.year} nên tính theo năm âm lịch ${birthYear}.` : null,
    score: r.score,
    verdict: r.verdict,
    pills: summaryPills(r),
    sao: saoCard(r),
    han: hanCard(r),
    tamTai: tamTaiCard(r),
    thaiTue: thaiTueCard(r),
    kimLau: kimLauCard(r),
    hoangOc: hoangOcCard(r),
    tenYear: mode === 'tong-hop' ? tenYear(r) : null,
    flags: mode === 'tong-hop' ? null : yearFlags(r, mode),
  };
}

type Out = ReturnType<typeof run>;

function context(r: Out): string {
  const lines = [
    `Tuổi ${r.birthCanChi} (năm sinh âm lịch ${r.birthYear}, tuổi ${r.conGiap}), ${r.genderLabel} mạng. Năm xem ${r.canChi} (${r.viewYear}), tuổi mụ ${r.age}.`,
    r.tetNote ?? '',
    `Điểm năm: ${r.score}/100. ${r.verdict}`,
    `Tóm tắt: ${r.pills.map((p) => p.label).join(', ')}.`,
    `Sao chiếu mệnh ${r.sao.name} (${r.sao.label}): ${r.sao.effect} Lời khuyên: ${r.sao.advice} Lưu ý ${r.sao.watchNote}.`,
    r.han ? `Hạn ${r.han.name} (${r.han.label}): ${r.han.effect} Lời khuyên: ${r.han.advice}` : 'Chưa xét bát hạn (dưới 11 tuổi mụ).',
    `Tam Tai: ${r.tamTai.text}`,
    `Thái Tuế: ${r.thaiTue.text}`,
    `Kim Lâu: ${r.kimLau.text} Các năm không phạm: ${r.kimLau.free}.`,
    `Hoang Ốc: ${r.hoangOc.text}. Năm tốt làm nhà: ${r.hoangOc.goodYears}.`,
    r.tenYear ? 'Vận hạn 10 năm:\n' + r.tenYear.map((x) => `- ${x.year} (${x.canChi}, ${x.age} tuổi): ${x.cells.map((c) => c.text).join(' | ')}`).join('\n') : '',
    r.flags ? 'Các năm tới:\n' + r.flags.map((x) => `- ${x.year} (${x.canChi}, ${x.age} tuổi): ${x.text}`).join('\n') : '',
  ];
  return lines.filter(Boolean).join('\n');
}

const make = (mode: VanHanMode) => handler({ run: (req) => run(mode, req), context: (r) => context(r) });

export const handlers = {
  'xem-van-han-nam': make('tong-hop'),
  'han-tam-tai': make('tam-tai'),
  'han-thai-tue': make('thai-tue'),
  'han-kim-lau': make('kim-lau'),
  'han-hoang-oc': make('hoang-oc'),
};
