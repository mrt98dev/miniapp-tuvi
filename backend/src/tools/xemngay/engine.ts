// Xem ngày tốt xấu: hoàng đạo/hắc đạo, 12 trực, 28 sao, tiết khí, giờ hoàng đạo, ngày kỵ dân gian.
// Quy ước: hoàng đạo theo tháng âm lịch; trực theo tháng tiết khí (đổi tháng ở các tiết Lập xuân, Kinh trập…).
import { CAN, CHI, mod12, napAm } from '../../engine/constants';
import { canOfYear, chiOfYear, dayCanChi } from '../../engine/birth';
import { jdFromDate, jdFromDateTime, solarToLunar, sunLongitudeDeg, type LunarDate } from '../../engine/lunar';
import { gioHoangDao, HY_THAN } from '../congiap/engine';
import { chiRelation } from '../vanhan/engine';
import { personalDay, personalMonth, personalYear } from '../thansohoc/engine';

export type Purpose = 'moi-viec' | 'cuoi-hoi' | 'khai-truong' | 'xuat-hanh' | 'nhap-trach' | 'dong-tho' | 'mua-xe';

export const PURPOSES: { id: Purpose; label: string }[] = [
  { id: 'moi-viec', label: 'Mọi việc' },
  { id: 'cuoi-hoi', label: 'Cưới hỏi' },
  { id: 'khai-truong', label: 'Khai trương' },
  { id: 'xuat-hanh', label: 'Xuất hành' },
  { id: 'nhap-trach', label: 'Nhập trạch' },
  { id: 'dong-tho', label: 'Động thổ' },
  { id: 'mua-xe', label: 'Mua xe' },
];
export const purposeLabel = (p: Purpose) => PURPOSES.find((x) => x.id === p)!.label;

export const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

/** 12 thần trực nhật; vị trí 0,1,4,5,7,10 là hoàng đạo. */
export const THAN = ['Thanh Long', 'Minh Đường', 'Thiên Hình', 'Chu Tước', 'Kim Quỹ', 'Thiên Đức', 'Bạch Hổ', 'Ngọc Đường', 'Thiên Lao', 'Huyền Vũ', 'Tư Mệnh', 'Câu Trận'];
const THAN_GOOD = new Set([0, 1, 4, 5, 7, 10]);

