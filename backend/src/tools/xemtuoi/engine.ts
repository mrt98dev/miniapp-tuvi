// Xem tuổi dân gian: xây nhà, sinh con, làm ăn, xông đất.
// Mọi năm đều là năm ÂM LỊCH; tuổi là tuổi mụ.
import { CAN, CHI, KHAC, SINH, napAm, mod12, type Hanh } from '../../engine/constants';
import { canChiOfYear, canOfYear, chiOfYear, resolveBirth } from '../../engine/birth';
import type { BirthInput } from '../../engine/chart';
import {
  chiRelation, hoangOc, kimLau, tamTai, thaiTue, tuoiMu,
  type ChiRelation, type Gender, type HoangOc, type KimLau, type Level, type TamTai, type ThaiTue,
} from '../vanhan/engine';

export type { Gender, Level };

export const lunarYearOf = (i: BirthInput) => resolveBirth(i).lunar.year;
export const napAmOfYear = (y: number) => napAm(canOfYear(y), chiOfYear(y));
const clamp = (n: number) => Math.max(5, Math.min(98, Math.round(n)));
export const tone = (l: Level) => (l === 'tot' ? 'good' : l === 'xau' ? 'bad' : 'mid');
export const levelOf = (score: number): Level => (score >= 68 ? 'tot' : score >= 50 ? 'trung' : 'xau');

// ---------------- Quan hệ ngũ hành, thiên can, địa chi ----------------
export type HanhKind = 'binh' | 'sinh' | 'duoc-sinh' | 'khac' | 'bi-khac';

/** Quan hệ của hành a đối với hành b. */
export function hanhRelation(a: Hanh, b: Hanh): HanhKind {
  if (a === b) return 'binh';
  if (SINH[a] === b) return 'sinh';
  if (SINH[b] === a) return 'duoc-sinh';
  if (KHAC[a] === b) return 'khac';
  return 'bi-khac';
}

export function hanhText(a: Hanh, b: Hanh, an: string, bn: string): string {
  switch (hanhRelation(a, b)) {
    case 'binh': return `${an} (${a}) và ${bn} (${b}) cùng hành — bình hòa, dễ đồng điệu.`;
    case 'sinh': return `${an} (${a}) sinh ${bn} (${b}) — tương sinh, ${an} nâng đỡ ${bn}.`;
    case 'duoc-sinh': return `${bn} (${b}) sinh ${an} (${a}) — tương sinh, ${an} được ${bn} nâng đỡ.`;
    case 'khac': return `${an} (${a}) khắc ${bn} (${b}) — tương khắc, ${an} dễ lấn át ${bn}.`;
    case 'bi-khac': return `${bn} (${b}) khắc ${an} (${a}) — tương khắc, ${an} dễ bị ${bn} lấn át.`;
  }
}

export type CanKind = 'hop' | 'xung' | 'binh';
/** Ngũ hợp: Giáp–Kỷ, Ất–Canh, Bính–Tân, Đinh–Nhâm, Mậu–Quý. Tương xung: Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý. */
export function canRelation(a: number, b: number): CanKind {
  const d = Math.abs(a - b);
  if (d === 5) return 'hop';
  if (d === 6 && Math.min(a, b) <= 3) return 'xung';
  return 'binh';
}

export interface ChiScore { score: number; labels: string[]; tone: Level }

/** Điểm quan hệ địa chi (−4 … +3) kèm nhãn. */
export function chiScore(a: number, b: number): ChiScore {
  const r: ChiRelation = chiRelation(a, b);
  const labels: string[] = [];
  let score = 0;
  if (r.tamHop) { score += 3; labels.push('Tam hợp'); }
  if (r.lucHop) { score += 3; labels.push('Lục hợp'); }
  if (r.trung) labels.push('Cùng tuổi');
  if (r.xung) { score -= 4; labels.push('Lục xung'); }
  if (r.hinh) { score -= 2; labels.push('Tương hình'); }
  if (r.hai) { score -= 2; labels.push('Lục hại'); }
  if (r.pha) { score -= 1; labels.push('Tương phá'); }
  if (!labels.length) labels.push('Bình thường');
  return { score, labels, tone: score > 0 ? 'tot' : score < 0 ? 'xau' : 'trung' };
}

