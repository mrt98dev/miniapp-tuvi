// Bói số (điện thoại, biển số): quẻ 80 số, nút, ngũ hành, âm dương, cặp số dân gian.
import { KHAC, SINH, napAm, type Hanh } from '../../engine/constants';
import { canOfYear, chiOfYear } from '../../engine/birth';

export type Level = 'dai-cat' | 'cat' | 'ban' | 'hung';
export const LEVEL_LABEL: Record<Level, string> = { 'dai-cat': 'Đại cát', cat: 'Cát', ban: 'Bán cát bán hung', hung: 'Hung' };

const T: [Level, string][] = [
  ['dai-cat', 'Thái cực: khởi đầu vạn vật, phú quý vinh hoa, mọi việc hanh thông.'],
  ['hung', 'Lưỡng nghi: chia lìa, dao động, khó đạt thành tựu.'],
  ['dai-cat', 'Tam tài: tài trí hơn người, danh lợi song toàn.'],
  ['hung', 'Tứ tượng: gian nan, dễ đổ vỡ, phải tự lực nhiều.'],
  ['dai-cat', 'Ngũ hành: âm dương hòa hợp, phúc thọ song toàn.'],
  ['dai-cat', 'Lục hào: thiên đức, gia vận hưng thịnh, an ổn.'],
  ['cat', 'Thất chính: cương nghị, độc lập, dám làm nên dễ thành công.'],
  ['cat', 'Bát quái: ý chí kiên định, bền bỉ phát triển.'],
  ['hung', 'Cùng tận: cô độc, nhiều trắc trở, khó giữ của.'],
  ['hung', 'Vạn sự rỗng không: hao tán, công sức dễ uổng phí.'],
  ['dai-cat', 'Vạn tượng canh tân: tự lập, phát đạt bền vững, gia đạo hưng.'],
  ['hung', 'Bạc nhược: thiếu nghị lực, dễ thất bại giữa chừng.'],
  ['dai-cat', 'Kỳ tài: trí tuệ, học vấn, giỏi giao tiếp nên thành đạt.'],
  ['hung', 'Phù trầm: chia ly, lận đận, gia cảnh khó khăn.'],
  ['dai-cat', 'Phúc thọ: được người giúp đỡ, phúc lộc song toàn.'],
  ['dai-cat', 'Hậu trọng: quý nhân phù trợ, làm việc lớn thành công.'],
  ['cat', 'Cương kiện: ý chí mạnh, vượt khó để đạt mục tiêu.'],
  ['cat', 'Có chí thì nên: công danh hiển đạt, quyền lực.'],
  ['hung', 'Tỏa chướng: trắc trở, dễ gặp tai ương bất ngờ.'],
  ['hung', 'Phá diệt: mọi việc khó thành, lo âu triền miên.'],
  ['dai-cat', 'Minh nguyệt: độc lập, có uy, được tôn trọng.'],
  ['hung', 'Thu thảo: suy yếu, dễ gặp nghịch cảnh.'],
  ['dai-cat', 'Húc nhật: như mặt trời mọc, phát triển nhanh, tráng lệ.'],
  ['dai-cat', 'Tiền tài: tay trắng làm nên, của cải dồi dào.'],
  ['cat', 'Anh mẫn: tài hoa, nhạy bén; cần mềm mỏng hơn.'],
  ['ban', 'Biến quái: anh hùng gian nan, đời nhiều thăng trầm.'],
  ['ban', 'Tăng trưởng: dễ thành công giữa chừng, hay bị chê bai.'],
  ['hung', 'Phong ba: sóng gió, ly biệt, khó yên ổn.'],
  ['cat', 'Trí mưu: có tài thao lược, đạt được ước vọng.'],
  ['ban', 'Phi vận: được mất khó lường, cần thận trọng.'],
  ['dai-cat', 'Trí dũng song toàn: phúc lộc dồi dào, gia đạo hưng.'],
  ['dai-cat', 'Bảo mã kim yên: gặp thời, may mắn bất ngờ.'],
  ['dai-cat', 'Thăng thiên: danh vọng, quyền lực; cương quá dễ gãy.'],
  ['hung', 'Phá gia: tai họa dồn dập, khó giữ tài sản.'],
  ['cat', 'Ôn hòa: bình an, hợp văn chương nghệ thuật.'],
  ['ban', 'Ba lan: nghĩa hiệp nhưng đời nhiều sóng gió.'],
  ['cat', 'Mãnh hổ: trung thực, có uy quyền, thành công.'],
  ['ban', 'Ý chí mỏng nhưng giỏi nghệ thuật, kỹ thuật.'],
  ['cat', 'Phú quý vinh hoa, phải vượt khó mới đạt.'],
  ['ban', 'Thăng trầm, ưa mạo hiểm, cần giữ chừng mực.'],
  ['dai-cat', 'Đức vọng cao: danh lợi song toàn, được tín nhiệm.'],
  ['ban', 'Đa tài nhưng thiếu chuyên tâm.'],
  ['ban', 'Tán tài: bề ngoài tốt đẹp, bên trong khó khăn.'],
  ['hung', 'Phiền muộn, hao tổn, việc lớn khó thành.'],
  ['dai-cat', 'Thuận buồm xuôi gió: danh vọng, sự nghiệp vững.'],
  ['hung', 'Chìm nổi, gian khổ, phải nhẫn nại.'],
  ['cat', 'Khai hoa: hợp tác thành công, con cháu hưởng phúc.'],
  ['cat', 'Có tài làm thầy, làm cố vấn, được kính trọng.'],
  ['ban', 'Cát hung khó lường, phụ thuộc hoàn cảnh.'],
  ['ban', 'Thành bại xen kẽ, cần giữ vững lập trường.'],
  ['ban', 'Thịnh rồi suy, nên biết lo xa.'],
  ['cat', 'Có tầm nhìn, đạt thành tựu lớn.'],
  ['ban', 'Ngoài tốt trong lo, cần cẩn trọng tài chính.'],
  ['hung', 'Nhiều trở ngại, việc khó thành.'],
  ['ban', 'Ngoài thịnh trong suy, nên giữ gìn.'],
  ['hung', 'Thiếu nghị lực, công việc lận đận.'],
  ['cat', 'Vượt qua gian khó rồi thành công.'],
  ['ban', 'Trước khổ sau sướng, hậu vận khá.'],
  ['hung', 'Thiếu kiên nhẫn, khó thành việc.'],
  ['hung', 'Mơ hồ, bất định, dễ lạc hướng.'],
  ['cat', 'Danh lợi song thu, cần hòa nhã với người.'],
  ['hung', 'Nền tảng yếu, nhiều tai họa nhỏ.'],
  ['cat', 'Vạn sự như ý, phú quý vinh hoa.'],
  ['hung', 'Chìm nổi gian truân.'],
  ['cat', 'Phúc thọ dồi dào, gia đạo hưng thịnh.'],
  ['hung', 'Trong ngoài bất hòa, dễ mất tín nhiệm.'],
  ['cat', 'Thông suốt, gia nghiệp hưng vượng.'],
  ['cat', 'Thông minh, sáng tạo, phát đạt.'],
  ['hung', 'Bất an, dễ gặp nạn.'],
  ['hung', 'Trống rỗng, nhiều ưu phiền.'],
  ['ban', 'Cát nhiều hung ít nhưng thiếu quyết đoán.'],
  ['hung', 'Bề ngoài may mắn, bên trong khổ sở.'],
  ['ban', 'Chí cao lực mỏng; an phận thì tốt.'],
  ['hung', 'Gặp nghịch cảnh, khó phát huy.'],
  ['ban', 'Giữ thì tốt, tiến thì dễ hỏng.'],
  ['hung', 'Ly tán, khuynh gia bại sản.'],
  ['ban', 'Trước tốt sau xấu hoặc ngược lại.'],
  ['ban', 'Trung niên tốt, về già suy.'],
  ['hung', 'Thiếu tín nghĩa, khó thành công.'],
  ['hung', 'Gian nan, ẩn tàng hung họa.'],
];