export const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
/** Mức tốt chung của từng trực (−2…+2). */
const TRUC_WEIGHT = [0, 1, 1, 0, 2, 1, -2, -1, 2, 0, 2, -2];
const TRUC_TEXT: { nen: string[]; kieng: string[] }[] = [
  { nen: ['Xuất hành', 'Khai trương', 'Nhậm chức', 'Gặp gỡ đối tác'], kieng: ['Động thổ', 'Đào giếng', 'An táng'] },
  { nen: ['Giải trừ, cúng giải hạn', 'Chữa bệnh', 'Dọn dẹp nhà cửa'], kieng: ['Cưới hỏi', 'Ký kết lớn', 'Đi xa'] },
  { nen: ['Cầu tài', 'Khai trương', 'Mở kho, nhập hàng', 'Tế tự'], kieng: ['Kiện tụng', 'Nhậm chức', 'Uống thuốc'] },
  { nen: ['Sửa nhà, sơn sửa', 'Làm đường', 'Việc thường ngày'], kieng: ['Đào mương', 'Khởi sự việc lớn'] },
  { nen: ['Cưới hỏi', 'Ký kết', 'Nhập học', 'Nhập trạch', 'Mua bán'], kieng: ['Kiện tụng', 'Đi xa', 'Chữa bệnh'] },
  { nen: ['Xây dựng', 'Trồng trọt', 'Tuyển người', 'Sửa chữa'], kieng: ['Xuất hành', 'Khai trương', 'Dời nhà', 'Xuất tiền'] },
  { nen: ['Phá dỡ nhà cũ', 'Chữa bệnh'], kieng: ['Cưới hỏi', 'Khai trương', 'Ký kết', 'Xuất hành', 'Mọi việc lớn'] },
  { nen: ['Cúng bái', 'Việc nhỏ trong nhà'], kieng: ['Leo cao', 'Đi sông nước', 'Việc mạo hiểm', 'Cưới hỏi'] },
  { nen: ['Cưới hỏi', 'Khai trương', 'Nhập trạch', 'Nhập học', 'Ký kết', 'Xuất hành'], kieng: ['Kiện tụng', 'Tranh chấp'] },
  { nen: ['Thu nợ', 'Thu hoạch', 'Nhập kho', 'Mua sắm'], kieng: ['An táng', 'Xuất hành', 'Khai trương'] },
  { nen: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Động thổ', 'Nhậm chức'], kieng: ['An táng', 'Chôn cất'] },
  { nen: ['Đắp đê, lấp hố', 'Xây tường rào'], kieng: ['Khai trương', 'Xuất hành', 'Chữa mắt', 'Mọi việc lớn'] },
];

/** Trực tốt / xấu riêng cho từng việc. */
const PURPOSE_TRUC: Record<Exclude<Purpose, 'moi-viec'>, { good: number[]; bad: number[] }> = {
  'cuoi-hoi': { good: [2, 4, 8, 10], bad: [0, 6, 7, 11] },
  'khai-truong': { good: [2, 4, 8, 10], bad: [6, 7, 9, 11] },
  'xuat-hanh': { good: [0, 1, 8, 10], bad: [6, 7, 11] },
  'nhap-trach': { good: [2, 4, 8, 10], bad: [0, 6, 11] },
  'dong-tho': { good: [3, 4, 8, 10], bad: [0, 6, 9, 11] },
  'mua-xe': { good: [2, 8, 9, 10], bad: [6, 7, 11] },
};

/** Nhị thập bát tú: [tên, tên đầy đủ, cát?]. Chỉ số ngày = (jd + 11) mod 28. */
export const SAO_28: [string, string, boolean][] = [
  ['Giác', 'Giác Mộc Giao', true], ['Cang', 'Cang Kim Long', false], ['Đê', 'Đê Thổ Lạc', false], ['Phòng', 'Phòng Nhật Thố', true],
  ['Tâm', 'Tâm Nguyệt Hồ', false], ['Vĩ', 'Vĩ Hỏa Hổ', true], ['Cơ', 'Cơ Thủy Báo', true], ['Đẩu', 'Đẩu Mộc Giải', true],
  ['Ngưu', 'Ngưu Kim Ngưu', false], ['Nữ', 'Nữ Thổ Bức', false], ['Hư', 'Hư Nhật Thử', false], ['Nguy', 'Nguy Nguyệt Yến', false],
  ['Thất', 'Thất Hỏa Trư', true], ['Bích', 'Bích Thủy Du', true], ['Khuê', 'Khuê Mộc Lang', false], ['Lâu', 'Lâu Kim Cẩu', true],
  ['Vị', 'Vị Thổ Trĩ', true], ['Mão', 'Mão Nhật Kê', false], ['Tất', 'Tất Nguyệt Ô', true], ['Chủy', 'Chủy Hỏa Hầu', false],
  ['Sâm', 'Sâm Thủy Viên', true], ['Tỉnh', 'Tỉnh Mộc Hãn', true], ['Quỷ', 'Quỷ Kim Dương', false], ['Liễu', 'Liễu Thổ Chương', false],
  ['Tinh', 'Tinh Nhật Mã', false], ['Trương', 'Trương Nguyệt Lộc', true], ['Dực', 'Dực Hỏa Xà', false], ['Chẩn', 'Chẩn Thủy Dẫn', true],
];

/** 24 tiết khí, bắt đầu từ Xuân phân (kinh độ mặt trời 0°), mỗi tiết 15°. */
export const TIET_KHI = [
  'Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí', 'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ',
  'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết', 'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập',
];

/** Hướng Tài thần theo can ngày. */
export const TAI_THAN = ['Đông Nam', 'Đông Nam', 'Đông', 'Đông', 'Bắc', 'Nam', 'Tây Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];

const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const NGUYET_KY = [5, 14, 23];
/** Dương Công kỵ nhật: [tháng âm, ngày âm]. */
const DUONG_CONG: [number, number][] = [[1, 13], [2, 11], [3, 9], [4, 7], [5, 5], [6, 3], [7, 8], [7, 29], [8, 27], [9, 25], [10, 23], [11, 21], [12, 19]];
/** Sát chủ: chi ngày phạm theo tháng âm 1…12. */
const SAT_CHU = [5, 0, 7, 3, 8, 10, 11, 1, 6, 9, 2, 4];

export type Flag = 'Tam nương' | 'Nguyệt kỵ' | 'Dương Công kỵ' | 'Sát chủ';
const FLAG_TEXT: Record<Flag, string> = {
  'Tam nương': 'Ngày Tam nương (mùng 3, 7, 13, 18, 22, 27) — dân gian kiêng khởi sự, cưới hỏi, đi xa.',
  'Nguyệt kỵ': 'Ngày Nguyệt kỵ (mùng 5, 14, 23) — "mùng năm, mười bốn, hai ba, đi chơi cũng lỗ nữa là đi buôn".',
  'Dương Công kỵ': 'Dương Công kỵ nhật — một trong 13 ngày xấu trong năm, kiêng mọi việc lớn.',
  'Sát chủ': 'Ngày Sát chủ — kiêng nhập trạch, động thổ, cưới hỏi, mua sắm lớn.',
};
export const flagText = (f: Flag) => FLAG_TEXT[f];

export interface DayInfo {
  d: number;
  m: number;
  y: number;
  jd: number;
  weekday: number;
  lunar: LunarDate;
  dayCan: number;
  dayChi: number;
  canChi: { day: string; month: string; year: string };
  napAm: string;
  tietKhi: { name: string; starts: boolean };
  than: { name: string; good: boolean };
  truc: { idx: number; name: string };
  sao: { name: string; full: string; good: boolean };
  gioHoangDao: number[];
  /** Chi tuổi xung với ngày (lục xung). */
  xungChi: number;
  hyThan: string;
  taiThan: string;
  flags: Flag[];
  nen: string[];
  kieng: string[];
}

const termIndex = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / 15);

export function dayInfo(d: number, m: number, y: number): DayInfo {
  const jd = jdFromDate(d, m, y);
  const lunar = solarToLunar(d, m, y);
  const { can, chi } = dayCanChi(jd);
  const lon0 = sunLongitudeDeg(jdFromDateTime(d, m, y, 0, 0));
  const lon1 = sunLongitudeDeg(jdFromDateTime(d, m, y, 0, 0) + 1);
  const term = termIndex(lon1);
  const tietMonthChi = mod12(Math.floor((((lon1 - 315) % 360) + 360) % 360 / 30) + 2);
  const lunarMonthChi = mod12(lunar.month + 1);
  const thanIdx = mod12(chi - mod12(2 * lunarMonthChi - 4));
  const trucIdx = mod12(chi - tietMonthChi);
  const saoIdx = (jd + 11) % 28;
  const yCan = canOfYear(lunar.year);
  const mCan = (yCan * 2 + 2 + (lunar.month - 1)) % 10;

  const flags: Flag[] = [];
  if (TAM_NUONG.includes(lunar.day)) flags.push('Tam nương');
  if (NGUYET_KY.includes(lunar.day)) flags.push('Nguyệt kỵ');
  if (!lunar.leap && DUONG_CONG.some(([mm, dd]) => mm === lunar.month && dd === lunar.day)) flags.push('Dương Công kỵ');
  if (SAT_CHU[lunar.month - 1] === chi) flags.push('Sát chủ');

  return {
    d, m, y, jd,
    weekday: (jd + 1) % 7,
    lunar,
    dayCan: can,
    dayChi: chi,
    canChi: {
      day: `${CAN[can]} ${CHI[chi]}`,
      month: `${CAN[mCan]} ${CHI[lunarMonthChi]}`,
      year: `${CAN[yCan]} ${CHI[chiOfYear(lunar.year)]}`,
    },
    napAm: napAm(can, chi).name,
    tietKhi: { name: TIET_KHI[term], starts: termIndex(lon0) !== term },
    than: { name: THAN[thanIdx], good: THAN_GOOD.has(thanIdx) },
    truc: { idx: trucIdx, name: TRUC[trucIdx] },
    sao: { name: SAO_28[saoIdx][0], full: SAO_28[saoIdx][1], good: SAO_28[saoIdx][2] },
    gioHoangDao: gioHoangDao(chi),
    xungChi: mod12(chi + 6),
    hyThan: HY_THAN[can],
    taiThan: TAI_THAN[can],
    flags,
    nen: TRUC_TEXT[trucIdx].nen,
    kieng: TRUC_TEXT[trucIdx].kieng,
  };
}

export interface ScoreDetail {
  score: number;
  pros: string[];
  cons: string[];
}

export function scoreDay(info: DayInfo, purpose: Purpose): ScoreDetail {
  let s = 50;
  const pros: string[] = [];
  const cons: string[] = [];
  if (info.than.good) {
    s += 15;
    pros.push(`Ngày hoàng đạo (${info.than.name})`);
  } else {
    s -= 12;
    cons.push(`Ngày hắc đạo (${info.than.name})`);
  }
  const w = TRUC_WEIGHT[info.truc.idx];
  s += w * 6;
  if (w > 0) pros.push(`Trực ${info.truc.name} tốt`);
  if (w < 0) cons.push(`Trực ${info.truc.name} xấu`);
  if (purpose !== 'moi-viec') {
    const pt = PURPOSE_TRUC[purpose];
    if (pt.good.includes(info.truc.idx)) {
      s += 10;
      pros.push(`Trực ${info.truc.name} hợp việc ${purposeLabel(purpose).toLowerCase()}`);
    } else if (pt.bad.includes(info.truc.idx)) {
      s -= 12;
      cons.push(`Trực ${info.truc.name} kỵ việc ${purposeLabel(purpose).toLowerCase()}`);
    }
  }
  if (info.sao.good) {
    s += 8;
    pros.push(`Sao ${info.sao.full} (cát tú)`);
  } else {
    s -= 6;
    cons.push(`Sao ${info.sao.full} (hung tú)`);
  }
  const heavy = purpose === 'cuoi-hoi' || purpose === 'khai-truong' || purpose === 'xuat-hanh';
  for (const f of info.flags) {
    let p = 0;
    if (f === 'Tam nương') p = heavy ? 22 : 14;
    else if (f === 'Nguyệt kỵ') p = heavy ? 18 : 12;
    else if (f === 'Dương Công kỵ') p = 25;
    else if (f === 'Sát chủ') p = purpose === 'nhap-trach' || purpose === 'dong-tho' || purpose === 'cuoi-hoi' ? 25 : 10;
    s -= p;
    cons.push(f);
  }
  return { score: Math.max(0, Math.min(100, Math.round(s))), pros, cons };
}

export type Level = 'good' | 'mid' | 'bad';
export const levelOf = (score: number): Level => (score >= 68 ? 'good' : score >= 48 ? 'mid' : 'bad');
export const LEVEL_LABEL: Record<Level, string> = { good: 'Ngày tốt', mid: 'Bình thường', bad: 'Ngày xấu' };

export const isXung = (info: DayInfo, tuoiChi: number | null) => tuoiChi !== null && tuoiChi >= 0 && info.xungChi === tuoiChi;

export const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

export function monthDays(y: number, m: number): DayInfo[] {
  return Array.from({ length: daysInMonth(y, m) }, (_, i) => dayInfo(i + 1, m, y));
}

/** Ngày đẹp nhất cho việc trong danh sách (bỏ ngày xung tuổi và ngày trước fromDay). */
export function bestDays(days: DayInfo[], purpose: Purpose, tuoiChi: number | null, fromDay = 1, limit = 5) {
  return days
    .filter((x) => x.d >= fromDay && !isXung(x, tuoiChi))
    .map((info) => ({ info, ...scoreDay(info, purpose) }))
    .filter((x) => x.score >= 60)
    .sort((a, b) => b.score - a.score || a.info.d - b.info.d)
    .slice(0, limit);
}

export function daySummary(info: DayInfo, purpose: Purpose): string {
  const sc = scoreDay(info, purpose);
  return [
    `${WEEKDAY[info.weekday]} ${info.d}/${info.m}/${info.y} (âm lịch ${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' nhuận' : ''}), ngày ${info.canChi.day}, tháng ${info.canChi.month}, năm ${info.canChi.year}.`,
    `${info.than.good ? 'Hoàng đạo' : 'Hắc đạo'} ${info.than.name}; trực ${info.truc.name}; sao ${info.sao.full}; tiết ${info.tietKhi.name}; nạp âm ${info.napAm}.`,
    `Giờ hoàng đạo: ${info.gioHoangDao.map((c) => CHI[c]).join(', ')}. Tuổi xung: ${CHI[info.xungChi]}. Hỷ thần ${info.hyThan}, Tài thần ${info.taiThan}.`,
    info.flags.length ? `Ngày kỵ: ${info.flags.join(', ')}.` : '',
    `Nên: ${info.nen.join(', ')}. Kiêng: ${info.kieng.join(', ')}.`,
    `Điểm cho việc ${purposeLabel(purpose).toLowerCase()}: ${sc.score}/100 (${LEVEL_LABEL[levelOf(sc.score)]}).`,
  ].filter(Boolean).join('\n');
}

export interface PersonalDay {
  info: DayInfo;
  score: number;
  rel: string;
  relTone: 'good' | 'bad' | 'mid';
  number: number;
}

/** Chấm ngày theo tuổi: điểm ngày chung + quan hệ địa chi ngày với chi năm sinh. */
export function personalDays(days: DayInfo[], birthChi: number, bd: number, bm: number): PersonalDay[] {
  return days.map((info) => {
    const r = chiRelation(info.dayChi, birthChi);
    let adj = 0;
    let rel = 'Bình hòa';
    let relTone: PersonalDay['relTone'] = 'mid';
    if (r.xung) [adj, rel, relTone] = [-28, 'Xung tuổi', 'bad'];
    else if (r.lucHop) [adj, rel, relTone] = [16, 'Lục hợp', 'good'];
    else if (r.tamHop) [adj, rel, relTone] = [12, 'Tam hợp', 'good'];
    else if (r.hinh || r.hai || r.pha) [adj, rel, relTone] = [-10, r.hinh ? 'Hình' : r.hai ? 'Hại' : 'Phá', 'bad'];
    else if (r.trung) rel = 'Trùng tuổi';
    const py = personalYear(bd, bm, info.y);
    const number = personalDay(personalMonth(py, info.m), info.d);
    const score = Math.max(0, Math.min(100, scoreDay(info, 'moi-viec').score + adj));
    return { info, score, rel, relTone, number };
  });
}