// ---------------- Cung phi (bát trạch) ----------------
export const QUAI = ['', 'Khảm', 'Khôn', 'Chấn', 'Tốn', '', 'Càn', 'Đoài', 'Cấn', 'Ly'] as const;
export const QUAI_HANH: Record<string, Hanh> = {
  Khảm: 'Thủy', Khôn: 'Thổ', Chấn: 'Mộc', Tốn: 'Mộc', Càn: 'Kim', Đoài: 'Kim', Cấn: 'Thổ', Ly: 'Hỏa',
};
const DONG = ['Khảm', 'Ly', 'Chấn', 'Tốn'];

export interface CungPhi { kua: number; name: string; hanh: Hanh; group: 'Đông tứ mệnh' | 'Tây tứ mệnh' }

const digitSum = (n: number): number => (n < 10 ? n : digitSum(String(n).split('').reduce((s, d) => s + Number(d), 0)));

/** Cung phi theo năm sinh âm lịch (quái số Bát trạch). */
export function cungPhi(lunarYear: number, gender: Gender): CungPhi {
  const r = digitSum(lunarYear % 100);
  const after2000 = lunarYear >= 2000;
  let kua = gender === 'nam' ? (after2000 ? 9 - r : 10 - r) : (after2000 ? 6 + r : 5 + r);
  kua = digitSum(kua);
  if (kua === 0) kua = 9;
  const name = kua === 5 ? (gender === 'nam' ? 'Khôn' : 'Cấn') : QUAI[kua];
  return { kua, name, hanh: QUAI_HANH[name], group: DONG.includes(name) ? 'Đông tứ mệnh' : 'Tây tứ mệnh' };
}

export type DuNienName = 'Sinh Khí' | 'Thiên Y' | 'Diên Niên' | 'Phục Vị' | 'Họa Hại' | 'Lục Sát' | 'Ngũ Quỷ' | 'Tuyệt Mệnh';
const DN_ORDER: DuNienName[] = ['Sinh Khí', 'Thiên Y', 'Diên Niên', 'Phục Vị', 'Họa Hại', 'Lục Sát', 'Ngũ Quỷ', 'Tuyệt Mệnh'];
/** Bảng du niên: với mỗi quái, thứ tự quái ứng với Sinh Khí, Thiên Y, Diên Niên, Phục Vị, Họa Hại, Lục Sát, Ngũ Quỷ, Tuyệt Mệnh. */
const DU_NIEN: Record<string, string[]> = {
  Khảm: ['Tốn', 'Chấn', 'Ly', 'Khảm', 'Đoài', 'Càn', 'Cấn', 'Khôn'],
  Ly: ['Chấn', 'Tốn', 'Khảm', 'Ly', 'Cấn', 'Khôn', 'Đoài', 'Càn'],
  Chấn: ['Ly', 'Khảm', 'Tốn', 'Chấn', 'Khôn', 'Cấn', 'Càn', 'Đoài'],
  Tốn: ['Khảm', 'Ly', 'Chấn', 'Tốn', 'Càn', 'Đoài', 'Khôn', 'Cấn'],
  Càn: ['Đoài', 'Cấn', 'Khôn', 'Càn', 'Tốn', 'Khảm', 'Chấn', 'Ly'],
  Khôn: ['Cấn', 'Đoài', 'Càn', 'Khôn', 'Chấn', 'Ly', 'Tốn', 'Khảm'],
  Cấn: ['Khôn', 'Càn', 'Đoài', 'Cấn', 'Ly', 'Chấn', 'Khảm', 'Tốn'],
  Đoài: ['Càn', 'Khôn', 'Cấn', 'Đoài', 'Khảm', 'Tốn', 'Ly', 'Chấn'],
};
const DN_TEXT: Record<DuNienName, string> = {
  'Sinh Khí': 'rất tốt — thêm sinh lực, tài lộc, dễ phát triển.',
  'Thiên Y': 'tốt — hỗ trợ nhau, gặp quý nhân, bền bỉ.',
  'Diên Niên': 'tốt — hòa thuận, gắn bó lâu dài.',
  'Phục Vị': 'khá — cùng quan điểm, ổn định nhưng ít đột phá.',
  'Họa Hại': 'xấu nhẹ — dễ bất đồng, thị phi nhỏ.',
  'Lục Sát': 'xấu — dễ hiểu lầm, xung đột lợi ích.',
  'Ngũ Quỷ': 'xấu — dễ va chạm, hao tổn.',
  'Tuyệt Mệnh': 'rất xấu — khó đồng lòng, nên cẩn trọng.',
};
const DN_SCORE: Record<DuNienName, number> = {
  'Sinh Khí': 3, 'Thiên Y': 2, 'Diên Niên': 2, 'Phục Vị': 1, 'Họa Hại': -1, 'Lục Sát': -2, 'Ngũ Quỷ': -2, 'Tuyệt Mệnh': -3,
};

