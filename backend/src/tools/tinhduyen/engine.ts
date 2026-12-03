// Engine tình duyên: hợp tuổi, cung phi bát trạch, bát tự hợp hôn, tên, cung hoàng đạo.
import { CAN, CHI, CON_GIAP, KHAC, SINH, mod12, napAm, type Hanh } from '../../engine/constants';
import { canChiOfYear, chiOfYear, canOfYear, resolveBirth } from '../../engine/birth';
import type { BirthInput, Gender } from '../../engine/chart';
import { CAN_HANH, lifePath } from '../vanmenh/engine';
import { expressionNumber, normalizeName, soulNumber } from '../thansohoc/engine';
import { yearReport, tuoiMu, type YearReport } from '../vanhan/engine';
import { branchRelations, computeBazi, stemRelations, type BaziChart } from '../bazi/engine';

export type Tone = 'good' | 'mid' | 'bad';
export const toneOf = (s: number): Tone => (s >= 70 ? 'good' : s >= 50 ? 'mid' : 'bad');
const clamp = (n: number, a = 5, b = 98) => Math.max(a, Math.min(b, Math.round(n)));

export interface Criterion {
  key: string;
  title: string;
  score: number;
  label: string;
  detail: string;
  weight: number;
}

export function weighted(cs: Criterion[]): number {
  const w = cs.reduce((s, c) => s + c.weight, 0);
  return clamp(cs.reduce((s, c) => s + c.score * c.weight, 0) / w);
}

export function verdictText(score: number): string {
  if (score >= 80) return 'Rất hợp — hai người bổ trợ nhau tốt, dễ đồng lòng xây dựng hạnh phúc.';
  if (score >= 68) return 'Khá hợp — nhiều điểm thuận, chỉ cần vun đắp và nhường nhịn ở vài mặt.';
  if (score >= 52) return 'Trung bình — có hợp có khắc; sự thấu hiểu và cách ứng xử quyết định nhiều hơn tuổi tác.';
  return 'Có nhiều điểm xung khắc theo quan niệm dân gian — cần kiên nhẫn, lắng nghe và dung hòa nhiều hơn.';
}

// ---------------- Con giáp ----------------
export type ChiPair = 'tam-hop' | 'luc-hop' | 'trung' | 'binh' | 'luc-hai' | 'tu-hanh-xung' | 'luc-xung';

export function chiPair(a: number, b: number): ChiPair {
  a = mod12(a);
  b = mod12(b);
  if (a === b) return 'trung';
  if (mod12(a - b) === 6) return 'luc-xung';
  if ((a + b) % 12 === 1) return 'luc-hop';
  if (a % 4 === b % 4) return 'tam-hop';
  if ((a + b) % 12 === 7) return 'luc-hai';
  if (a % 3 === b % 3) return 'tu-hanh-xung';
  return 'binh';
}

const CHI_PAIR_INFO: Record<ChiPair, [number, string, string]> = {
  'tam-hop': [95, 'Tam hợp', 'Hai tuổi cùng nhóm tam hợp — chí hướng gần nhau, dễ đồng lòng, hỗ trợ nhau làm ăn.'],
  'luc-hop': [90, 'Lục hợp', 'Cặp nhị hợp — gắn bó, bù trừ cho nhau, tình cảm êm ấm.'],
  trung: [65, 'Cùng tuổi', 'Cùng con giáp — hiểu nhau nhanh nhưng dễ “cứng đầu” giống nhau, cần biết nhường.'],
  binh: [62, 'Bình hòa', 'Không hợp cũng không xung — mối quan hệ tùy vào sự vun đắp của hai người.'],
  'luc-hai': [38, 'Lục hại', 'Cặp lục hại — dễ hiểu lầm, nghi kỵ nhỏ; nên nói thẳng, tránh để bụng.'],
  'tu-hanh-xung': [35, 'Tứ hành xung', 'Cùng nhóm tứ hành xung — cá tính mạnh, dễ va chạm quan điểm.'],
  'luc-xung': [20, 'Lục xung', 'Cặp đối xung — khác biệt lớn về tính cách và nhịp sống, cần nhiều nhẫn nại.'],
};

export function conGiapCriterion(chiA: number, chiB: number, weight = 25): Criterion {
  const k = chiPair(chiA, chiB);
  const [score, label, text] = CHI_PAIR_INFO[k];
  return {
    key: 'con-giap', title: 'Con giáp', score, label, weight,
    detail: `${CHI[chiA]} (${CON_GIAP[chiA]}) – ${CHI[chiB]} (${CON_GIAP[chiB]}): ${text}`,
  };
}