/** Bảng 80 số (1…80). */
export const QUE80: { level: Level; meaning: string }[] = T.map(([level, meaning]) => ({ level, meaning }));

/** 4 số cuối chia 80, lấy phần dư (dư 0 → 80). */
export function que80(digits: string): number {
  const tail = digits.replace(/\D/g, '').slice(-4);
  const r = Number(tail || '0') % 80;
  return r === 0 ? 80 : r;
}

export function nut(digits: string): number {
  const s = digits.replace(/\D/g, '').split('').reduce((a, d) => a + Number(d), 0);
  return s % 10 === 0 ? 10 : s % 10;
}

export const DIGIT_HANH: Hanh[] = ['Thổ', 'Thủy', 'Hỏa', 'Mộc', 'Kim', 'Thổ', 'Thủy', 'Hỏa', 'Mộc', 'Kim'];

export type Rel = 'sinh-menh' | 'binh-hoa' | 'menh-khac' | 'menh-sinh' | 'khac-menh';
export function relation(h: Hanh, menh: Hanh): Rel {
  if (h === menh) return 'binh-hoa';
  if (SINH[h] === menh) return 'sinh-menh';
  if (SINH[menh] === h) return 'menh-sinh';
  if (KHAC[h] === menh) return 'khac-menh';
  return 'menh-khac';
}
export const REL_LABEL: Record<Rel, string> = {
  'sinh-menh': 'tương sinh cho mệnh (rất tốt)',
  'binh-hoa': 'bình hòa với mệnh (tốt)',
  'menh-khac': 'mệnh khắc được (trung bình)',
  'menh-sinh': 'mệnh sinh ra, hao tổn nhẹ (trung bình)',
  'khac-menh': 'khắc mệnh (xấu)',
};
const REL_SCORE: Record<Rel, number> = { 'sinh-menh': 1, 'binh-hoa': 0.85, 'menh-khac': 0.5, 'menh-sinh': 0.4, 'khac-menh': 0 };

