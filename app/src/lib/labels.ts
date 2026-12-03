// Nhãn hiển thị tĩnh dùng cho form và giao diện (không có phép tính).
export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
export const GIO_RANGES = [
  '23:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59', '07:00–08:59', '09:00–10:59',
  '11:00–12:59', '13:00–14:59', '15:00–16:59', '17:00–18:59', '19:00–20:59', '21:00–22:59',
];
export const HANH = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'] as const;
export type Hanh = (typeof HANH)[number];
export const CHI_HANH: Hanh[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
/** Nhãn 12 canh giờ trong form chọn giờ sinh, cùng cách ghi với trang gốc. */
export const GIO_LABELS = CHI.map((c, i) => `${c} (${String((i * 2 + 23) % 24).padStart(2, '0')}:00–${String((i * 2 + 1) % 24).padStart(2, '0')}:00)`);