// ---------------- Ngũ hành ----------------
export type HanhRel = 'same' | 'a-sinh-b' | 'b-sinh-a' | 'a-khac-b' | 'b-khac-a';
export function hanhRel(a: Hanh, b: Hanh): HanhRel {
  if (a === b) return 'same';
  if (SINH[a] === b) return 'a-sinh-b';
  if (SINH[b] === a) return 'b-sinh-a';
  if (KHAC[a] === b) return 'a-khac-b';
  return 'b-khac-a';
}

export function napAmCriterion(a: { name: string; hanh: Hanh }, b: { name: string; hanh: Hanh }, weight = 25): Criterion {
  const r = hanhRel(a.hanh, b.hanh);
  const [score, label, text] =
    r === 'same' ? [72, 'Bình hòa', 'Cùng hành — dễ đồng cảm; tránh để cùng “cứng” hoặc cùng “mềm” quá.']
      : r === 'a-sinh-b' || r === 'b-sinh-a' ? [92, 'Tương sinh', `${r === 'a-sinh-b' ? a.hanh : b.hanh} sinh ${r === 'a-sinh-b' ? b.hanh : a.hanh} — một người nâng đỡ, người kia được bồi đắp.`]
        : [30, 'Tương khắc', `${r === 'a-khac-b' ? a.hanh : b.hanh} khắc ${r === 'a-khac-b' ? b.hanh : a.hanh} — dễ lấn át nhau; nên tìm hành trung gian để hóa giải.`];
  return { key: 'nap-am', title: 'Ngũ hành bản mệnh', score: score as number, label: label as string, weight, detail: `${a.name} (${a.hanh}) – ${b.name} (${b.hanh}): ${text}` };
}

export function canCriterion(canA: number, canB: number, weight = 15): Criterion {
  const ha = CAN_HANH[canA];
  const hb = CAN_HANH[canB];
  let score: number, label: string, text: string;
  if (Math.abs(canA - canB) === 5) [score, label, text] = [92, 'Ngũ hợp', 'Thiên can ngũ hợp — tâm ý dễ hòa, có duyên gắn bó.'];
  else if (Math.abs(canA - canB) === 6) [score, label, text] = [28, 'Tương xung', 'Thiên can tương xung — cách nghĩ, cách làm dễ ngược nhau.'];
  else if (canA === canB) [score, label, text] = [65, 'Trùng can', 'Cùng thiên can — giống nhau nhiều, dễ cạnh tranh ngầm.'];
  else {
    const r = hanhRel(ha, hb);
    [score, label, text] = r === 'same' ? [68, 'Bình hòa', 'Can cùng hành — bình hòa.']
      : r === 'a-sinh-b' || r === 'b-sinh-a' ? [80, 'Tương sinh', 'Can tương sinh — hỗ trợ nhau.']
        : [40, 'Tương khắc', 'Can tương khắc — cần dung hòa.'];
  }
  return { key: 'thien-can', title: 'Thiên can', score, label, weight, detail: `${CAN[canA]} (${ha}) – ${CAN[canB]} (${hb}): ${text}` };
}

// ---------------- Cung phi bát trạch ----------------
export interface Quai { so: number; name: string; hanh: Hanh; nhom: 'Đông tứ mệnh' | 'Tây tứ mệnh' }
const QUAI: Record<number, Omit<Quai, 'so'>> = {
  1: { name: 'Khảm', hanh: 'Thủy', nhom: 'Đông tứ mệnh' },
  2: { name: 'Khôn', hanh: 'Thổ', nhom: 'Tây tứ mệnh' },
  3: { name: 'Chấn', hanh: 'Mộc', nhom: 'Đông tứ mệnh' },
  4: { name: 'Tốn', hanh: 'Mộc', nhom: 'Đông tứ mệnh' },
  6: { name: 'Càn', hanh: 'Kim', nhom: 'Tây tứ mệnh' },
  7: { name: 'Đoài', hanh: 'Kim', nhom: 'Tây tứ mệnh' },
  8: { name: 'Cấn', hanh: 'Thổ', nhom: 'Tây tứ mệnh' },
  9: { name: 'Ly', hanh: 'Hỏa', nhom: 'Đông tứ mệnh' },
};

/** Cung phi theo năm âm lịch: nam (2 − năm) mod 9, nữ (năm − 5) mod 9; 0→9; số 5 → Khôn (nam) / Cấn (nữ). */
export function cungPhi(lunarYear: number, gender: Gender): Quai {
  let n = gender === 'nam' ? (((2 - lunarYear) % 9) + 9) % 9 : (((lunarYear - 5) % 9) + 9) % 9;
  if (n === 0) n = 9;
  if (n === 5) n = gender === 'nam' ? 2 : 8;
  return { so: n, ...QUAI[n] };
}

