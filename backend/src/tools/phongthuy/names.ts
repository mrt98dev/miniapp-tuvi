// Giải mã tên: ngũ hành từng chữ (bảng Hán-Việt phổ biến, dự phòng theo phụ âm đầu) + thần số học.
import { KHAC, SINH, type Hanh } from '../../engine/constants';
import { expressionNumber, personalityNumber, soulNumber } from '../thansohoc/engine';
import { menhOfYear, relation, REL_LABEL, type Rel } from './numbers';

const RAW = `
Nguyễn|Mộc|Họ phổ biến nhất Việt Nam
Trần|Hỏa|Họ của triều Trần
Lê|Mộc|Họ của triều Lê; hoa lê trong trắng
Phạm|Thủy|Họ phổ biến
Hoàng|Thổ|Vàng son, rực rỡ
Huỳnh|Thổ|Biến âm của Hoàng
Phan|Thủy|Họ phổ biến
Vũ|Thủy|Mưa lành; võ nghệ
Võ|Thủy|Võ nghệ, mạnh mẽ
Đặng|Hỏa|Họ phổ biến
Bùi|Thủy|Họ phổ biến
Đỗ|Mộc|Đỗ đạt, thành công
Hồ|Thủy|Hồ nước
Ngô|Mộc|Họ phổ biến
Dương|Hỏa|Mặt trời, ánh dương
Lý|Mộc|Cây mận; lý lẽ
Ái|Kim|Yêu thương, được quý mến
Âu|Kim|Âu yếm, dịu dàng
Bạch|Kim|Trong trắng, thanh khiết
Cương|Kim|Cứng cỏi, kiên cường
Cường|Kim|Mạnh mẽ, khỏe khoắn
Chung|Kim|Chung thủy, trọn vẹn
Chính|Kim|Ngay thẳng, chính trực
Doãn|Kim|Thành thật, đáng tin
Đoan|Kim|Đoan chính, ngay thẳng
Đồng|Kim|Đồng lòng, gắn bó
Hân|Kim|Vui vẻ, hân hoan
Hiền|Kim|Hiền hậu, có đức
Hữu|Kim|Có; bè bạn chân tình
Khanh|Kim|Cao quý, thanh lịch
Kính|Kim|Kính trọng, lễ độ
Kim|Kim|Quý giá như vàng
Liêm|Kim|Liêm khiết, trong sạch
Luyện|Kim|Rèn luyện, tinh luyện
Mạnh|Kim|Mạnh mẽ, đứng đầu
Mẫn|Kim|Nhanh nhẹn, thông minh
Mỹ|Kim|Xinh đẹp, hoàn mỹ
My|Kim|Xinh đẹp
Ngân|Kim|Bạc quý, giàu sang
Nghĩa|Kim|Sống có tình nghĩa
Nguyên|Kim|Khởi nguyên, trọn vẹn
Nhi|Kim|Nhỏ nhắn, đáng yêu
Phong|Kim|Phong thái, mạnh mẽ như gió
Phượng|Kim|Chim phượng, cao quý
Phụng|Kim|Chim phượng, cao quý
Sang|Kim|Sang trọng
Tâm|Kim|Tấm lòng, sống tình cảm
Thắng|Kim|Chiến thắng, thành công
Thế|Kim|Thế lực, vị thế
Thiết|Kim|Vững như sắt
Thị|Kim|Chữ đệm truyền thống của nữ
Thu|Kim|Mùa thu, dịu dàng
Thục|Kim|Hiền thục, nết na
Tiên|Kim|Tiên nữ, thoát tục
Tiền|Kim|Của cải; đi trước
Tín|Kim|Giữ chữ tín
Tố|Kim|Mộc mạc, trong trắng
Trang|Kim|Trang nhã, đoan trang
Trâm|Kim|Cây trâm, nữ tính quý phái
Tú|Kim|Ưu tú, xinh đẹp
Văn|Kim|Văn chương, học thức
Vi|Kim|Nhỏ nhắn, tinh tế
Vy|Kim|Nhỏ nhắn, tinh tế
Xuyến|Kim|Trang sức quý
Yến|Kim|Chim yến, thanh tao
Bách|Mộc|Cây bách, bền vững
Chi|Mộc|Cành cây; nhánh
Cúc|Mộc|Hoa cúc, thanh cao
Đào|Mộc|Hoa đào, tươi đẹp
Đạt|Mộc|Thành đạt
Đông|Mộc|Phương Đông
Giao|Mộc|Giao hòa, kết nối
Hạnh|Mộc|Đức hạnh, hạnh phúc
Hiếu|Mộc|Hiếu thảo
Hoa|Mộc|Bông hoa, tươi đẹp
Huệ|Mộc|Hoa huệ, trí tuệ
Hương|Mộc|Hương thơm
Kha|Mộc|Cành cây
Khoa|Mộc|Khoa bảng, đỗ đạt
Khôi|Mộc|Khôi ngô, đứng đầu
Kiện|Mộc|Khỏe mạnh
Kiều|Mộc|Kiều diễm, duyên dáng
Kiệt|Mộc|Hào kiệt, xuất chúng
Kỳ|Mộc|Kỳ lạ, xuất chúng
Lam|Mộc|Màu lam, thanh tao
Lâm|Mộc|Rừng cây, sung túc
Lan|Mộc|Hoa lan, cao quý
Liễu|Mộc|Cây liễu, mềm mại
Mai|Mộc|Hoa mai, thanh cao
Na|Mộc|Thướt tha, mềm mại
Nhã|Mộc|Nhã nhặn, thanh lịch
Nhân|Mộc|Nhân ái, lòng người
Oanh|Mộc|Chim oanh, giọng hay
Phương|Mộc|Hương thơm; phương hướng
Quế|Mộc|Cây quế, thơm quý
Quyên|Mộc|Chim quyên, xinh đẹp
Quỳnh|Mộc|Hoa quỳnh, quý hiếm
Sâm|Mộc|Rừng rậm; sâm quý
Thảo|Mộc|Cỏ thơm; hiếu thảo
Thiện|Mộc|Lương thiện
Thông|Mộc|Cây thông; thông minh
Thơ|Mộc|Thơ ca
Thư|Mộc|Sách vở, thư thái
Thương|Mộc|Yêu thương
Trà|Mộc|Hoa trà
Trúc|Mộc|Cây trúc, thanh cao
Tuấn|Mộc|Tuấn tú, tài giỏi
Tùng|Mộc|Cây tùng, vững vàng
Vinh|Mộc|Vinh hoa, vẻ vang
Xuân|Mộc|Mùa xuân, tươi trẻ
Băng|Thủy|Băng tuyết, trong sáng
Bằng|Thủy|Chim bằng; công bằng
Bình|Thủy|Bình yên, bình an
Diễm|Thủy|Diễm lệ, xinh đẹp
Duy|Thủy|Suy nghĩ; duy trì
Giang|Thủy|Dòng sông lớn
Hà|Thủy|Dòng sông
Hải|Thủy|Biển cả, rộng lớn
Hảo|Thủy|Tốt đẹp
Hằng|Thủy|Vĩnh hằng; ánh trăng
Hào|Thủy|Hào kiệt
Hậu|Thủy|Nhân hậu
Hiệp|Thủy|Hiệp nghĩa, hòa hợp
Hoài|Thủy|Hoài bão
Hoàn|Thủy|Hoàn hảo, trọn vẹn
Hội|Thủy|Hội tụ
Hợp|Thủy|Hòa hợp
Hưng|Thủy|Hưng thịnh
Huyền|Thủy|Huyền diệu, sâu sắc
Khánh|Thủy|Vui mừng; chuông khánh
Khê|Thủy|Suối nhỏ
Lệ|Thủy|Diễm lệ
Loan|Thủy|Chim loan
Long|Thủy|Rồng, cao quý
Luân|Thủy|Luân lý
Mi|Thủy|Xinh xắn
Nga|Thủy|Xinh đẹp như Hằng Nga
Nguyệt|Thủy|Mặt trăng
Nhàn|Thủy|Nhàn nhã, thanh thản
Như|Thủy|Như ý
Nhuận|Thủy|Nhuận sắc, tươi tốt
Nhung|Thủy|Mềm mại như nhung
Phi|Thủy|Bay cao, phi phàm
Phú|Thủy|Giàu có
Phúc|Thủy|Phúc đức, may mắn
Phước|Thủy|Phúc đức, may mắn
Quyết|Thủy|Quyết đoán
Sương|Thủy|Giọt sương
Tân|Thủy|Mới mẻ
Thanh|Thủy|Trong xanh, thanh cao
Thuận|Thủy|Thuận lợi, hòa thuận
Thùy|Thủy|Thùy mị, dịu dàng
Thúy|Thủy|Xanh biếc
Thủy|Thủy|Nước, dịu dàng
Toàn|Thủy|Toàn vẹn
Trí|Thủy|Trí tuệ
Tuệ|Thủy|Trí tuệ
Tuyền|Thủy|Suối nguồn
Tuyết|Thủy|Tuyết trắng, tinh khôi
Uyên|Thủy|Uyên bác, sâu sắc
Vân|Thủy|Mây trời
Ánh|Hỏa|Ánh sáng
Cẩm|Hỏa|Gấm vóc, rực rỡ
Chiến|Hỏa|Mạnh mẽ, chiến thắng
Đan|Hỏa|Màu đỏ; tấm lòng son
Đăng|Hỏa|Ngọn đèn; đăng khoa
Diệu|Hỏa|Kỳ diệu
Đình|Hỏa|Sân đình, nơi tôn nghiêm
Đoàn|Hỏa|Đoàn tụ
Đức|Hỏa|Đạo đức
Dũng|Hỏa|Dũng cảm
Hạ|Hỏa|Mùa hạ
Hiển|Hỏa|Hiển vinh
Hồng|Hỏa|Màu hồng, rực rỡ
Huân|Hỏa|Công lao
Hùng|Hỏa|Hùng mạnh
Huy|Hỏa|Huy hoàng
Khải|Hỏa|Khải hoàn
Linh|Hỏa|Linh hoạt, tinh anh
Ly|Hỏa|Quẻ Ly, ánh sáng
Lượng|Hỏa|Độ lượng
Minh|Hỏa|Sáng suốt
Nam|Hỏa|Phương Nam; nam nhi
Nhật|Hỏa|Mặt trời
Nhiên|Hỏa|Tự nhiên
Phát|Hỏa|Phát đạt
Quang|Hỏa|Ánh sáng, quang minh
Thái|Hỏa|Thái bình, to lớn
Thắm|Hỏa|Đỏ thắm, mặn mà
Thịnh|Hỏa|Thịnh vượng
Tiến|Hỏa|Tiến bộ
Tình|Hỏa|Tình cảm
Triết|Hỏa|Sáng suốt, triết lý
Trinh|Hỏa|Trinh trắng, tiết hạnh
Vĩ|Hỏa|Vĩ đại
Việt|Hỏa|Vượt lên; người Việt
An|Thổ|Bình an, yên ổn
Anh|Thổ|Tinh anh, tài giỏi
Bảo|Thổ|Bảo vật, quý giá
Bích|Thổ|Ngọc bích
Cát|Thổ|Tốt lành, may mắn
Châu|Thổ|Ngọc châu, quý báu
Công|Thổ|Công lao, công bằng
Đại|Thổ|To lớn
Danh|Thổ|Danh tiếng
Điền|Thổ|Ruộng đất, sung túc
Định|Thổ|Ổn định
Dung|Thổ|Bao dung
Duyên|Thổ|Có duyên
Gia|Thổ|Gia đình, gia tăng
Giáp|Thổ|Đứng đầu
Hòa|Thổ|Hòa thuận
Khang|Thổ|An khang
Khuê|Thổ|Sao Khuê văn chương
Kiên|Thổ|Kiên định
Lộc|Thổ|Tài lộc
Lợi|Thổ|Lợi ích
Ngọc|Thổ|Ngọc quý
Nghiêm|Thổ|Nghiêm trang
Nhất|Thổ|Đứng đầu
Ninh|Thổ|An ninh, yên ổn
Quân|Thổ|Quân tử
Quốc|Thổ|Đất nước
Quý|Thổ|Quý giá
Sơn|Thổ|Núi non, vững chãi
Tài|Thổ|Tài năng, tiền tài
Thạch|Thổ|Đá, vững vàng
Thành|Thổ|Thành công, thành thật
Thọ|Thổ|Trường thọ
Trân|Thổ|Trân quý
Trọng|Thổ|Được trọng vọng
Trung|Thổ|Trung thành
Trường|Thổ|Trường tồn
Tường|Thổ|Cát tường
Uy|Thổ|Uy nghiêm
Viên|Thổ|Viên mãn
Vĩnh|Thổ|Vĩnh cửu
Vương|Thổ|Vua, cao quý
Yên|Thổ|Yên bình
`;