export function menhOfYear(lunarYear: number) {
  return napAm(canOfYear(lunarYear), chiOfYear(lunarYear));
}

export interface Pair {
  text: string;
  meaning: string;
  good: boolean;
}

const PAIRS: Record<string, [string, boolean]> = {
  '68': ['Lộc phát', true], '86': ['Phát lộc', true], '66': ['Lộc lộc', true], '88': ['Phát phát', true],
  '99': ['Trường cửu', true], '39': ['Thần tài nhỏ', true], '79': ['Thần tài lớn', true], '38': ['Ông địa nhỏ', true],
  '78': ['Ông địa lớn', true], '83': ['Phát tài', true], '18': ['Mãi phát', true], '28': ['Mãi phát (nhị phát)', true],
  '69': ['Lộc vững bền', true], '89': ['Phát mãi', true],
  '49': ['Dân gian kiêng (“bốn chín chưa qua”)', false], '53': ['Dân gian kiêng (“năm ba chưa qua”)', false],
  '13': ['Số kém may theo quan niệm phương Tây', false], '44': ['Âm gần “tử tử”, nhiều người kiêng', false],
};

export function notablePairs(digits: string): Pair[] {
  const d = digits.replace(/\D/g, '');
  const seen = new Set<string>();
  const out: Pair[] = [];
  for (let i = 0; i < d.length - 1; i++) {
    const p = d.slice(i, i + 2);
    if (PAIRS[p] && !seen.has(p)) {
      seen.add(p);
      out.push({ text: p, meaning: PAIRS[p][0], good: PAIRS[p][1] });
    }
  }
  return out;
}

/** Kiểu số đẹp ở đuôi: tứ quý, tam hoa, sảnh tiến, lặp, gánh. */
export function patterns(digits: string): string[] {
  const d = digits.replace(/\D/g, '');
  const out: string[] = [];
  const tail = (n: number) => d.slice(-n);
  const same = (s: string) => s.length > 1 && /^(\d)\1+$/.test(s);
  if (d.length >= 5 && same(tail(5))) out.push(`Ngũ quý ${tail(5)}`);
  else if (d.length >= 4 && same(tail(4))) out.push(`Tứ quý ${tail(4)}`);
  else if (d.length >= 3 && same(tail(3))) out.push(`Tam hoa ${tail(3)}`);
  for (const n of [5, 4, 3]) {
    const t = tail(n);
    if (t.length === n && t.split('').every((c, i) => i === 0 || Number(c) === Number(t[i - 1]) + 1)) {
      out.push(`Sảnh tiến ${t}`);
      break;
    }
  }
  const t4 = tail(4);
  if (t4.length === 4 && t4[0] === t4[2] && t4[1] === t4[3] && t4[0] !== t4[1]) out.push(`Số lặp ${t4}`);
  if (t4.length === 4 && t4[0] === t4[3] && t4[1] === t4[2] && t4[0] !== t4[1]) out.push(`Số gánh ${t4}`);
  return out;
}