export type DuNien = 'Sinh Khí' | 'Diên Niên' | 'Thiên Y' | 'Phục Vị' | 'Họa Hại' | 'Lục Sát' | 'Ngũ Quỷ' | 'Tuyệt Mệnh';
const DU_NIEN_PAIRS: Record<Exclude<DuNien, 'Phục Vị'>, [number, number][]> = {
  'Sinh Khí': [[1, 4], [2, 8], [3, 9], [6, 7]],
  'Thiên Y': [[1, 3], [2, 7], [4, 9], [6, 8]],
  'Diên Niên': [[1, 9], [2, 6], [3, 4], [7, 8]],
  'Tuyệt Mệnh': [[1, 2], [3, 7], [4, 8], [6, 9]],
  'Ngũ Quỷ': [[1, 8], [2, 4], [3, 6], [7, 9]],
  'Lục Sát': [[1, 6], [2, 9], [3, 8], [4, 7]],
  'Họa Hại': [[1, 7], [2, 3], [4, 6], [8, 9]],
};

export function duNien(a: number, b: number): DuNien {
  if (a === b) return 'Phục Vị';
  for (const [k, pairs] of Object.entries(DU_NIEN_PAIRS)) if (pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return k as DuNien;
  throw new Error(`Không xác định được du niên ${a}-${b}`);
}

export const DU_NIEN_INFO: Record<DuNien, [number, string]> = {
  'Sinh Khí': [95, 'Sinh Khí — đại cát: vượng tài lộc, con cháu, gia đạo hưng thịnh.'],
  'Diên Niên': [90, 'Diên Niên (Phúc Đức) — cát: vợ chồng hòa thuận, bền lâu.'],
  'Thiên Y': [85, 'Thiên Y — cát: sức khỏe tốt, gặp quý nhân giúp đỡ.'],
  'Phục Vị': [75, 'Phục Vị — tiểu cát: bình yên, ổn định.'],
  'Họa Hại': [40, 'Họa Hại — tiểu hung: dễ thị phi, bất hòa nhỏ.'],
  'Lục Sát': [35, 'Lục Sát — hung: dễ cãi vã, hao tổn tình cảm.'],
  'Ngũ Quỷ': [25, 'Ngũ Quỷ — hung: dễ gặp trục trặc, mâu thuẫn bất ngờ.'],
  'Tuyệt Mệnh': [15, 'Tuyệt Mệnh — đại hung theo bát trạch: cần hóa giải bằng hướng nhà, hướng giường hợp mệnh.'],
};

export function cungPhiCriterion(qa: Quai, qb: Quai, weight = 20): Criterion {
  const d = duNien(qa.so, qb.so);
  const [score, text] = DU_NIEN_INFO[d];
  return {
    key: 'cung-phi', title: 'Cung phi bát trạch', score, label: d, weight,
    detail: `${qa.name} (${qa.nhom}) – ${qb.name} (${qb.nhom}): ${text}`,
  };
}

// ---------------- Thần số học ----------------
const NUM_GROUP = (n: number) => [0, 0, 1, 2, 1, 0, 2, 0, 1, 2][n]; // 1-5-7 trí tuệ · 2-4-8 thực tế · 3-6-9 sáng tạo
const GROUP_NAME = ['Trí tuệ (1-5-7)', 'Thực tế (2-4-8)', 'Cảm xúc – sáng tạo (3-6-9)'];
const TENSE: [number, number][] = [[4, 5], [1, 8], [3, 4], [2, 5], [7, 8]];
export const singleDigit = (n: number) => (n === 11 ? 2 : n === 22 ? 4 : n === 33 ? 6 : n);

export function numberCompat(x: number, y: number): { score: number; label: string; text: string } {
  const a = singleDigit(x);
  const b = singleDigit(y);
  if (TENSE.some(([p, q]) => (p === a && q === b) || (p === b && q === a)))
    return { score: 45, label: 'Cần dung hòa', text: `Số ${a} và ${b} có nhịp sống khác nhau — một bên cần ổn định, bên kia cần tự do hoặc khẳng định.` };
  if (a === b) return { score: 75, label: 'Đồng điệu', text: `Cùng số ${a} — hiểu nhau sâu nhưng dễ chung khuyết điểm.` };
  if (NUM_GROUP(a) === NUM_GROUP(b)) return { score: 88, label: 'Cùng nhóm', text: `Cùng nhóm ${GROUP_NAME[NUM_GROUP(a)]} — cách nghĩ và giá trị sống gần nhau.` };
  return { score: 62, label: 'Bổ sung', text: `Nhóm ${GROUP_NAME[NUM_GROUP(a)]} và ${GROUP_NAME[NUM_GROUP(b)]} — khác biệt có thể bù trừ nếu biết tôn trọng.` };
}

export function lifePathCriterion(lpA: number, lpB: number, weight = 15): Criterion {
  const c = numberCompat(lpA, lpB);
  return { key: 'so-chu-dao', title: 'Số chủ đạo', score: c.score, label: c.label, weight, detail: `${lpA} – ${lpB}: ${c.text}` };
}

// ---------------- Se duyên ----------------
export interface PersonBasics {
  input: BirthInput;
  label: string;
  lunarYear: number;
  can: number;
  chi: number;
  canChi: string;
  napAm: { name: string; hanh: Hanh };
  quai: Quai;
  lifePath: number;
  solar: { day: number; month: number; year: number };
}

export function basics(input: BirthInput, label: string): PersonBasics {
  const b = resolveBirth(input);
  const y = b.lunar.year;
  const can = canOfYear(y);
  const chi = chiOfYear(y);
  return {
    input, label: input.name || label, lunarYear: y, can, chi, canChi: canChiOfYear(y),
    napAm: napAm(can, chi), quai: cungPhi(y, input.gender),
    lifePath: lifePath(b.solar.year, b.solar.month, b.solar.day),
    solar: { day: b.solar.day, month: b.solar.month, year: b.solar.year },
  };
}

export interface SeDuyenResult { a: PersonBasics; b: PersonBasics; criteria: Criterion[]; score: number; verdict: string }

export function seDuyen(ia: BirthInput, ib: BirthInput): SeDuyenResult {
  const a = basics(ia, 'Bạn');
  const b = basics(ib, 'Người ấy');
  const criteria = [
    conGiapCriterion(a.chi, b.chi),
    napAmCriterion(a.napAm, b.napAm),
    canCriterion(a.can, b.can),
    cungPhiCriterion(a.quai, b.quai),
    lifePathCriterion(a.lifePath, b.lifePath),
  ];
  const score = weighted(criteria);
  return { a, b, criteria, score, verdict: verdictText(score) };
}

// ---------------- Xem tuổi kết hôn ----------------
export interface MarriageYear {
  year: number;
  canChi: string;
  age: number;
  report: YearReport;
  issues: string[];
  level: Tone;
  partner?: { age: number; issues: string[]; level: Tone };
}

function marriageIssues(r: YearReport, gender: Gender): { issues: string[]; level: Tone } {
  const issues: string[] = [];
  let bad = false;
  let warn = false;
  if (r.kimLau.pham) {
    issues.push(gender === 'nu' ? `Phạm ${r.kimLau.kind}` : `${r.kimLau.kind} (thường chỉ xét cho nữ)`);
    if (gender === 'nu') bad = true;
  }
  if (r.tamTai.pos !== null) {
    issues.push(`Tam Tai (${r.tamTai.posLabel})`);
    warn = true;
  }
  if (r.thaiTue.kinds.includes('xung')) {
    issues.push('Xung Thái Tuế');
    bad = true;
  } else if (r.thaiTue.kinds.includes('trực')) {
    issues.push('Năm tuổi (Trực Thái Tuế)');
    warn = true;
  } else if (r.thaiTue.kinds.length) {
    issues.push(r.thaiTue.kinds.map((k) => k[0].toUpperCase() + k.slice(1)).join(', ') + ' Thái Tuế');
  }
  if (r.hoangOc && !r.hoangOc.good) issues.push(`${r.hoangOc.name} (xét khi làm nhà)`);
  return { issues, level: bad ? 'bad' : warn ? 'mid' : 'good' };
}

const worse = (x: Tone, y: Tone): Tone => (x === 'bad' || y === 'bad' ? 'bad' : x === 'mid' || y === 'mid' ? 'mid' : 'good');

export function marriageYears(main: BirthInput, fromYear: number, count = 10, partner?: BirthInput | null): MarriageYear[] {
  const pm = basics(main, 'Bạn');
  const pp = partner ? basics(partner, 'Người ấy') : null;
  const out: MarriageYear[] = [];
  for (let y = fromYear; y < fromYear + count; y++) {
    if (tuoiMu(pm.lunarYear, y) < 1) continue;
    const r = yearReport(pm.lunarYear, main.gender, y);
    const m = marriageIssues(r, main.gender);
    const row: MarriageYear = { year: y, canChi: canChiOfYear(y), age: r.age, report: r, issues: m.issues, level: m.level };
    if (pp && partner && tuoiMu(pp.lunarYear, y) >= 1) {
      const rp = yearReport(pp.lunarYear, partner.gender, y);
      const p = marriageIssues(rp, partner.gender);
      row.partner = { age: rp.age, issues: p.issues, level: p.level };
      row.level = worse(row.level, p.level);
    }
    out.push(row);
  }
  return out;
}

// ---------------- Bát tự hợp hôn ----------------
export interface HopHonResult {
  a: BaziChart;
  b: BaziChart;
  criteria: Criterion[];
  score: number;
  verdict: string;
}

function dayMasterCriterion(a: BaziChart, b: BaziChart): Criterion {
  const ca = a.dayMaster.can;
  const cb = b.dayMaster.can;
  const head = `${a.dayMaster.name} ${a.dayMaster.hanh} – ${b.dayMaster.name} ${b.dayMaster.hanh}`;
  const sr = stemRelations(ca, cb);
  const base = { key: 'nhat-chu', title: 'Nhật chủ (can ngày)', weight: 30 };
  if (sr.some((r) => r.kind === 'Thiên can ngũ hợp'))
    return { ...base, score: 95, label: 'Ngũ hợp', detail: `${head}: thiên can ngũ hợp (${sr[0].detail}) — cặp nhật chủ hút nhau tự nhiên, rất có duyên vợ chồng.` };
  if (sr.some((r) => r.kind === 'Thiên can tương xung'))
    return { ...base, score: 30, label: 'Tương xung', detail: `${head}: nhật chủ tương xung — cá tính đối lập, dễ tranh cãi.` };
  const r = hanhRel(a.dayMaster.hanh, b.dayMaster.hanh);
  const male = a.gender === 'nam' ? 'a' : b.gender === 'nam' ? 'b' : null;
  if ((r === 'a-khac-b' && male === 'a' && b.gender === 'nu') || (r === 'b-khac-a' && male === 'b' && a.gender === 'nu'))
    return { ...base, score: 85, label: 'Đúng ngôi', detail: `${head}: nhật chủ nam khắc nhật chủ nữ — với nam, vợ là Tài tinh; với nữ, chồng là Quan tinh: đúng ngôi phu thê.` };
  if (r === 'a-khac-b' || r === 'b-khac-a')
    return { ...base, score: 42, label: 'Tương khắc', detail: `${head}: nhật chủ tương khắc ngược ngôi — một bên dễ lấn át, cần mềm mỏng.` };
  if (r === 'same') return { ...base, score: 66, label: 'Tỷ hòa', detail: `${head}: cùng hành — như bạn đồng hành, bình đẳng nhưng dễ cạnh tranh.` };
  return { ...base, score: 80, label: 'Tương sinh', detail: `${head}: nhật chủ tương sinh — một người nâng đỡ, chăm lo cho người kia.` };
}

function phuTheCriterion(a: BaziChart, b: BaziChart): Criterion {
  const da = a.pillars[2].chi;
  const db = b.pillars[2].chi;
  const rels = branchRelations(da, db);
  if (da !== db && da % 4 === db % 4 && !rels.some((r) => r.kind === 'Bán hợp')) rels.push({ kind: 'Tam hợp', detail: 'cùng nhóm tam hợp' });
  const kinds = rels.map((r) => r.kind);
  let score = 60;
  let label = 'Bình hòa';
  if (kinds.includes('Lục xung')) [score, label] = [25, 'Lục xung'];
  else if (kinds.includes('Tương hình')) [score, label] = [35, 'Tương hình'];
  else if (kinds.includes('Tương hại')) [score, label] = [45, 'Tương hại'];
  else if (kinds.includes('Lục hợp')) [score, label] = [92, 'Lục hợp'];
  else if (kinds.includes('Tam hợp')) [score, label] = [88, 'Tam hợp'];
  else if (kinds.includes('Bán hợp')) [score, label] = [80, 'Bán hợp'];
  else if (kinds.includes('Tự hình')) [score, label] = [50, 'Tự hình'];
  const text =
    score >= 80 ? 'cung phu thê hòa hợp — đời sống vợ chồng gắn bó, ấm áp.'
      : score >= 55 ? 'cung phu thê bình hòa — không xung không hợp, hạnh phúc do vun đắp.'
        : 'cung phu thê có xung/hình/hại — dễ bất đồng trong sinh hoạt chung, nên dành thời gian thấu hiểu.';
  return {
    key: 'phu-the', title: 'Cung phu thê (chi ngày)', score, label, weight: 30,
    detail: `${CHI[da]} – ${CHI[db]}: ${rels.map((r) => r.kind + (r.detail ? ` (${r.detail})` : '')).join(', ') || 'không có quan hệ đặc biệt'}; ${text}`,
  };
}

function nguHanhCriterion(a: BaziChart, b: BaziChart): Criterion {
  const give = (x: BaziChart, y: BaziChart) => (y.tallyPct[x.gods.dung] + y.tallyPct[x.gods.hy] * 0.6 - y.tallyPct[x.gods.ky] * 0.6);
  const fit = give(a, b) + give(b, a);
  const score = clamp(45 + fit * 0.9, 15, 96);
  return {
    key: 'ngu-hanh', title: 'Ngũ hành bổ sung', score, weight: 25,
    label: score >= 70 ? 'Bổ trợ tốt' : score >= 50 ? 'Bổ trợ vừa' : 'Ít bổ trợ',
    detail: `${a.name || 'Bạn'} cần ${a.gods.dung} (dụng), ${a.gods.hy} (hỷ) — tứ trụ người ấy có ${a.gods.dung} ${b.tallyPct[a.gods.dung]}%, ${a.gods.hy} ${b.tallyPct[a.gods.hy]}%. ` +
      `${b.name || 'Người ấy'} cần ${b.gods.dung}, ${b.gods.hy} — tứ trụ của bạn có ${b.gods.dung} ${a.tallyPct[b.gods.dung]}%, ${b.gods.hy} ${a.tallyPct[b.gods.hy]}%. ` +
      (score >= 70 ? 'Hai lá số bù cho nhau chỗ thiếu — ở cạnh nhau dễ thuận việc.' : score >= 50 ? 'Có bổ trợ một phần.' : 'Hành mỗi người cần lại ít ở người kia, thậm chí trùng kỵ thần — nên chủ động hỗ trợ nhau bằng hành động.'),
  };
}

export function hopHon(ia: BirthInput, ib: BirthInput): HopHonResult {
  const a = computeBazi(ia);
  const b = computeBazi(ib);
  const criteria = [
    dayMasterCriterion(a, b),
    phuTheCriterion(a, b),
    nguHanhCriterion(a, b),
    { ...conGiapCriterion(a.pillars[0].chi, b.pillars[0].chi, 15), title: 'Trụ năm (con giáp)' },
  ];
  const score = weighted(criteria);
  return { a, b, criteria, score, verdict: verdictText(score) };
}

// ---------------- Bói tình yêu theo tên ----------------
export const FLAMES = ['Bạn bè', 'Người yêu', 'Thương mến', 'Vợ chồng', 'Oan gia', 'Anh em'] as const;
export const FLAMES_TEXT: Record<(typeof FLAMES)[number], string> = {
  'Bạn bè': 'Hai bạn hợp làm bạn tri kỷ — vui vẻ, thoải mái, chẳng cần giữ kẽ.',
  'Người yêu': 'Có “phản ứng hóa học” — dễ rung động và lãng mạn bên nhau.',
  'Thương mến': 'Tình cảm dịu dàng, quan tâm nhau một cách nhẹ nhàng, bền bỉ.',
  'Vợ chồng': 'Duyên vợ chồng — hợp để cùng nhau xây tổ ấm lâu dài.',
  'Oan gia': 'Oan gia ngõ hẹp — hay cãi nhưng không rời được nhau.',
  'Anh em': 'Thân như người nhà — che chở và tin cậy nhau.',
};

/** Gạch chữ cái chung của hai tên (mỗi chữ khớp một lần), trả về số chữ còn lại. */
export function cancelLetters(a: string, b: string): { restA: string; restB: string; count: number } {
  const xa = normalizeName(a).replace(/ /g, '').split('');
  const xb = normalizeName(b).replace(/ /g, '').split('');
  const restA: string[] = [];
  for (const ch of xa) {
    const i = xb.indexOf(ch);
    if (i >= 0) xb.splice(i, 1);
    else restA.push(ch);
  }
  return { restA: restA.join(''), restB: xb.join(''), count: restA.length + xb.length };
}

export function flames(count: number): (typeof FLAMES)[number] {
  const list = [...FLAMES];
  if (count <= 0) return 'Vợ chồng';
  let i = 0;
  while (list.length > 1) {
    i = (i + count - 1) % list.length;
    list.splice(i, 1);
  }
  return list[0];
}

/** Trò “LOVES”: đếm L, O, V, E, S trong hai tên rồi cộng cặp kề nhau tới khi còn 2 chữ số. */
export function lovesPercent(a: string, b: string): { counts: number[]; steps: number[][]; percent: number } {
  const s = normalizeName(a + ' ' + b);
  const counts = ['L', 'O', 'V', 'E', 'S'].map((c) => s.split('').filter((x) => x === c).length);
  const steps: number[][] = [counts];
  let cur = counts;
  let guard = 0;
  while (cur.length > 2 && guard++ < 20) {
    const next: number[] = [];
    for (let i = 0; i < cur.length - 1; i++) next.push((cur[i] + cur[i + 1]) % 10);
    steps.push(next);
    cur = next;
  }
  const raw = cur.length === 2 ? cur[0] * 10 + cur[1] : cur[0] ?? 0;
  return { counts, steps, percent: Math.max(12, Math.min(99, raw || 50)) };
}

export interface NameLoveResult {
  a: { name: string; expression: number; soul: number };
  b: { name: string; expression: number; soul: number };
  expr: ReturnType<typeof numberCompat>;
  soul: ReturnType<typeof numberCompat>;
  cancel: ReturnType<typeof cancelLetters>;
  flames: (typeof FLAMES)[number];
  loves: ReturnType<typeof lovesPercent>;
  score: number;
}

export function nameLove(nameA: string, nameB: string): NameLoveResult {
  if (!normalizeName(nameA) || !normalizeName(nameB)) throw new Error('Vui lòng nhập tên của cả hai người.');
  const a = { name: nameA.trim(), expression: expressionNumber(nameA), soul: soulNumber(nameA) };
  const b = { name: nameB.trim(), expression: expressionNumber(nameB), soul: soulNumber(nameB) };
  const expr = numberCompat(a.expression, b.expression);
  const soul = numberCompat(a.soul, b.soul);
  const cancel = cancelLetters(nameA, nameB);
  const loves = lovesPercent(nameA, nameB);
  const score = clamp(soul.score * 0.35 + expr.score * 0.3 + loves.percent * 0.35);
  return { a, b, expr, soul, cancel, flames: flames(cancel.count), loves, score };
}

// ---------------- Cung hoàng đạo ----------------
export type Element = 'Lửa' | 'Đất' | 'Khí' | 'Nước';
export type Modality = 'Tiên phong' | 'Kiên định' | 'Linh hoạt';
export interface Sign { idx: number; name: string; latin: string; symbol: string; from: [number, number]; to: [number, number]; element: Element; modality: Modality; trait: string }

export const SIGNS: Sign[] = [
  { idx: 0, name: 'Bạch Dương', latin: 'Aries', symbol: '♈', from: [21, 3], to: [19, 4], element: 'Lửa', modality: 'Tiên phong', trait: 'nhiệt huyết, thẳng thắn, thích dẫn đầu' },
  { idx: 1, name: 'Kim Ngưu', latin: 'Taurus', symbol: '♉', from: [20, 4], to: [20, 5], element: 'Đất', modality: 'Kiên định', trait: 'điềm tĩnh, chung thủy, coi trọng sự ổn định' },
  { idx: 2, name: 'Song Tử', latin: 'Gemini', symbol: '♊', from: [21, 5], to: [21, 6], element: 'Khí', modality: 'Linh hoạt', trait: 'nhanh nhạy, hoạt ngôn, tò mò' },
  { idx: 3, name: 'Cự Giải', latin: 'Cancer', symbol: '♋', from: [22, 6], to: [22, 7], element: 'Nước', modality: 'Tiên phong', trait: 'tình cảm, chu đáo, gắn bó gia đình' },
  { idx: 4, name: 'Sư Tử', latin: 'Leo', symbol: '♌', from: [23, 7], to: [22, 8], element: 'Lửa', modality: 'Kiên định', trait: 'tự tin, hào phóng, thích được ghi nhận' },
  { idx: 5, name: 'Xử Nữ', latin: 'Virgo', symbol: '♍', from: [23, 8], to: [22, 9], element: 'Đất', modality: 'Linh hoạt', trait: 'tỉ mỉ, thực tế, cầu toàn' },
  { idx: 6, name: 'Thiên Bình', latin: 'Libra', symbol: '♎', from: [23, 9], to: [23, 10], element: 'Khí', modality: 'Tiên phong', trait: 'hòa nhã, công bằng, yêu cái đẹp' },
  { idx: 7, name: 'Bọ Cạp', latin: 'Scorpio', symbol: '♏', from: [24, 10], to: [21, 11], element: 'Nước', modality: 'Kiên định', trait: 'sâu sắc, bí ẩn, yêu hết lòng' },
  { idx: 8, name: 'Nhân Mã', latin: 'Sagittarius', symbol: '♐', from: [22, 11], to: [21, 12], element: 'Lửa', modality: 'Linh hoạt', trait: 'phóng khoáng, lạc quan, mê khám phá' },
  { idx: 9, name: 'Ma Kết', latin: 'Capricorn', symbol: '♑', from: [22, 12], to: [19, 1], element: 'Đất', modality: 'Tiên phong', trait: 'kỷ luật, tham vọng, có trách nhiệm' },
  { idx: 10, name: 'Bảo Bình', latin: 'Aquarius', symbol: '♒', from: [20, 1], to: [18, 2], element: 'Khí', modality: 'Kiên định', trait: 'độc lập, sáng tạo, khác biệt' },
  { idx: 11, name: 'Song Ngư', latin: 'Pisces', symbol: '♓', from: [19, 2], to: [20, 3], element: 'Nước', modality: 'Linh hoạt', trait: 'mơ mộng, nhạy cảm, giàu lòng trắc ẩn' },
];

export function signOf(day: number, month: number): Sign {
  for (const s of SIGNS) {
    const [fd, fm] = s.from;
    const [td, tm] = s.to;
    if ((month === fm && day >= fd) || (month === tm && day <= td)) return s;
  }
  throw new Error('Ngày không hợp lệ');
}

const ELEMENT_PAIR: Record<string, [number, string]> = {
  same: [85, 'Cùng nguyên tố — hiểu ý nhau tự nhiên, chung “tần số”.'],
  'Lửa-Khí': [82, 'Lửa gặp Khí — Khí thổi bùng ngọn lửa: hứng khởi, nhiều ý tưởng, vui vẻ.'],
  'Đất-Nước': [82, 'Đất gặp Nước — nuôi dưỡng nhau: an toàn, ấm áp, bền vững.'],
  'Lửa-Đất': [52, 'Lửa và Đất — một bên bốc đồng, một bên thận trọng; học được nhiều nếu kiên nhẫn.'],
  'Khí-Nước': [52, 'Khí và Nước — lý trí gặp cảm xúc; cần học cách nói chuyện bằng “ngôn ngữ” của nhau.'],
  'Lửa-Nước': [38, 'Lửa và Nước — đam mê mãnh liệt nhưng dễ dập tắt nhau; cần nhiều dịu dàng.'],
  'Đất-Khí': [40, 'Đất và Khí — thực tế gặp bay bổng; dễ thấy người kia “khó hiểu”.'],
};

function elementPair(a: Element, b: Element): [number, string] {
  if (a === b) return ELEMENT_PAIR.same;
  return ELEMENT_PAIR[`${a}-${b}`] ?? ELEMENT_PAIR[`${b}-${a}`];
}

const ASPECT: Record<number, [string, number, string]> = {
  0: ['Trùng cung', 0, 'cùng cung — như soi gương, rất hiểu nhưng dễ chung điểm yếu'],
  1: ['Bán lục hợp', -4, 'cung kề nhau — khác biệt tinh tế, cần thời gian làm quen'],
  2: ['Lục hợp', 8, 'góc lục hợp — dễ thành bạn tốt, hợp tác trôi chảy'],
  3: ['Vuông góc', -10, 'góc vuông — va chạm, thử thách nhưng kích thích trưởng thành'],
  4: ['Tam hợp', 10, 'góc tam hợp — hài hòa tự nhiên, rất dễ chịu khi ở cạnh nhau'],
  5: ['Lệch pha', -6, 'góc lệch — nhịp sống khó khớp, cần điều chỉnh'],
  6: ['Đối đỉnh', 4, 'đối cung — hút nhau mạnh vì bù trừ, cũng dễ giằng co'],
};

export interface ZodiacMatch {
  a: Sign;
  b: Sign;
  aspect: string;
  aspectText: string;
  elementText: string;
  love: number;
  friend: number;
  work: number;
  overall: number;
  modalityText: string;
}

export function zodiacMatch(ia: number, ib: number): ZodiacMatch {
  const a = SIGNS[mod12(ia)];
  const b = SIGNS[mod12(ib)];
  const d = Math.min(mod12(a.idx - b.idx), mod12(b.idx - a.idx));
  const [aspect, bonus, aspectText] = ASPECT[d];
  const [base, elementText] = elementPair(a.element, b.element);
  const sameMod = a.modality === b.modality;
  const modalityText = sameMod
    ? a.modality === 'Tiên phong' ? 'Cùng “Tiên phong” — ai cũng muốn cầm lái, cần chia vai rõ ràng.'
      : a.modality === 'Kiên định' ? 'Cùng “Kiên định” — bền bỉ nhưng khó nhượng bộ.'
        : 'Cùng “Linh hoạt” — dễ thích nghi nhưng thiếu người chốt quyết định.'
    : `${a.modality} gặp ${b.modality} — vai trò bổ sung: người khởi xướng, người giữ nhịp, người xoay xở.`;
  const love = clamp(base + bonus + (d === 6 ? 6 : 0));
  const friend = clamp(base + bonus * 1.2 + (d === 2 ? 4 : 0));
  const work = clamp(base * 0.7 + 20 + (sameMod ? (a.modality === 'Linh hoạt' ? -4 : -10) : 6) + bonus * 0.5);
  return { a, b, aspect, aspectText, elementText, love, friend, work, overall: clamp((love * 2 + friend + work) / 4), modalityText };
}

export { CHI, CON_GIAP };
