// Dòng chào đầu trang chủ (như trang gốc): thứ, ngày dương; "Chào buổi …"; ngày âm lịch và can chi ngày.
// Tính theo giờ Việt Nam, không phụ thuộc múi giờ của máy chủ.
import { CAN, CHI } from '../engine/constants';
import { dayCanChi } from '../engine/birth';
import { jdFromDate, solarToLunar } from '../engine/lunar';

const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const LUNAR_MONTH = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Giờ hiện tại ở Việt Nam (UTC+7, không có giờ mùa hè). */
export function vnNow(now = new Date()) {
  const t = new Date(now.getTime() + 7 * 3600_000);
  return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear(), hour: t.getUTCHours(), wd: t.getUTCDay() };
}

export const partOfDay = (hour: number) => (hour < 4 ? 'tối' : hour < 11 ? 'sáng' : hour < 13 ? 'trưa' : hour < 18 ? 'chiều' : 'tối');

export function greeting(now = new Date()) {
  const { d, m, y, hour, wd } = vnNow(now);
  const l = solarToLunar(d, m, y);
  const dc = dayCanChi(jdFromDate(d, m, y));
  return {
    /** "Thứ sáu, 04/12/2026" */
    date: `${WEEKDAY[wd]}, ${pad(d)}/${pad(m)}/${y}`,
    /** "Chào buổi chiều" — client nối thêm tên người dùng. */
    hello: `Chào buổi ${partOfDay(hour)}`,
    /** "Âm lịch 26 tháng Mười năm Bính Ngọ · ngày Nhâm Tý" */
    lunar: `Âm lịch ${l.day} tháng ${LUNAR_MONTH[l.month - 1]}${l.leap ? ' nhuận' : ''} năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]} · ngày ${CAN[dc.can]} ${CHI[dc.chi]}`,
  };
}
