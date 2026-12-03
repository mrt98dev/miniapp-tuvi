// Bát trạch: cung phi theo năm sinh âm lịch + giới tính, 8 hướng cát hung.
import type { Gender } from '../../engine/chart';
import type { Hanh } from '../../engine/constants';

export type Dir = 'Bắc' | 'Đông Bắc' | 'Đông' | 'Đông Nam' | 'Nam' | 'Tây Nam' | 'Tây' | 'Tây Bắc';
export const DIRS: Dir[] = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
export const DIR_ANGLE: Record<Dir, number> = {
  Bắc: 0, 'Đông Bắc': 45, Đông: 90, 'Đông Nam': 135, Nam: 180, 'Tây Nam': 225, Tây: 270, 'Tây Bắc': 315,
};

export type StarId = 'sinh-khi' | 'thien-y' | 'dien-nien' | 'phuc-vi' | 'hoa-hai' | 'luc-sat' | 'ngu-quy' | 'tuyet-menh';

export const STARS: Record<StarId, { name: string; good: boolean; rank: number; meaning: string }> = {
  'sinh-khi': { name: 'Sinh Khí', good: true, rank: 1, meaning: 'Hướng tốt nhất: thu hút tài lộc, danh tiếng, sức sống dồi dào. Hợp cửa chính, hướng nhà, bàn làm việc.' },
  'thien-y': { name: 'Thiên Y', good: true, rank: 2, meaning: 'Cải thiện sức khỏe, được quý nhân phù trợ, gia đạo bình an. Hợp đầu giường, hướng bếp.' },
  'dien-nien': { name: 'Diên Niên', good: true, rank: 3, meaning: 'Củng cố các mối quan hệ, hôn nhân, gia đình hòa thuận, tuổi thọ. Hợp phòng ngủ vợ chồng.' },
  'phuc-vi': { name: 'Phục Vị', good: true, rank: 4, meaning: 'Bình yên, vững vàng, tăng sức mạnh tinh thần, hợp học tập, thi cử, thờ cúng.' },
  'hoa-hai': { name: 'Họa Hại', good: false, rank: 5, meaning: 'Dễ gặp thị phi, thất bại nhỏ, chuyện không may. Mức xấu nhẹ nhất.' },
  'luc-sat': { name: 'Lục Sát', good: false, rank: 6, meaning: 'Xáo trộn tình cảm, kiện tụng, tai nạn vặt, mâu thuẫn trong nhà.' },
  'ngu-quy': { name: 'Ngũ Quỷ', good: false, rank: 7, meaning: 'Mất việc, hỏa hoạn, cãi vã, hao tài. Nên tránh đặt cửa, giường ở hướng này.' },
  'tuyet-menh': { name: 'Tuyệt Mệnh', good: false, rank: 8, meaning: 'Hướng xấu nhất: bệnh tật, phá sản, chia ly. Hợp đặt nhà vệ sinh, kho để "trấn" hướng xấu.' },
};

export const STAR_ORDER: StarId[] = ['sinh-khi', 'thien-y', 'dien-nien', 'phuc-vi', 'hoa-hai', 'luc-sat', 'ngu-quy', 'tuyet-menh'];

export interface Cung {
  so: number;
  name: string;
  quai: string;
  dir: Dir;
  hanh: Hanh;
  group: 'Đông tứ mệnh' | 'Tây tứ mệnh';
  /** Hướng theo thứ tự STAR_ORDER. */
  stars: Dir[];
}

const C = (so: number, name: string, quai: string, dir: Dir, hanh: Hanh, stars: Dir[]): Cung => ({
  so, name, quai, dir, hanh, stars,
  group: [1, 3, 4, 9].includes(so) ? 'Đông tứ mệnh' : 'Tây tứ mệnh',
});

