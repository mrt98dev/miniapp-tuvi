// Dựng dữ liệu hiển thị (đã tính sẵn) cho các khối giao diện Bát tự ở mini-app.
import { CHI, type Hanh } from '../../engine/constants';
import {
  HANH_LIST, PILLAR_LABEL, currentDaiVan, evaluatePeriod, groupHanh, luuNien,
  type BaziChart, type GodGroup, type GodRole, type HiddenRole, type PeriodReading, type PillarKey, type RelationKind,
} from './engine';
import {
  CAN_INFO, GROUP_INFO, HANH_INFO, PERIOD_ADVICE, RELATION_INFO, ROLE_LABEL, ROLE_TONE, SEASON_INFO,
  STRENGTH_INFO, TEN_GOD_INFO, TEN_GOD_PERIOD, THAN_SAT_INFO, TRUONG_SINH_INFO, type HanhInfo,
} from './data';
import { groupNameOf, roleHanh, verdictLabel } from './helpers';

export type Tone = 'good' | 'mid' | 'bad';

/** Giờ Việt Nam (UTC+7) hiện tại. */
export function nowVN(): { day: number; month: number; year: number; hour: number; minute: number; weekday: number } {
  const d = new Date(Date.now() + 7 * 3600_000);
  return {
    day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear(),
    hour: d.getUTCHours(), minute: d.getUTCMinutes(), weekday: d.getUTCDay(),
  };
}

// ---------------------------------------------------------------- tứ trụ
export interface HiddenView { can: number; name: string; hanh: Hanh; role: HiddenRole; tenGod: string }
export interface PillarView {
  key: PillarKey;
  label: string;
  can: number;
  chi: number;
  canName: string;
  chiName: string;
  canHanh: Hanh;
  chiHanh: Hanh;
  /** 'dương' | 'âm' */
  canYinYang: string;
  napAm: { name: string; hanh: Hanh };
  hidden: HiddenView[];
  canTenGod: string | null;
  truongSinh: string;
  truongSinhInfo: string;
  thanSat: string[];
}
export interface PillarTableData { pillars: PillarView[]; hasHour: boolean }

export function pillarTable(chart: BaziChart): PillarTableData {
  return {
    hasHour: chart.hasHour,
    pillars: chart.pillars.map((p) => ({
      key: p.key,
      label: p.label,
      can: p.can,
      chi: p.chi,
      canName: p.canName,
      chiName: p.chiName,
      canHanh: p.canHanh,
      chiHanh: p.chiHanh,
      canYinYang: p.can % 2 === 0 ? 'dương' : 'âm',
      napAm: p.napAm,
      hidden: p.hidden.map((h) => ({ can: h.can, name: h.name, hanh: h.hanh, role: h.role, tenGod: h.tenGod })),
      canTenGod: p.canTenGod,
      truongSinh: p.truongSinh,
      truongSinhInfo: TRUONG_SINH_INFO[p.truongSinh] ?? '',
      thanSat: p.thanSat,
    })),
  };
}

// ---------------------------------------------------------------- ngũ hành
export interface ElementData {
  bars: { h: Hanh; pct: number; width: number }[];
  top: Hanh;
  missing: Hanh[];
}
export function elements(chart: BaziChart): ElementData {
  const max = Math.max(...HANH_LIST.map((h) => chart.tallyPct[h]), 1);
  return {
    bars: HANH_LIST.map((h) => ({ h, pct: chart.tallyPct[h], width: (chart.tallyPct[h] / max) * 100 })),
    top: [...HANH_LIST].sort((a, b) => chart.tally[b] - chart.tally[a])[0],
    missing: HANH_LIST.filter((h) => chart.tally[h] < 0.35),
  };
}

// ---------------------------------------------------------------- nhật chủ & vượng suy
export interface DayMasterData { name: string; hanh: Hanh; yinYang: string; image: string; text: string }
export function dayMaster(chart: BaziChart): DayMasterData {
  const d = chart.dayMaster;
  const info = CAN_INFO[d.can];
  return { name: d.name, hanh: d.hanh, yinYang: d.yang ? 'dương' : 'âm', image: info.image, text: info.text };
}

