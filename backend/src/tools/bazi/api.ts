// API Bát tự: lá số tứ trụ, vận khí và các trang chủ đề (dụng thần, hỷ kỵ, vượng suy, bản mệnh, can chi).
import { CAN, CHI, KHAC, SINH, napAm } from '../../engine/constants';
import { canOfYear, chiOfYear } from '../../engine/birth';
import { handler, needInput, qInt, ToolInputError, type ToolReq } from '../types';
import {
  PILLAR_LABEL, TIET_NAMES, computeBazi, controllerOf, evaluatePeriod, luuNien, parentOf, pillarsAt, roleOf,
  type BaziChart, type GodRole,
} from './engine';
import {
  CAN_INFO, CHI_INFO, DISCLAIMER, GROUP_INFO, HANH_INFO, NAP_AM_INFO, ROLE_LABEL, ROLE_TONE, TEN_GOD_INFO, TRUONG_SINH_INFO,
} from './data';
import { groupNameOf, verdictLabel } from './helpers';
import {
  daiVan, daiVanCur, daiVanReading, dayMaster, elements, gods, groupLegend, hanhApply, nowVN, periodView, pillarTable,
  relations, roleView, strength, thanSat, vanOfYear, type PeriodView, type Tone,
} from './view';

const chartOf = (req: ToolReq) => computeBazi(needInput(req));
const pad2 = (n: number) => String(n).padStart(2, '0');
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

// ---------------------------------------------------------------- ngữ cảnh AI dùng chung
function chartContext(c: BaziChart): string[] {
  const g = c.gods;
  return [
    `Tứ trụ của ${c.name} (${c.gender === 'nam' ? 'nam' : 'nữ'}): ${c.pillars.map((p) => `trụ ${p.label.toLowerCase()} ${p.canName} ${p.chiName}`).join(', ')}${c.hasHour ? '' : ' (không rõ giờ sinh)'}.`,
    `Nhật chủ ${c.dayMaster.name} (${c.dayMaster.yang ? 'dương' : 'âm'} ${c.dayMaster.hanh}); vượng suy: ${c.strength.level} (${c.strength.score}/100).`,
    `Ngũ hành: ${Object.entries(c.tallyPct).map(([h, v]) => `${h} ${v}%`).join(', ')}.`,
    `Dụng thần ${g.dung}, hỷ thần ${g.hy}, nhàn thần ${g.nhan}, cừu thần ${g.cuu}, kỵ thần ${g.ky}.`,
    ...g.method.map((m) => `- ${m}`),
    g.dieuHauNote ? `Điều hầu: ${g.dieuHauNote}` : '',
    c.relations.length ? `Quan hệ can chi: ${c.relations.map((r) => r.text).join('; ')}.` : '',
  ].filter(Boolean);
}

function periodContext(label: string, p: PeriodView): string {
  return `${label}: ${p.name} — ${p.score}/100 (${p.verdict}); can là ${p.stemGod} (${p.stemRoleLabel.toLowerCase()}), chi mang khí ${p.branchGod} (${p.branchRoleLabel.toLowerCase()}). ${p.advice}`;
}

// ---------------------------------------------------------------- Bát tự (lá số đầy đủ)
const MIN_YEAR = 1800;
const MAX_YEAR = 2300;