export interface ScorePart {
  label: string;
  value: number;
  max: number;
  note: string;
}

export interface NumberReport {
  digits: string;
  que: number;
  queInfo: { level: Level; meaning: string };
  nut: number;
  hanhCount: Record<Hanh, number>;
  duong: number;
  am: number;
  pairs: Pair[];
  patterns: string[];
  menh?: { year: number; name: string; hanh: Hanh; good: number; bad: number; rel: Rel };
  parts: ScorePart[];
  score: number;
}

const QUE_SCORE: Record<Level, number> = { 'dai-cat': 3, cat: 2.5, ban: 1.5, hung: 0.5 };

/**
 * Chấm điểm dãy số trên thang 10: quẻ 80 số (3), nút (2), âm dương (2), hợp mệnh (3).
 * Không có năm sinh thì phần hợp mệnh tính theo cặp số đẹp/xấu.
 */
export function analyzeNumber(raw: string, lunarYear?: number): NumberReport {
  const digits = raw.replace(/\D/g, '');
  const q = que80(digits);
  const queInfo = QUE80[q - 1];
  const n = nut(digits);
  const hanhCount: Record<Hanh, number> = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
  let duong = 0;
  for (const c of digits) {
    hanhCount[DIGIT_HANH[Number(c)]]++;
    if (Number(c) % 2) duong++;
  }
  const am = digits.length - duong;
  const pairs = notablePairs(digits);
  const pats = patterns(digits);

  const parts: ScorePart[] = [];
  parts.push({ label: 'Quẻ 80 số', value: QUE_SCORE[queInfo.level], max: 3, note: `Số ${q}: ${LEVEL_LABEL[queInfo.level]}` });
  const nutScore = n >= 9 ? 2 : n >= 7 ? 1.5 : n >= 5 ? 1 : 0.5;
  parts.push({ label: 'Nút', value: nutScore, max: 2, note: `${n} nút${n >= 9 ? ' (nút cao, rất đẹp)' : n <= 3 ? ' (nút thấp)' : ''}` });
  const diff = Math.abs(duong - am);
  const adScore = diff <= 2 ? 2 : diff <= 4 ? 1 : 0.5;
  parts.push({
    label: 'Âm dương',
    value: adScore,
    max: 2,
    note: `${duong} số dương (lẻ), ${am} số âm (chẵn) — ${diff <= 2 ? 'cân bằng' : duong > am ? 'thiên dương' : 'thiên âm'}`,
  });

  let menh: NumberReport['menh'];
  if (lunarYear) {
    const m = menhOfYear(lunarYear);
    let sum = 0;
    let good = 0;
    let bad = 0;
    for (const c of digits) {
      const r = relation(DIGIT_HANH[Number(c)], m.hanh);
      sum += REL_SCORE[r];
      if (r === 'sinh-menh' || r === 'binh-hoa') good++;
      if (r === 'khac-menh') bad++;
    }
    const last = relation(DIGIT_HANH[Number(digits.at(-1) ?? 0)], m.hanh);
    menh = { year: lunarYear, name: m.name, hanh: m.hanh, good, bad, rel: last };
    const v = digits.length ? (sum / digits.length) * 3 : 0;
    parts.push({ label: 'Hợp mệnh', value: Math.round(v * 10) / 10, max: 3, note: `Mệnh ${m.name}: ${good} số hợp, ${bad} số khắc; số cuối ${REL_LABEL[last]}` });
  } else {
    const g = pairs.filter((p) => p.good).length + pats.length;
    const b = pairs.filter((p) => !p.good).length;
    const v = Math.max(0.5, Math.min(3, 1.5 + g * 0.5 - b * 0.75));
    parts.push({ label: 'Cặp số dân gian', value: v, max: 3, note: 'Chưa có năm sinh — chấm theo cặp số đẹp/xấu' });
  }
  const score = Math.round(parts.reduce((a, p) => a + p.value, 0) * 10) / 10;
  return { digits, que: q, queInfo, nut: n, hanhCount, duong, am, pairs, patterns: pats, menh, parts, score };
}

export const verdict = (score: number) =>
  score >= 8 ? 'Rất đẹp' : score >= 6.5 ? 'Đẹp' : score >= 5 ? 'Khá' : score >= 3.5 ? 'Trung bình' : 'Chưa đẹp';