export const CUNG: Record<number, Cung> = {
  1: C(1, 'Khảm', '☵', 'Bắc', 'Thủy', ['Đông Nam', 'Đông', 'Nam', 'Bắc', 'Tây', 'Tây Bắc', 'Đông Bắc', 'Tây Nam']),
  2: C(2, 'Khôn', '☷', 'Tây Nam', 'Thổ', ['Đông Bắc', 'Tây', 'Tây Bắc', 'Tây Nam', 'Đông', 'Nam', 'Đông Nam', 'Bắc']),
  3: C(3, 'Chấn', '☳', 'Đông', 'Mộc', ['Nam', 'Bắc', 'Đông Nam', 'Đông', 'Tây Nam', 'Đông Bắc', 'Tây Bắc', 'Tây']),
  4: C(4, 'Tốn', '☴', 'Đông Nam', 'Mộc', ['Bắc', 'Nam', 'Đông', 'Đông Nam', 'Tây Bắc', 'Tây', 'Tây Nam', 'Đông Bắc']),
  6: C(6, 'Càn', '☰', 'Tây Bắc', 'Kim', ['Tây', 'Đông Bắc', 'Tây Nam', 'Tây Bắc', 'Đông Nam', 'Bắc', 'Đông', 'Nam']),
  7: C(7, 'Đoài', '☱', 'Tây', 'Kim', ['Tây Bắc', 'Tây Nam', 'Đông Bắc', 'Tây', 'Bắc', 'Đông Nam', 'Nam', 'Đông']),
  8: C(8, 'Cấn', '☶', 'Đông Bắc', 'Thổ', ['Tây Nam', 'Tây Bắc', 'Tây', 'Đông Bắc', 'Nam', 'Đông', 'Bắc', 'Đông Nam']),
  9: C(9, 'Ly', '☲', 'Nam', 'Hỏa', ['Đông', 'Đông Nam', 'Bắc', 'Nam', 'Đông Bắc', 'Tây Nam', 'Tây', 'Tây Bắc']),
};

const wrap9 = (n: number) => ((n - 1) % 9 + 9) % 9 + 1;

/**
 * Số cung phi. Cách phổ biến: cộng các chữ số năm sinh, lấy dư khi chia 9 (dư 0 → 9);
 * nam = 11 − dư, nữ = 4 + dư (quá 9 thì trừ 9). Cách cộng 2 số cuối
 * (1900–1999: nam 10 − x, nữ 5 + x; từ 2000: nam 9 − x, nữ 6 + x) cho cùng kết quả.
 * Số 5 không có quẻ: nam → Khôn (2), nữ → Cấn (8).
 */
export function kuaNumber(lunarYear: number, gender: Gender): number {
  const r = wrap9(lunarYear % 9 || 9);
  return gender === 'nam' ? wrap9(11 - r) : wrap9(4 + r);
}

export function cungPhi(lunarYear: number, gender: Gender): Cung & { kua: number } {
  const kua = kuaNumber(lunarYear, gender);
  const so = kua === 5 ? (gender === 'nam' ? 2 : 8) : kua;
  return { ...CUNG[so], kua };
}

export function directions(c: Cung): { dir: Dir; star: StarId }[] {
  return STAR_ORDER.map((star, i) => ({ dir: c.stars[i], star }));
}

export const starAt = (c: Cung, dir: Dir): StarId => STAR_ORDER[c.stars.indexOf(dir)];
export const dirOf = (c: Cung, star: StarId): Dir => c.stars[STAR_ORDER.indexOf(star)];

export interface Advice {
  item: string;
  text: string;
}

export function advice(c: Cung): Advice[] {
  const d = (s: StarId) => `${dirOf(c, s)} (${STARS[s].name})`;
  return [
    { item: 'Hướng nhà / cửa chính', text: `Ưu tiên ${d('sinh-khi')}, sau đó ${d('dien-nien')} hoặc ${d('thien-y')}. Tránh ${d('tuyet-menh')} và ${d('ngu-quy')}.` },
    { item: 'Bếp', text: `“Tọa hung hướng cát”: đặt bếp ở phía xấu như ${dirOf(c, 'tuyet-menh')} hoặc ${dirOf(c, 'ngu-quy')}, miệng bếp/núm vặn quay về ${d('thien-y')} hoặc ${d('sinh-khi')}.` },
    { item: 'Bàn thờ', text: `Bàn thờ quay mặt về ${d('dien-nien')}, ${d('thien-y')} hoặc ${d('phuc-vi')}; lưng tựa tường vững, tránh quay về ${dirOf(c, 'tuyet-menh')}.` },
    { item: 'Giường ngủ', text: `Đầu giường hướng ${d('thien-y')} để tốt cho sức khỏe, hoặc ${d('dien-nien')} cho vợ chồng hòa hợp.` },
    { item: 'Bàn làm việc', text: `Ngồi quay mặt về ${d('sinh-khi')} để thăng tiến, hoặc ${d('phuc-vi')} khi cần tập trung học tập.` },
    { item: 'Nhà vệ sinh, kho', text: `Đặt ở các phía xấu ${dirOf(c, 'tuyet-menh')}, ${dirOf(c, 'ngu-quy')}, ${dirOf(c, 'luc-sat')} để “trấn” hung khí.` },
  ];
}

/** Hướng (0–359°) → tên hướng gần nhất. */
export function dirFromHeading(deg: number): Dir {
  return DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