export interface NameEntry {
  hanh: Hanh;
  meaning: string;
}

const key = (w: string) => w.normalize('NFC').toLowerCase();

export const NAME_TABLE: Record<string, NameEntry> = Object.fromEntries(
  RAW.trim()
    .split('\n')
    .map((l) => l.split('|'))
    .map(([w, h, m]) => [key(w), { hanh: h as Hanh, meaning: m }]),
);

const INITIAL_HANH: [string, Hanh][] = [
  ['ngh', 'Mộc'], ['ng', 'Mộc'], ['nh', 'Hỏa'], ['ch', 'Kim'], ['gh', 'Mộc'], ['gi', 'Kim'], ['kh', 'Mộc'],
  ['ph', 'Thủy'], ['qu', 'Mộc'], ['th', 'Hỏa'], ['tr', 'Hỏa'],
  ['c', 'Mộc'], ['g', 'Mộc'], ['k', 'Mộc'], ['q', 'Mộc'],
  ['d', 'Hỏa'], ['đ', 'Hỏa'], ['l', 'Hỏa'], ['n', 'Hỏa'], ['t', 'Hỏa'],
  ['r', 'Kim'], ['s', 'Kim'], ['x', 'Kim'],
  ['b', 'Thủy'], ['m', 'Thủy'], ['p', 'Thủy'], ['v', 'Thủy'], ['h', 'Thủy'],
];