export const PROVINCES: Record<string, string> = {
  '11': 'Cao Bằng', '12': 'Lạng Sơn', '14': 'Quảng Ninh', '15': 'Hải Phòng', '16': 'Hải Phòng', '17': 'Thái Bình',
  '18': 'Nam Định', '19': 'Phú Thọ', '20': 'Thái Nguyên', '21': 'Yên Bái', '22': 'Tuyên Quang', '23': 'Hà Giang',
  '24': 'Lào Cai', '25': 'Lai Châu', '26': 'Sơn La', '27': 'Điện Biên', '28': 'Hòa Bình', '29': 'Hà Nội', '30': 'Hà Nội',
  '31': 'Hà Nội', '32': 'Hà Nội', '33': 'Hà Nội', '34': 'Hải Dương', '35': 'Ninh Bình', '36': 'Thanh Hóa', '37': 'Nghệ An',
  '38': 'Hà Tĩnh', '40': 'Hà Nội', '41': 'TP. Hồ Chí Minh', '43': 'Đà Nẵng', '47': 'Đắk Lắk', '48': 'Đắk Nông',
  '49': 'Lâm Đồng', '50': 'TP. Hồ Chí Minh', '51': 'TP. Hồ Chí Minh', '52': 'TP. Hồ Chí Minh', '53': 'TP. Hồ Chí Minh',
  '54': 'TP. Hồ Chí Minh', '55': 'TP. Hồ Chí Minh', '56': 'TP. Hồ Chí Minh', '57': 'TP. Hồ Chí Minh', '58': 'TP. Hồ Chí Minh',
  '59': 'TP. Hồ Chí Minh', '60': 'Đồng Nai', '61': 'Bình Dương', '62': 'Long An', '63': 'Tiền Giang', '64': 'Vĩnh Long',
  '65': 'Cần Thơ', '66': 'Đồng Tháp', '67': 'An Giang', '68': 'Kiên Giang', '69': 'Cà Mau', '70': 'Tây Ninh', '71': 'Bến Tre',
  '72': 'Bà Rịa – Vũng Tàu', '73': 'Quảng Bình', '74': 'Quảng Trị', '75': 'Thừa Thiên Huế', '76': 'Quảng Ngãi',
  '77': 'Bình Định', '78': 'Phú Yên', '79': 'Khánh Hòa', '80': 'Cơ quan trung ương', '81': 'Gia Lai', '82': 'Kon Tum',
  '83': 'Sóc Trăng', '84': 'Trà Vinh', '85': 'Ninh Thuận', '86': 'Bình Thuận', '88': 'Vĩnh Phúc', '89': 'Hưng Yên',
  '90': 'Hà Nam', '92': 'Quảng Nam', '93': 'Bình Phước', '94': 'Bạc Liêu', '95': 'Hậu Giang', '97': 'Bắc Kạn',
  '98': 'Bắc Giang', '99': 'Bắc Ninh',
};

export interface Plate {
  raw: string;
  code: string | null;
  province: string | null;
  series: string | null;
  number: string;
}

/** Tách biển số: mã tỉnh (2 số) + sê-ri (chữ, có thể kèm 1 số) + 4–5 số. */
export function parsePlate(raw: string): Plate | null {
  const up = raw.toUpperCase().trim();
  const mk = (code: string, series: string, number: string): Plate => ({ raw, code, province: PROVINCES[code] ?? null, series, number });
  // Có dấu ngăn sau sê-ri: "29B1-234.56", "30A 123.45".
  const sep = up.match(/^(\d{2})[\s-]*([A-Z]{1,2}\d?)[\s\-.]+([\d.\s]+)$/);
  if (sep) {
    const num = sep[3].replace(/\D/g, '');
    if (num.length === 4 || num.length === 5) return mk(sep[1], sep[2], num);
  }
  // Viết liền: 6 số sau chữ → sê-ri có 1 số (xe máy); 4–5 số → biển ô tô.
  const s = up.replace(/[^0-9A-Z]/g, '');
  const m = s.match(/^(\d{2})([A-Z]{1,2})(\d{4,6})$/);
  if (m) return m[3].length === 6 ? mk(m[1], m[2] + m[3][0], m[3].slice(1)) : mk(m[1], m[2], m[3]);
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return null;
  return { raw, code: null, province: null, series: null, number: digits.slice(-5) };
}

export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2);
  return /^\d{9,11}$/.test(d) ? d : null;
}