function batTu(req: ToolReq) {
  const chart = chartOf(req);
  const s = chart.solar;
  const time = chart.clock ? `${pad2(chart.clock.hour)}:${pad2(chart.clock.minute)}` : 'không rõ giờ';
  const year = req.input?.viewYear ?? nowVN().year;
  return {
    name: chart.name,
    notes: chart.notes,
    dateLine: `Dương lịch ${s.day}/${s.month}/${s.year}, ${time} · Âm lịch ${chart.lunar.day}/${chart.lunar.month}${chart.lunar.leap ? ' nhuận' : ''}/${chart.lunar.year} · Giờ Việt Nam (UTC+7)`,
    table: pillarTable(chart),
    elements: elements(chart),
    thanSat: thanSat(chart),
    dayMaster: dayMaster(chart),
    strength: strength(chart),
    gods: gods(chart),
    groupLegend: groupLegend(chart),
    relations: relations(chart),
    daiVan: daiVan(chart),
    /** Đại vận đang đi + lưu niên của năm đang xem (mặc định năm `xem` hoặc năm nay). */
    van: vanOfYear(chart, year),
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- Vận khí hôm nay
function vanKhi(req: ToolReq) {
  const chart = chartOf(req);
  const now = nowVN();
  const p = pillarsAt(now.day, now.month, now.year, now.hour, now.minute);
  const dayR = evaluatePeriod(chart, p.day[0], p.day[1]);
  const monthR = evaluatePeriod(chart, p.month[0], p.month[1]);
  const yearR = evaluatePeriod(chart, p.year[0], p.year[1]);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.UTC(now.year, now.month - 1, now.day + i, 12));
    const q = pillarsAt(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear(), 12);
    const r = periodView(evaluatePeriod(chart, q.day[0], q.day[1]));
    const tone: Tone = r.score >= 56 ? 'good' : r.score >= 45 ? 'mid' : 'bad';
    return {
      weekday: WD[d.getUTCDay()],
      date: `${d.getUTCDate()}/${d.getUTCMonth() + 1}`,
      canName: r.canName,
      chiName: r.chiName,
      canHanh: r.canHanh,
      score: r.score,
      tone,
      title: `${r.name}: ${r.verdict}`,
    };
  });
  const dvr = daiVanReading(chart, now.year);
  const overall = Math.round(dayR.score * 0.4 + monthR.score * 0.3 + yearR.score * 0.2 + (dvr?.score ?? 50) * 0.1);
  const dung = HANH_INFO[chart.gods.dung];
  return {
    name: chart.name,
    notes: chart.notes,
    dayMaster: { name: chart.dayMaster.name, hanh: chart.dayMaster.hanh },
    strengthLevel: chart.strength.level,
    dung: chart.gods.dung,
    ky: chart.gods.ky,
    overall,
    overallVerdict: verdictLabel(overall),
    dungTip: { colors: dung.colors, direction: dung.direction, habits: dung.habits },
    today: {
      sub: `${now.day}/${now.month}/${now.year} — ngày ${CAN[p.day[0]]} ${CHI[p.day[1]]}`,
      period: periodView(dayR),
    },
    week,
    month: {
      sub: `Tháng tiết ${TIET_NAMES[p.monthIdx]} (tháng ${CHI[p.month[1]]}) — tính theo tiết khí, không theo tháng âm`,
      period: periodView(monthR),
    },
    year: { sub: 'Năm can chi tính từ Lập Xuân', period: periodView(yearR) },
    daiVan: daiVan(chart),
    daiVanCur: daiVanCur(chart, now.year),
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Dụng thần
function dungThan(req: ToolReq) {
  const chart = chartOf(req);
  const g = chart.gods;
  const group = groupNameOf(chart, g.dung);
  return {
    notes: chart.notes,
    strength: strength(chart),
    gods: gods(chart, ['dụng', 'hỷ', 'kỵ']),
    dmName: chart.dayMaster.name,
    dmHanh: chart.dayMaster.hanh,
    dung: g.dung,
    dungGroup: group,
    dungGroupInfo: GROUP_INFO[group],
    dungApply: hanhApply(g.dung),
    hyApply: hanhApply(g.hy),
    ky: g.ky,
    kyColors: HANH_INFO[g.ky].colors,
    dieuHauNote: g.dieuHauNote,
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Hỷ kỵ thần
const ROLE_TEXT: Record<GodRole, string> = {
  dụng: 'Hành then chốt giúp lá số cân bằng — nên chủ động bổ sung.',
  hỷ: 'Hành hỗ trợ dụng thần — có lợi, dùng đi kèm dụng thần.',
  nhàn: 'Hành trung tính — không ảnh hưởng nhiều, dùng tùy hoàn cảnh.',
  cừu: 'Hành tiếp sức cho kỵ thần hoặc cùng phe gây mất cân bằng — dùng vừa phải.',
  kỵ: 'Hành làm lá số lệch thêm — nên hạn chế, nhất là khi đưa ra quyết định lớn.',
};

function hyKyThan(req: ToolReq) {
  const chart = chartOf(req);
  const roles: GodRole[] = ['dụng', 'hỷ', 'nhàn', 'cừu', 'kỵ'];
  const y0 = nowVN().year;
  return {
    notes: chart.notes,
    gods: gods(chart),
    rows: roles.map((r) => {
      const v = roleView(chart, r);
      const i = HANH_INFO[v.hanh];
      return { ...v, desc: `${ROLE_TEXT[r]} Màu: ${i.colors}; hướng: ${i.direction}.` };
    }),
    years: Array.from({ length: 10 }, (_, i) => {
      const y = luuNien(chart, y0 + i);
      return { year: y.year, name: y.name, label: ROLE_LABEL[y.stemRole], tone: ROLE_TONE[y.stemRole], stemGod: y.stemGod };
    }),
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Vượng suy
function vuongSuy(req: ToolReq) {
  const chart = chartOf(req);
  return {
    notes: chart.notes,
    strength: strength(chart),
    elements: elements(chart),
    dmName: chart.dayMaster.name,
    truongSinh: chart.pillars.map((p) => ({
      key: p.key,
      label: `Trụ ${PILLAR_LABEL[p.key].toLowerCase()} (${p.chiName})`,
      truongSinh: p.truongSinh,
      info: TRUONG_SINH_INFO[p.truongSinh] ?? '',
    })),
    gods: gods(chart, ['dụng', 'hỷ', 'kỵ']),
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Ngũ hành bản mệnh
function banMenh(req: ToolReq) {
  const chart = chartOf(req);
  const ly = chart.lunar.year;
  const c = canOfYear(ly);
  const z = chiOfYear(ly);
  const na = napAm(c, z);
  const h = na.hanh;
  const sinhRa = parentOf(h);
  const khacMinh = controllerOf(h);
  const bzYear = chart.pillars[0];
  const diff = bzYear.can !== c || bzYear.chi !== z;
  const role = roleOf(chart.gods, h);
  const I = HANH_INFO[h];
  const S = HANH_INFO[sinhRa];
  const K = HANH_INFO[khacMinh];
  return {
    notes: chart.notes,
    menh: { name: na.name, hanh: h },
    yearLabel: `Năm ${CAN[c]} ${CHI[z]} (${ly})`,
    info: NAP_AM_INFO[na.name] ?? '',
    nature: I.nature,
    /** Trụ năm bát tự khác năm âm lịch (sinh trước Lập Xuân). */
    baziYear: diff ? { canName: bzYear.canName, chiName: bzYear.chiName, napAm: bzYear.napAm.name } : null,
    sinhRa,
    sinhCho: SINH[h],
    khac: KHAC[h],
    khacMinh,
    apply: {
      colors: I.colors,
      colorsSinh: S.colors,
      colorsAvoid: K.colors,
      direction: I.direction,
      directionSinh: S.direction,
      numbers: `${I.numbers}, ${S.numbers}`,
      careers: I.careers,
      careersAvoid: K.careers,
    },
    dung: chart.gods.dung,
    hy: chart.gods.hy,
    role: { label: ROLE_LABEL[role], tone: ROLE_TONE[role] },
    conflict: role === 'kỵ' || role === 'cừu',
    disclaimer: DISCLAIMER,
  };
}

// ---------------------------------------------------------------- chủ đề: Thiên can địa chi
const PILLAR_MEANING: Record<string, string> = {
  year: 'Trụ năm: gốc gác, ông bà, giai đoạn thơ ấu và môi trường xã hội rộng.',
  month: 'Trụ tháng: cha mẹ, anh chị em, môi trường học tập – sự nghiệp thời trẻ; là lệnh tháng quyết định khí hậu của lá số.',
  day: 'Trụ ngày: bản thân (can) và người bạn đời (chi); phản ánh đời sống riêng tư.',
  hour: 'Trụ giờ: con cái, kế hoạch tương lai và giai đoạn về sau.',
};

function canChi(req: ToolReq) {
  const chart = chartOf(req);
  const table = pillarTable(chart);
  return {
    notes: chart.notes,
    table,
    details: table.pillars.map((p) => ({
      ...p,
      canImage: CAN_INFO[p.can].image.toLowerCase(),
      canText: CAN_INFO[p.can].text,
      tenGodInfo: p.canTenGod ? TEN_GOD_INFO[p.canTenGod as keyof typeof TEN_GOD_INFO] : null,
      chiInfo: CHI_INFO[p.chi],
      meaning: PILLAR_MEANING[p.key],
    })),
    relations: relations(chart),
    disclaimer: DISCLAIMER,
  };
}

export const handlers = {
  'bat-tu': handler({
    run: batTu,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      `Đại vận: khởi vận ${r.daiVan.startYears} tuổi ${r.daiVan.startMonths} tháng, đi ${r.daiVan.forward ? 'thuận' : 'nghịch'}: ${r.daiVan.pillars.map((p) => `${p.name} (${p.fromYear}–${p.toYear}, ${p.tenGod})`).join('; ')}.`,
      r.van.cur ? `Đại vận đang đi (năm ${r.van.year}): ${r.van.cur.name} — can vận ${r.van.cur.tenGod}.` : '',
      periodContext(`Lưu niên ${r.van.year}`, r.van.luuNien.period),
      r.thanSat.hits.length ? `Thần sát: ${r.thanSat.hits.map((s) => `${s.name} (${s.where})`).join('; ')}.` : '',
    ].filter(Boolean).join('\n'),
  }),
  'bat-tu.van': handler({
    run(req) {
      const y = qInt(req.q, 'y', MIN_YEAR, MAX_YEAR);
      if (y === undefined) throw new ToolInputError('Năm xem không hợp lệ.');
      return vanOfYear(chartOf(req), y);
    },
    context: (r) => [
      r.cur ? `Đại vận đang đi (năm ${r.year}): ${r.cur.name} — can vận ${r.cur.tenGod}.` : '',
      periodContext(`Lưu niên ${r.year}`, r.luuNien.period),
    ].filter(Boolean).join('\n'),
  }),
  'van-khi': handler({
    run: vanKhi,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      `Chỉ số vận khí tổng hợp hôm nay: ${r.overall}/100 (${r.overallVerdict}).`,
      periodContext(`Hôm nay (${r.today.sub})`, r.today.period),
      periodContext('Tháng này', r.month.period),
      periodContext('Năm nay', r.year.period),
      `7 ngày tới: ${r.week.map((d) => `${d.weekday} ${d.date} ${d.canName} ${d.chiName} ${d.score}`).join('; ')}.`,
      r.daiVanCur ? `Đại vận đang đi: ${r.daiVanCur.name} (${r.daiVanCur.tenGod}).` : '',
      `Gợi ý bổ trợ: màu ${r.dungTip.colors}; hướng ${r.dungTip.direction}; ${r.dungTip.habits}.`,
    ].filter(Boolean).join('\n'),
  }),
  'dung-than': handler({
    run: dungThan,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      `Dụng thần ${r.dung} thuộc nhóm ${r.dungGroup} — ${r.dungGroupInfo}`,
      `Ứng dụng dụng thần: màu ${r.dungApply.colors}; hướng ${r.dungApply.direction}; số ${r.dungApply.numbers}; nghề ${r.dungApply.careers}.`,
      `Bổ trợ hỷ thần ${r.hyApply.h}: màu ${r.hyApply.colors}; hướng ${r.hyApply.direction}.`,
      `Kỵ thần ${r.ky}: hạn chế màu ${r.kyColors}.`,
    ].join('\n'),
  }),
  'hy-ky-than': handler({
    run: hyKyThan,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      ...r.rows.map((x) => `- ${x.label}: ${x.hanh} (${x.group}). ${x.desc}`),
      `10 năm tới (vai trò can năm): ${r.years.map((y) => `${y.year} ${y.name} ${y.label.toLowerCase()}`).join('; ')}.`,
    ].join('\n'),
  }),
  'vuong-suy-ngu-hanh': handler({
    run: vuongSuy,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      `Đắc lệnh: ${r.strength.dacLenh ? 'có' : 'không'} (mùa: ${r.strength.seasonState}); đắc địa: ${r.strength.dacDia ? 'có' : 'không'}${r.strength.roots.length ? ` (gốc ở ${r.strength.roots.join(', ')})` : ''}; đắc thế: ${r.strength.dacThe ? 'có' : 'không'}.`,
      `Hành nổi trội: ${r.elements.top}${r.elements.missing.length ? `; hành vắng: ${r.elements.missing.join(', ')}` : ''}.`,
      `Trường sinh: ${r.truongSinh.map((t) => `${t.label} ${t.truongSinh}`).join('; ')}.`,
    ].join('\n'),
  }),
  'ngu-hanh-ban-menh': handler({
    run: banMenh,
    context: (r) => [
      `Mệnh nạp âm ${r.menh.name} (hành ${r.menh.hanh}), ${r.yearLabel}. ${r.info}`,
      `Tính chất hành ${r.menh.hanh}: ${r.nature}.`,
      r.baziYear ? `Sinh trước Lập Xuân: trụ năm bát tự là ${r.baziYear.canName} ${r.baziYear.chiName} (${r.baziYear.napAm}).` : '',
      `${r.sinhRa} sinh ${r.menh.hanh}; ${r.menh.hanh} sinh ${r.sinhCho}; ${r.menh.hanh} khắc ${r.khac}; ${r.khacMinh} khắc ${r.menh.hanh}.`,
      `Màu hợp: ${r.apply.colors}; ${r.apply.colorsSinh}. Màu nên hạn chế: ${r.apply.colorsAvoid}. Hướng: ${r.apply.direction}. Số: ${r.apply.numbers}. Nghề hợp: ${r.apply.careers}.`,
      `Đối chiếu bát tự: dụng thần ${r.dung}, hỷ thần ${r.hy}; hành bản mệnh là ${r.role.label.toLowerCase()}.`,
    ].filter(Boolean).join('\n'),
  }),
  'thien-can-dia-chi': handler({
    run: canChi,
    context: (r, req) => [
      ...chartContext(chartOf(req)),
      ...r.details.map((p) => `- Trụ ${p.label.toLowerCase()} ${p.canName} ${p.chiName} (${p.napAm.name}): can ${p.canTenGod ?? 'nhật chủ'}; tàng can ${p.hidden.map((h) => `${h.name} (${h.tenGod})`).join(', ')}.`),
    ].join('\n'),
  }),
};