export interface DuNien { name: DuNienName; good: boolean; score: number; text: string }

export function duNien(a: string, b: string): DuNien {
  const name = DN_ORDER[DU_NIEN[a].indexOf(b)];
  return { name, good: DN_SCORE[name] > 0, score: DN_SCORE[name], text: `${a} – ${b}: ${name}, ${DN_TEXT[name]}` };
}

// ---------------- Xem tuổi xây nhà ----------------
export interface BuildYear {
  year: number;
  canChi: string;
  age: number;
  kimLau: KimLau;
  hoangOc: HoangOc | null;
  tamTai: TamTai;
  thaiTue: ThaiTue;
  level: Level;
  problems: string[];
}

export function buildYear(birthYear: number, year: number): BuildYear {
  const age = tuoiMu(birthYear, year);
  const chi = chiOfYear(birthYear);
  const kl = kimLau(age);
  const ho = hoangOc(age);
  const tt = tamTai(chi, year);
  const th = thaiTue(chi, chiOfYear(year));
  const problems: string[] = [];
  if (kl.pham) problems.push(kl.kind!);
  if (ho && !ho.good) problems.push(ho.name);
  if (!ho) problems.push('Chưa đủ tuổi xét Hoang Ốc');
  if (tt.pos !== null) problems.push(`Tam Tai (${tt.posLabel})`);
  const major = problems.length > 0 || th.kinds.includes('xung');
  if (th.kinds.includes('xung')) problems.push('Xung Thái Tuế');
  const minor = th.kinds.filter((k) => k !== 'xung');
  if (minor.length) problems.push(minor.map((k) => k[0].toUpperCase() + k.slice(1)).join(', ') + ' Thái Tuế');
  const level: Level = major ? 'xau' : minor.length ? 'trung' : 'tot';
  return { year, canChi: canChiOfYear(year), age, kimLau: kl, hoangOc: ho, tamTai: tt, thaiTue: th, level, problems };
}

export const buildYears = (birthYear: number, from: number, count = 11) =>
  Array.from({ length: count }, (_, i) => from + i).filter((y) => tuoiMu(birthYear, y) >= 1).map((y) => buildYear(birthYear, y));

/** Các năm sinh (nam, đủ 20 tuổi mụ trở lên) có thể mượn tuổi làm nhà trong năm y, ưu tiên gần tuổi gia chủ và lớn tuổi hơn. */
export function borrowYears(hostBirthYear: number, year: number, count = 8): number[] {
  const cands: number[] = [];
  for (let b = year - 75; b <= year - 19; b++) if (buildYear(b, year).level === 'tot') cands.push(b);
  return cands
    .sort((a, b) => {
      const ka = (a <= hostBirthYear ? 0 : 100) + Math.abs(a - hostBirthYear);
      const kb = (b <= hostBirthYear ? 0 : 100) + Math.abs(b - hostBirthYear);
      return ka - kb;
    })
    .slice(0, count);
}