/** Ngũ hành theo phụ âm đầu (ngũ âm); bắt đầu bằng nguyên âm → Thổ. */
export function hanhByInitial(word: string): Hanh {
  const w = key(word);
  for (const [p, h] of INITIAL_HANH) if (w.startsWith(p)) return h;
  return 'Thổ';
}

export interface WordInfo {
  word: string;
  hanh: Hanh;
  meaning: string | null;
  source: 'han-viet' | 'phu-am';
}

export function wordInfo(word: string): WordInfo {
  const e = NAME_TABLE[key(word)];
  return e
    ? { word, hanh: e.hanh, meaning: e.meaning, source: 'han-viet' }
    : { word, hanh: hanhByInitial(word), meaning: null, source: 'phu-am' };
}

export type Link = 'sinh' | 'duoc-sinh' | 'binh' | 'khac' | 'bi-khac';
export function link(a: Hanh, b: Hanh): Link {
  if (a === b) return 'binh';
  if (SINH[a] === b) return 'sinh';
  if (SINH[b] === a) return 'duoc-sinh';
  if (KHAC[a] === b) return 'khac';
  return 'bi-khac';
}
export const LINK_LABEL: Record<Link, string> = {
  sinh: 'tương sinh',
  'duoc-sinh': 'tương sinh',
  binh: 'bình hòa',
  khac: 'tương khắc',
  'bi-khac': 'tương khắc',
};

