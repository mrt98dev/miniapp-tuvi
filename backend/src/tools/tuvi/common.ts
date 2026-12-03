// Phần dùng chung cho các công cụ dựng trên lá số Tử Vi (tính ở backend, trả dữ liệu đã dựng sẵn cho mini-app).
import { buildChart, brightnessLabel, tamPhuongTuChinh, type BirthInput, type Chart, type Palace, type Star } from '../../engine/chart';
import { analyze, palaceScore, readPalace, verdictOf, type PalaceReading, type Reading } from '../../engine/analysis';
import { CHI, HOA_NAMES, TU_HOA, mod12, type HoaName } from '../../engine/constants';
import { chiOfYear, canChiOfYear } from '../../engine/birth';
import { AUX_STARS, MAIN_STARS, PALACE_INFO } from '../../data/interpret';
import { ToolInputError } from '../types';

export interface TuViData {
  chart: Chart;
  reading: Reading;
}

/** Lập lá số; lỗi dữ liệu nhập (ngày không tồn tại, thiếu giờ…) chuyển thành lỗi 400. */
export function safeBuild(input: BirthInput): Chart {
  try {
    return buildChart(input);
  } catch (e) {
    throw new ToolInputError((e as Error).message);
  }
}

export function computeTuVi(input: BirthInput): TuViData {
  const chart = safeBuild(input);
  return { chart, reading: analyze(chart) };
}

export const palaceByName = (chart: Chart, name: string): Palace => chart.palaces.find((p) => p.name === name)!;
export const hasStar = (p: Palace, name: string) => [...p.chinhTinh, ...p.catTinh, ...p.hungTinh].some((s) => s.name === name);

/** Chính tinh của cung, vô chính diệu thì mượn cung xung chiếu. */
export const mainOf = (chart: Chart, p: Palace): Star[] => (p.chinhTinh.length ? p.chinhTinh : chart.palaces[mod12(p.index + 6)].chinhTinh);

/** Tứ hóa của đại hạn đi qua cung p (theo can cung). */
export function decadeHoa(chart: Chart, p: Palace): Record<HoaName, { star: string; palace: Palace }> {
  const res = {} as Record<HoaName, { star: string; palace: Palace }>;
  TU_HOA[p.canIndex].forEach((star, k) => {
    res[HOA_NAMES[k]] = { star, palace: chart.palaces[chart.starIndex[star]] };
  });
  return res;
}

/** Cung tiểu hạn của một năm âm lịch. */
export function tieuHanPalaceOf(chart: Chart, year: number): Palace {
  return chart.palaces.find((p) => p.tieuHanChi === CHI[chiOfYear(year)])!;
}

export interface YearMark {
  year: number;
  canChi: string;
  age: number;
  reasons: string[];
}

/** Những năm có tín hiệu tình duyên (tiểu hạn hoặc Lưu Thái Tuế gặp Hồng Loan, Thiên Hỷ, Đào Hoa, cung Phu Thê). */
export function loveYears(chart: Chart, fromAge = 16, toAge = 45): YearMark[] {
  const out: YearMark[] = [];
  for (let age = fromAge; age <= toAge; age++) {
    const year = chart.lunar.year + age - 1;
    const th = tieuHanPalaceOf(chart, year);
    const tt = chart.palaces[chiOfYear(year)];
    const reasons: string[] = [];
    for (const [p, label] of [[th, 'tiểu hạn'], [tt, 'Lưu Thái Tuế']] as const) {
      for (const s of ['Hồng Loan', 'Thiên Hỷ', 'Đào Hoa']) if (hasStar(p, s)) reasons.push(`${label} gặp ${s}`);
      if (p.name === 'Phu Thê') reasons.push(`${label} vào cung Phu Thê`);
    }
    if (reasons.length) out.push({ year, canChi: canChiOfYear(year), age, reasons: [...new Set(reasons)] });
  }
  return out;
}

/** Các đại hạn xếp theo điểm của một cung chức khi đại hạn đi qua (xét cung chức tương ứng trong đại hạn). */
export function decadesFor(chart: Chart, palaceName: string) {
  const offset = mod12(chart.menhIndex - palaceByName(chart, palaceName).index); // vị trí tương đối từ Mệnh
  return [...chart.palaces]
    .sort((a, b) => a.daiHan.from - b.daiHan.from)
    .map((dp) => {
      // Trong đại hạn dp (Đại Mệnh), cung chức "palaceName" của đại hạn nằm ở dp.index - offset.
      const target = chart.palaces[mod12(dp.index - offset)];
      const sc = Math.round((palaceScore(chart, target.index) * 2 + palaceScore(chart, dp.index)) / 3);
      return { decade: dp, target, score: sc, verdict: verdictOf(sc) };
    });
}