export interface MonthAdvice { month: number; chi: string; level: Level; reason: string }

/** Tháng âm lịch động thổ: tháng Giêng là Dần. Tránh tháng xung/hình/hại tuổi gia chủ và tháng 7 (dân gian kiêng). */
export function buildMonths(birthYear: number): MonthAdvice[] {
  const bc = chiOfYear(birthYear);
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const mc = mod12(month + 1);
    const s = chiScore(bc, mc);
    let level: Level = s.score > 0 ? 'tot' : s.score < 0 ? 'xau' : 'trung';
    let reason = s.score > 0 ? `${s.labels.join(', ')} với tuổi ${CHI[bc]}` : s.score < 0 ? `${s.labels.join(', ')} với tuổi ${CHI[bc]}` : 'Không xung khắc với tuổi';
    if (month === 7) { level = 'xau'; reason = 'Tháng 7 âm (tháng cô hồn) dân gian kiêng khởi công'; }
    return { month, chi: CHI[mc], level, reason };
  });
}

// ---------------- Xem tuổi sinh con ----------------
export interface ParentFit { score: number; chi: ChiScore; hanh: HanhKind; can: CanKind; text: string[] }
export interface ChildYear {
  year: number;
  canChi: string;
  napAm: { name: string; hanh: Hanh };
  father: ParentFit;
  mother: ParentFit;
  score: number;
  level: Level;
  best?: boolean;
}

function parentFit(childYear: number, parentYear: number, label: string): ParentFit {
  const ch = chiScore(chiOfYear(childYear), chiOfYear(parentYear));
  const cn = napAmOfYear(childYear).hanh;
  const pn = napAmOfYear(parentYear).hanh;
  const hk = hanhRelation(pn, cn);
  const can = canRelation(canOfYear(childYear), canOfYear(parentYear));
  // Cha mẹ sinh con hoặc con sinh cha mẹ đều tốt; con khắc cha mẹ là xấu nhất.
  const hs = { sinh: 3, 'duoc-sinh': 2, binh: 1, khac: -2, 'bi-khac': -3 }[hk];
  const score = ch.score + hs + (can === 'hop' ? 1 : can === 'xung' ? -1 : 0);
  const text = [
    `Địa chi: ${CHI[chiOfYear(childYear)]} với ${label.toLowerCase()} tuổi ${CHI[chiOfYear(parentYear)]} — ${ch.labels.join(', ')}.`,
    hanhText(pn, cn, label, 'con'),
  ];
  if (can !== 'binh') text.push(`Thiên can ${CAN[canOfYear(childYear)]} – ${CAN[canOfYear(parentYear)]}: ${can === 'hop' ? 'tương hợp' : 'tương xung'}.`);
  return { score, chi: ch, hanh: hk, can, text };
}

export function childYears(fatherYear: number, motherYear: number, from: number, count = 16): ChildYear[] {
  const list: ChildYear[] = Array.from({ length: count }, (_, i) => {
    const year = from + i;
    const father = parentFit(year, fatherYear, 'Bố');
    const mother = parentFit(year, motherYear, 'Mẹ');
    const score = clamp(55 + (father.score + mother.score) * 4.5);
    return { year, canChi: canChiOfYear(year), napAm: napAmOfYear(year), father, mother, score, level: levelOf(score) };
  });
  const top = [...list].sort((a, b) => b.score - a.score).slice(0, 3).filter((c) => c.level === 'tot');
  for (const t of top) t.best = true;
  return list;
}

// ---------------- Xem tuổi làm ăn ----------------
export interface PartnerResult {
  a: { year: number; canChi: string; napAm: { name: string; hanh: Hanh }; cungPhi: CungPhi };
  b: { year: number; canChi: string; napAm: { name: string; hanh: Hanh }; cungPhi: CungPhi };
  chi: ChiScore;
  hanh: HanhKind;
  can: CanKind;
  duNien: DuNien;
  score: number;
  level: Level;
  verdict: string;
  roles: string[];
  lines: string[];
}