export interface NameReport {
  name: string;
  words: WordInfo[];
  main: WordInfo;
  links: { from: string; to: string; link: Link }[];
  expression: number;
  soul: number;
  personality: number;
  menh?: { year: number; name: string; hanh: Hanh; rel: Rel; label: string };
  score: number;
}

export function splitName(name: string): string[] {
  return name.normalize('NFC').trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
}

const REL_POINTS: Record<Rel, number> = { 'sinh-menh': 2.5, 'binh-hoa': 1.5, 'menh-khac': 0, 'menh-sinh': -0.5, 'khac-menh': -2 };

export function analyzeName(name: string, lunarYear?: number): NameReport | null {
  const ws = splitName(name);
  if (!ws.length) return null;
  const words = ws.map(wordInfo);
  const main = words[words.length - 1];
  const links = words.slice(1).map((w, i) => ({ from: words[i].word, to: w.word, link: link(words[i].hanh, w.hanh) }));
  let score = 5;
  for (const l of links) score += l.link === 'sinh' || l.link === 'duoc-sinh' ? 1.25 : l.link === 'binh' ? 0.5 : -1.25;
  let menh: NameReport['menh'];
  if (lunarYear) {
    const m = menhOfYear(lunarYear);
    const rel = relation(main.hanh, m.hanh);
    menh = { year: lunarYear, name: m.name, hanh: m.hanh, rel, label: REL_LABEL[rel] };
    score += REL_POINTS[rel];
  }
  return {
    name: ws.join(' '),
    words,
    main,
    links,
    expression: expressionNumber(name),
    soul: soulNumber(name),
    personality: personalityNumber(name),
    menh,
    score: Math.max(1, Math.min(10, Math.round(score * 10) / 10)),
  };
}