export interface StrengthData {
  score: number;
  level: string;
  tone: Tone;
  dacLenh: boolean;
  dacDia: boolean;
  dacThe: boolean;
  info: string;
  monthChiName: string;
  dmHanh: Hanh;
  seasonState: string;
  seasonInfo: string;
  roots: string[];
  helpers: string[];
  supportPct: number;
}
export function strength(chart: BaziChart): StrengthData {
  const s = chart.strength;
  return {
    score: s.score,
    level: s.level,
    tone: s.score >= 54 ? 'good' : s.score >= 46 ? 'mid' : 'bad',
    dacLenh: s.dacLenh,
    dacDia: s.dacDia,
    dacThe: s.dacThe,
    info: STRENGTH_INFO[s.level],
    monthChiName: chart.pillars[1].chiName,
    dmHanh: chart.dayMaster.hanh,
    seasonState: s.seasonState,
    seasonInfo: SEASON_INFO[s.seasonState],
    roots: s.roots,
    helpers: s.helpers,
    supportPct: Math.round(s.supportRatio * 100),
  };
}

// ---------------------------------------------------------------- dụng / hỷ / kỵ thần
export interface GodRoleView { role: GodRole; label: string; tone: Tone; hanh: Hanh; group: GodGroup }
export interface GodsData {
  roles: GodRoleView[];
  method: string[];
  dieuHauNote: string | null;
  dung: Hanh;
  hy: Hanh;
  ky: Hanh;
}
const ROLE_ORDER: GodRole[] = ['dụng', 'hỷ', 'nhàn', 'cừu', 'kỵ'];
export function roleView(chart: BaziChart, r: GodRole): GodRoleView {
  const h = roleHanh(chart, r);
  return { role: r, label: ROLE_LABEL[r], tone: ROLE_TONE[r], hanh: h, group: groupNameOf(chart, h) };
}
/** `roles` chọn và sắp các vai trò hiển thị (mặc định đủ 5). */
export function gods(chart: BaziChart, roles: GodRole[] = ROLE_ORDER): GodsData {
  const g = chart.gods;
  return {
    roles: roles.map((r) => roleView(chart, r)),
    method: g.method,
    dieuHauNote: g.dieuHauNote,
    dung: g.dung,
    hy: g.hy,
    ky: g.ky,
  };
}

export type HanhApplyData = HanhInfo & { h: Hanh };
export const hanhApply = (h: Hanh): HanhApplyData => ({ h, ...HANH_INFO[h] });

// ---------------------------------------------------------------- quan hệ, thần sát, thập thần
export interface RelationsData {
  items: { kind: RelationKind; text: string; tone: Tone }[];
  /** Ý nghĩa các loại quan hệ có mặt (không trùng). */
  kinds: { kind: RelationKind; info: string }[];
}
export function relations(chart: BaziChart): RelationsData {
  return {
    items: chart.relations.map((r) => ({ kind: r.kind, text: r.text, tone: r.tone })),
    kinds: [...new Set(chart.relations.map((r) => r.kind))].map((k) => ({ kind: k, info: RELATION_INFO[k] })),
  };
}

export interface ThanSatData { hits: { name: string; where: string; info: string }[]; khongVong: string }
export function thanSat(chart: BaziChart): ThanSatData {
  return {
    hits: chart.thanSat
      .filter((s) => s.hits.length)
      .map((s) => ({
        name: s.name,
        where: s.hits.map((k) => 'trụ ' + PILLAR_LABEL[k].toLowerCase()).join(', '),
        info: THAN_SAT_INFO[s.name] ?? '',
      })),
    khongVong: chart.khongVong.map((c) => CHI[c]).join(', '),
  };
}

export type GroupLegendData = { group: GodGroup; hanh: Hanh; info: string }[];
export function groupLegend(chart: BaziChart): GroupLegendData {
  const g = groupHanh(chart.dayMaster.hanh);
  return (Object.keys(g) as GodGroup[]).map((k) => ({ group: k, hanh: g[k], info: GROUP_INFO[k] }));
}