export function partnerFit(aYear: number, aGender: Gender, bYear: number, bGender: Gender, aName = 'Bạn', bName = 'Đối tác'): PartnerResult {
  const side = (y: number, g: Gender) => ({ year: y, canChi: canChiOfYear(y), napAm: napAmOfYear(y), cungPhi: cungPhi(y, g) });
  const a = side(aYear, aGender);
  const b = side(bYear, bGender);
  const chi = chiScore(chiOfYear(aYear), chiOfYear(bYear));
  const hanh = hanhRelation(a.napAm.hanh, b.napAm.hanh);
  const can = canRelation(canOfYear(aYear), canOfYear(bYear));
  const dn = duNien(a.cungPhi.name, b.cungPhi.name);
  const hs = { sinh: 2, 'duoc-sinh': 2, binh: 1, khac: -2, 'bi-khac': -2 }[hanh];
  const score = clamp(55 + chi.score * 3.5 + hs * 4 + (can === 'hop' ? 4 : can === 'xung' ? -4 : 0) + dn.score * 3);
  const level = levelOf(score);
  const verdict =
    level === 'tot' ? 'Hai tuổi hợp nhau để làm ăn — dễ đồng lòng, bổ trợ cho nhau.'
      : level === 'trung' ? 'Mức hợp trung bình — làm ăn được nếu phân vai rõ, minh bạch tiền bạc.'
        : 'Hai tuổi có nhiều điểm xung khắc — nên thỏa thuận kỹ, có hợp đồng rõ ràng và người trung gian.';
  const roles: string[] = [];
  if (hanh === 'sinh') roles.push(`${aName} (mệnh ${a.napAm.hanh}) sinh cho ${bName} (mệnh ${b.napAm.hanh}): ${aName} hợp vai hỗ trợ, góp vốn, lo hậu cần; ${bName} hợp đứng mũi chịu sào, đối ngoại.`);
  else if (hanh === 'duoc-sinh') roles.push(`${bName} (mệnh ${b.napAm.hanh}) sinh cho ${aName} (mệnh ${a.napAm.hanh}): ${bName} hợp vai hỗ trợ, góp vốn; ${aName} hợp vai điều hành, đối ngoại.`);
  else if (hanh === 'khac') roles.push(`${aName} khắc ${bName}: ${aName} dễ nắm quyền quyết định — nên để ${bName} tự chủ mảng riêng, tránh chồng chéo.`);
  else if (hanh === 'bi-khac') roles.push(`${bName} khắc ${aName}: ${bName} dễ áp đảo — ${aName} nên giữ mảng chuyên môn riêng và quyền phủ quyết ở việc lớn.`);
  else roles.push('Cùng hành: hai người dễ hiểu nhau nhưng cũng dễ cùng thiếu một mặt — nên tìm thêm người bổ trợ.');
  if (chi.score < 0) roles.push('Địa chi xung khắc: nên giao tiếp qua kế hoạch, số liệu thay vì cảm tính; định kỳ đối soát sổ sách.');
  if (!dn.good) roles.push(`Cung phi ${dn.name}: hạn chế ngồi chung phòng làm việc nhiều; chọn hướng bàn làm việc hợp cung phi từng người.`);
  else roles.push(`Cung phi ${dn.name}: hợp cùng xây dựng lâu dài.`);
  const lines = [
    `Địa chi: ${CHI[chiOfYear(aYear)]} – ${CHI[chiOfYear(bYear)]}: ${chi.labels.join(', ')}.`,
    `Ngũ hành nạp âm: ${hanhText(a.napAm.hanh, b.napAm.hanh, aName, bName)}`,
    `Thiên can: ${CAN[canOfYear(aYear)]} – ${CAN[canOfYear(bYear)]}: ${can === 'hop' ? 'tương hợp (ngũ hợp)' : can === 'xung' ? 'tương xung' : 'bình thường'}.`,
    `Cung phi: ${dn.text}`,
  ];
  return { a, b, chi, hanh, can, duNien: dn, score, level, verdict, roles, lines };
}