export function starLine(p: Palace) {
  return p.chinhTinh.length ? p.chinhTinh.map((s) => s.name + (s.hoa ? ` (${s.hoa})` : '')).join(', ') : 'Vô chính diệu';
}

export function readByName(chart: Chart, name: string) {
  return readPalace(chart, palaceByName(chart, name));
}

export function topicText(name: string, palace: string): string {
  const info = MAIN_STARS[name];
  if (!info) return '';
  return { 'Quan Lộc': info.career, 'Tài Bạch': info.wealth, 'Phu Thê': info.love, 'Tật Ách': info.health }[palace] ?? info.nature;
}

export const auxMeaning = (name: string) => AUX_STARS[name]?.meaning ?? '';
export const palaceAsk = (name: string) => PALACE_INFO[name]?.asks ?? '';
export const natureOf = (name: string) => MAIN_STARS[name]?.nature ?? '';

/* ---------- Dữ liệu hiển thị (JSON) ---------- */

/** Khối luận giải một cung (PalaceBlock ở client). */
export interface PalaceBlockData {
  title: string;
  score: number;
  verdict: string;
  /** Dòng phụ: "Giáp Tý · Thân cư · sao · đại hạn 4–13 tuổi". */
  sub: string;
  intro: string;
  hoa: string[];
  tuanTriet: string | null;
  notableStars: PalaceReading['notableStars'];
  tamPhuong: string;
}

export function palaceBlock(r: PalaceReading, title?: string): PalaceBlockData {
  const p = r.palace;
  return {
    title: title ?? `Cung ${p.name}`,
    score: r.score,
    verdict: r.verdict,
    sub: `${p.can} ${p.chi}${p.isThan ? ' · Thân cư' : ''} · ${starLine(p)} · đại hạn ${p.daiHan.from}–${p.daiHan.to} tuổi`,
    intro: r.intro,
    hoa: r.hoa,
    tuanTriet: r.tuanTriet,
    notableStars: r.notableStars,
    tamPhuong: r.tamPhuong,
  };
}

/** Một dòng trong bảng đại hạn (DecadeTable ở client). */
export interface DecadeRow {
  index: number;
  from: number;
  to: number;
  isCurrent: boolean;
  /** Mô tả giữa: "Quan Lộc tại Dần" */
  label: string;
  /** Sao trong ngoặc. */
  stars: string;
  score: number;
  verdict: string;
}

export function decadeRows(chart: Chart, palaceName: string): DecadeRow[] {
  return decadesFor(chart, palaceName).map((d) => ({
    index: d.decade.index,
    from: d.decade.daiHan.from,
    to: d.decade.daiHan.to,
    isCurrent: d.decade.isCurrentDaiHan,
    label: `${palaceName} tại ${d.target.chi}`,
    stars: starLine(d.target),
    score: d.score,
    verdict: d.verdict,
  }));
}

/** Sao kèm lời giải theo chủ đề. */
export interface StarText {
  name: string;
  text: string;
}

export const starTexts = (stars: Star[], palace: string): StarText[] => stars.map((s) => ({ name: s.name, text: topicText(s.name, palace) }));

/** Bảng "sao X ở cung Y" kèm ý nghĩa. */
export interface StarsWhereData {
  title: string;
  rows: { name: string; palace: string; chi: string; meaning: string }[];
}

export function starsWhere(chart: Chart, names: string[], title: string): StarsWhereData {
  return {
    title,
    rows: names
      .filter((n) => chart.starIndex[n] !== undefined)
      .map((n) => {
        const p = chart.palaces[chart.starIndex[n]];
        return { name: n, palace: p.name, chi: p.chi, meaning: auxMeaning(n) };
      }),
  };
}

/** Tóm tắt lá số cho ngữ cảnh AI. */
export function chartContextLines(chart: Chart): string[] {
  return [
    `Lá số: ${chart.name}, ${chart.amDuong}, năm ${chart.canChi.year}, bản mệnh ${chart.banMenh.name}, ${chart.cuc.ten}, Mệnh tại ${CHI[chart.menhIndex]}, Thân cư ${chart.thanCu}.`,
    'Chính tinh 12 cung: ' +
      chart.palaces
        .map((p) => `${p.name}(${p.chi}): ${p.chinhTinh.map((s) => s.name + (s.hoa ? ` ${s.hoa}` : '')).join(', ') || 'vô chính diệu'}`)
        .join('; ') + '.',
  ];
}

export { brightnessLabel, tamPhuongTuChinh, palaceScore, verdictOf };