// ---------------------------------------------------------------- vận (đại vận, lưu niên, ngày/tháng)
export interface PeriodView {
  name: string;
  canName: string;
  chiName: string;
  canHanh: Hanh;
  stemGod: string;
  stemRoleLabel: string;
  branchGod: string;
  branchRoleLabel: string;
  stemRoleTone: Tone;
  /** Chủ đề theo thập thần của can. */
  theme: string;
  advice: string;
  relations: { text: string; tone: Tone }[];
  score: number;
  verdict: string;
}
export function periodView(r: PeriodReading): PeriodView {
  const [canName, chiName] = r.name.split(' ');
  return {
    name: r.name,
    canName,
    chiName,
    canHanh: HANH_LIST[Math.floor(r.can / 2)],
    stemGod: r.stemGod,
    stemRoleLabel: ROLE_LABEL[r.stemRole],
    branchGod: r.branchGod,
    branchRoleLabel: ROLE_LABEL[r.branchRole],
    stemRoleTone: ROLE_TONE[r.stemRole],
    theme: TEN_GOD_PERIOD[r.stemGod],
    advice: PERIOD_ADVICE[r.stemRole],
    relations: r.relations.map((x) => ({ text: x.text, tone: x.tone })),
    score: r.score,
    verdict: verdictLabel(r.score),
  };
}

export interface DaiVanData {
  /** Câu mở đầu đã ghép sẵn (giới tính, năm, chiều đi). */
  gender: string;
  yearCanName: string;
  yearYinYang: string;
  forward: boolean;
  termName: string;
  termDate: string;
  days: string;
  startYears: number;
  startMonths: number;
  startYear: number;
  hasHour: boolean;
  pillars: { index: number; name: string; fromYear: number; toYear: number; ageFrom: number; tenGod: string; info: string }[];
}
export function daiVan(chart: BaziChart): DaiVanData {
  const dv = chart.daiVan;
  const t = dv.termLocal;
  return {
    gender: chart.gender === 'nam' ? 'Nam' : 'Nữ',
    yearCanName: chart.pillars[0].canName,
    yearYinYang: chart.pillars[0].can % 2 === 0 ? 'dương' : 'âm',
    forward: dv.forward,
    termName: dv.termName,
    termDate: `${t.day}/${t.month}/${t.year}`,
    days: dv.days.toFixed(1),
    startYears: dv.startYears,
    startMonths: dv.startMonths,
    startYear: dv.startYear,
    hasHour: chart.hasHour,
    pillars: dv.pillars.map((p) => ({
      index: p.index, name: p.name, fromYear: p.fromYear, toYear: p.toYear, ageFrom: p.ageFrom, tenGod: p.tenGod,
      info: TEN_GOD_INFO[p.tenGod],
    })),
  };
}

/** Đại vận đang đi trong năm `year`. */
export interface DaiVanCur { year: number; index: number; name: string; tenGod: string; info: string; branchGod: string }
export function daiVanCur(chart: BaziChart, year: number): DaiVanCur | null {
  const c = currentDaiVan(chart, year);
  return c ? { year, index: c.index, name: c.name, tenGod: c.tenGod, info: TEN_GOD_INFO[c.tenGod], branchGod: c.branchGod } : null;
}

export interface LuuNienData {
  year: number;
  name: string;
  age: number;
  period: PeriodView;
  daiVan: { name: string; verdict: string } | null;
}
export function luuNienView(chart: BaziChart, year: number): LuuNienData {
  const ln = luuNien(chart, year);
  return {
    year,
    name: ln.name,
    age: ln.age,
    period: periodView(ln),
    daiVan: ln.daiVan && ln.daiVanReading ? { name: ln.daiVan.name, verdict: verdictLabel(ln.daiVanReading.score) } : null,
  };
}

/** Phần "Đại vận + lưu niên" phụ thuộc năm đang xem. */
export function vanOfYear(chart: BaziChart, year: number) {
  return { year, cur: daiVanCur(chart, year), luuNien: luuNienView(chart, year) };
}

export function daiVanReading(chart: BaziChart, year: number): PeriodReading | null {
  const dv = currentDaiVan(chart, year);
  return dv ? evaluatePeriod(chart, dv.can, dv.chi) : null;
}