// ---------------- Xem tuổi xông đất ----------------
export interface XongDatCandidate { year: number; canChi: string; napAm: string; age: number; score: number; level: Level; reasons: string[]; warnings: string[] }

/** Chấm điểm một năm sinh làm người xông đất cho gia chủ trong năm mới. */
export function xongDatScore(candidate: number, host: number, newYear: number): XongDatCandidate {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let s = 0;
  const cc = chiOfYear(candidate);
  const hc = chiScore(cc, chiOfYear(host));
  if (hc.score > 0) reasons.push(`${hc.labels.join(', ')} với gia chủ`);
  if (hc.score < 0) warnings.push(`${hc.labels.join(', ')} với gia chủ`);
  s += hc.score * 2;
  const yc = chiScore(cc, chiOfYear(newYear));
  if (yc.score > 0) reasons.push(`${yc.labels.join(', ')} với năm ${CHI[chiOfYear(newYear)]}`);
  if (yc.score < 0) warnings.push(`${yc.labels.join(', ')} với năm ${CHI[chiOfYear(newYear)]}`);
  s += yc.score * 1.5;
  const cn = napAmOfYear(candidate).hanh;
  const hn = napAmOfYear(host).hanh;
  const rel = hanhRelation(cn, hn);
  if (rel === 'sinh') { s += 4; reasons.push(`Mệnh ${cn} sinh mệnh ${hn} của gia chủ`); }
  else if (rel === 'binh') { s += 2; reasons.push(`Cùng mệnh ${cn} với gia chủ`); }
  else if (rel === 'duoc-sinh') s += 1;
  else if (rel === 'khac') { s -= 4; warnings.push(`Mệnh ${cn} khắc mệnh ${hn} của gia chủ`); }
  else s -= 1;
  const yn = napAmOfYear(newYear).hanh;
  const ry = hanhRelation(cn, yn);
  if (ry === 'sinh' || ry === 'duoc-sinh' || ry === 'binh') { s += 1; reasons.push(`Mệnh ${cn} hòa hợp với năm mệnh ${yn}`); }
  else s -= 1;
  const can = canRelation(canOfYear(candidate), canOfYear(host));
  if (can === 'hop') { s += 2; reasons.push(`Can ${CAN[canOfYear(candidate)]} hợp can gia chủ`); }
  if (can === 'xung') { s -= 2; warnings.push(`Can ${CAN[canOfYear(candidate)]} xung can gia chủ`); }
  const tt = tamTai(cc, newYear);
  if (tt.pos !== null) { s -= 4; warnings.push(`Đang Tam Tai (${tt.posLabel})`); }
  const th = thaiTue(cc, chiOfYear(newYear));
  if (th.kinds.includes('xung') || th.kinds.includes('trực')) { s -= 3; warnings.push(th.kinds.includes('xung') ? 'Xung Thái Tuế' : 'Năm tuổi (trực Thái Tuế)'); }
  const age = tuoiMu(candidate, newYear);
  if (age < 18) { s -= 3; warnings.push('Còn nhỏ tuổi'); }
  if (age > 75) { s -= 2; warnings.push('Tuổi đã cao'); }
  const score = clamp(55 + s * 3);
  return { year: candidate, canChi: canChiOfYear(candidate), napAm: napAmOfYear(candidate).name, age, score, level: levelOf(score), reasons, warnings };
}

export function xongDatRanking(host: number, newYear: number, from = 1950, to = 2010, top = 10): XongDatCandidate[] {
  const all: XongDatCandidate[] = [];
  for (let y = from; y <= to; y++) all.push(xongDatScore(y, host, newYear));
  return all.sort((a, b) => b.score - a.score || Math.abs(a.year - host) - Math.abs(b.year - host)).slice(0, top);
}
