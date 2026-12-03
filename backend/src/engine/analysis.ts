// Luận giải lá số: chấm điểm cung, nhận diện cách cục, vận hạn.
import { CHI, CUNG_CHUC, HOA_NAMES, LUC_CAT, LUC_SAT, mod12, type HoaName } from './constants';
import { brightnessLabel, tamPhuongTuChinh, type Chart, type Palace, type Star } from './chart';
import {
  AM_DUONG_RELATION, AUX_STARS, CUC_INFO, DISCLAIMER, MAIN_STARS, MENH_CUC_RELATION, PALACE_INFO, SIHUA_IN_PALACE,
} from '../data/interpret';

export interface Pattern {
  name: string;
  tone: 'good' | 'bad' | 'mixed';
  detail: string;
}

export interface PalaceReading {
  palace: Palace;
  score: number; // 0–100
  verdict: string;
  intro: string;
  mainStars: string[];
  borrowed: boolean;
  notableStars: { name: string; kind: 'cat' | 'hung' | 'trung'; meaning: string }[];
  hoa: string[];
  tuanTriet: string | null;
  tamPhuong: string;
}

export interface Reading {
  overview: string[];
  patterns: Pattern[];
  palaces: PalaceReading[];
  daiHan: { palace: Palace; score: number; verdict: string; isCurrent: boolean }[];
  currentDaiHan: string[] | null;
  yearly: string[];
  monthly: { month: number; palace: string; score: number; verdict: string }[];
  disclaimer: string;
}

// Ngưỡng hiệu chỉnh theo phân vị điểm trên 36.000 cung ngẫu nhiên (p10=43, p50=60, p90=79).
export const VERDICT_GOOD = 66;
export const VERDICT_MID = 51;
export const verdictOf = (s: number) => (s >= 77 ? 'Rất tốt' : s >= VERDICT_GOOD ? 'Tốt' : s >= VERDICT_MID ? 'Trung bình' : s >= 43 ? 'Kém' : 'Cần thận trọng');
const allStars = (p: Palace): Star[] => [...p.chinhTinh, ...p.catTinh, ...p.hungTinh];
const has = (p: Palace, name: string) => allStars(p).some((s) => s.name === name);

/** Điểm thô của riêng một cung. */
function rawPalaceScore(p: Palace): number {
  let s = 0;
  for (const st of p.chinhTinh) s += ({ M: 2.2, V: 1.8, Đ: 1.1, B: 0.2, H: -1.6 } as const)[st.brightness ?? 'B'];
  for (const st of p.catTinh) {
    if (LUC_CAT.includes(st.name)) s += 1;
    else if (st.name === 'Hóa Lộc' || st.name === 'Hóa Quyền' || st.name === 'Hóa Khoa') s += 1.4;
    else if (['Thiên Mã', 'Ân Quang', 'Thiên Quý', 'Tam Thai', 'Bát Tọa', 'Thiên Quan', 'Thiên Phúc', 'Long Trì', 'Phượng Các', 'Thiên Đức', 'Nguyệt Đức', 'Giải Thần'].includes(st.name)) s += 0.35;
  }
  for (const st of p.hungTinh) {
    if (LUC_SAT.includes(st.name)) s -= st.brightness === 'Đ' ? 0.5 : 1.3;
    else if (st.name === 'Hóa Kỵ') s -= 1.6;
    else if (['Thiên Hình', 'Kiếp Sát', 'Thiên Không', 'Đại Hao', 'Tiểu Hao', 'Tang Môn', 'Bạch Hổ'].includes(st.name)) s -= 0.35;
  }
  // Tuần/Triệt: làm giảm cả cái tốt lẫn cái xấu; chính tinh hãm gặp Tuần Triệt lại bớt xấu.
  if (p.tuan || p.triet) s *= s > 0 ? 0.65 : 0.55;
  return s;
}

/** Điểm 0–100 của một cung, xét tam phương tứ chính. */
export function palaceScore(chart: Chart, idx: number): number {
  const [ban, xung, h1, h2] = tamPhuongTuChinh(idx);
  const P = chart.palaces;
  let s = rawPalaceScore(P[ban]) + 0.55 * rawPalaceScore(P[xung]) + 0.35 * (rawPalaceScore(P[h1]) + rawPalaceScore(P[h2]));
  if (P[ban].chinhTinh.length === 0) s -= 0.8; // vô chính diệu
  return Math.max(5, Math.min(95, Math.round(50 + s * 4.2)));
}

function starListText(stars: Star[]): string {
  return stars.map((s) => `${s.name}${s.brightness ? ` (${brightnessLabel(s.brightness)})` : ''}`).join(', ');
}

function topicText(palaceName: string, starName: string): string {
  const info = MAIN_STARS[starName];
  if (!info) return '';
  switch (palaceName) {
    case 'Quan Lộc': return info.career;
    case 'Tài Bạch': return info.wealth;
    case 'Phu Thê': return info.love;
    case 'Tật Ách': return info.health;
    default: return info.nature;
  }
}

export function readPalace(chart: Chart, p: Palace): PalaceReading {
  const P = chart.palaces;
  let main = p.chinhTinh;
  let borrowed = false;
  if (main.length === 0) {
    main = P[mod12(p.index + 6)].chinhTinh;
    borrowed = true;
  }
  const score = palaceScore(chart, p.index);
  const parts: string[] = [];
  const pi = PALACE_INFO[p.name];
  if (pi) parts.push(pi.meaning);
  if (borrowed) {
    parts.push(
      `Cung ${p.name} vô chính diệu (không có chính tinh), mượn sao cung xung chiếu ${P[mod12(p.index + 6)].name}: ${starListText(main) || 'cũng trống'}. Vô chính diệu thường linh hoạt, chịu ảnh hưởng mạnh của phụ tinh và hoàn cảnh.`,
    );
  } else {
    parts.push(`Chính tinh: ${starListText(main)}.`);
  }
  for (const s of main) {
    const info = MAIN_STARS[s.name];
    if (!info) continue;
    if (p.name === 'Mệnh') {
      const bright = s.brightness && s.brightness !== 'H';
      parts.push(`${s.name} — ${info.nature} ${bright ? info.bright : info.dark}`);
    } else {
      parts.push(`${s.name}: ${topicText(p.name, s.name)}`);
    }
  }

  const notable = [...p.catTinh, ...p.hungTinh]
    .filter((s) => s.kind !== 'hoa' && AUX_STARS[s.name] && (LUC_CAT.includes(s.name) || LUC_SAT.includes(s.name) || IMPORTANT_AUX.has(s.name)))
    .map((s) => ({ name: s.name, kind: AUX_STARS[s.name].kind, meaning: AUX_STARS[s.name].meaning }));

  const hoa: string[] = [];
  for (const h of HOA_NAMES) {
    const t = chart.tuHoa[h];
    if (t.index === p.index) hoa.push(`${h} (${t.star}): ${SIHUA_IN_PALACE[h]?.[p.name] ?? ''}`);
  }

  let tuanTriet: string | null = null;
  if (p.tuan && p.triet) tuanTriet = 'Cung gặp cả Tuần lẫn Triệt: mọi tác động (tốt lẫn xấu) đều bị kìm hãm mạnh, thường thành tựu muộn, cần kiên nhẫn.';
  else if (p.triet) tuanTriet = 'Cung gặp Triệt (Triệt Lộ Không Vong): giai đoạn đầu đời hay gặp trắc trở ở lĩnh vực này, càng về sau (sau ~30 tuổi) càng nhẹ.';
  else if (p.tuan) tuanTriet = 'Cung gặp Tuần (Tuần Trung Không Vong): ảnh hưởng âm thầm, kéo dài, khiến việc của cung này chậm mà chắc; sao xấu bị giảm bớt.';

  const [, xung, h1, h2] = tamPhuongTuChinh(p.index);
  const tamPhuong = `Tam phương tứ chính: xung chiếu ${P[xung].name} (${P[xung].chinhTinh.map((s) => s.name).join(', ') || 'trống'}), tam hợp ${P[h1].name} (${P[h1].chinhTinh.map((s) => s.name).join(', ') || 'trống'}) và ${P[h2].name} (${P[h2].chinhTinh.map((s) => s.name).join(', ') || 'trống'}).`;

  return {
    palace: p,
    score,
    verdict: verdictOf(score),
    intro: parts.join(' '),
    mainStars: main.map((s) => s.name),
    borrowed,
    notableStars: notable,
    hoa,
    tuanTriet,
    tamPhuong,
  };
}

const IMPORTANT_AUX = new Set([
  'Thiên Mã', 'Thiên Hình', 'Thiên Riêu', 'Hồng Loan', 'Thiên Hỷ', 'Đào Hoa', 'Hoa Cái', 'Thiên Khốc', 'Thiên Hư',
  'Cô Thần', 'Quả Tú', 'Kiếp Sát', 'Thiên Không', 'Ân Quang', 'Thiên Quý', 'Tam Thai', 'Bát Tọa', 'Long Trì',
  'Phượng Các', 'Thiên Quan', 'Thiên Phúc', 'Đại Hao', 'Tiểu Hao', 'Tang Môn', 'Bạch Hổ', 'Thái Tuế', 'Thiên Đức',
  'Nguyệt Đức', 'Giải Thần', 'Quốc Ấn', 'Thiên Y', 'Lưu Hà', 'Phá Toái',
]);

/** Nhận diện các cách cục phổ biến quanh cung Mệnh. */
export function detectPatterns(chart: Chart): Pattern[] {
  const P = chart.palaces;
  const m = chart.menhIndex;
  const menh = P[m];
  const tp = tamPhuongTuChinh(m).map((i) => P[i]);
  const inTP = (name: string) => tp.some((p) => has(p, name));
  const neighbors = [P[mod12(m - 1)], P[mod12(m + 1)]];
  const giap = (a: string, b: string) =>
    (has(neighbors[0], a) && has(neighbors[1], b)) || (has(neighbors[0], b) && has(neighbors[1], a));
  const main = menh.chinhTinh.map((s) => s.name);
  const at = (name: string) => chart.starIndex[name];
  const bright = (name: string) => {
    const s = P[at(name)].chinhTinh.find((x) => x.name === name);
    return !!s?.brightness && ['M', 'V', 'Đ'].includes(s.brightness);
  };
  const out: Pattern[] = [];
  const add = (cond: boolean, name: string, tone: Pattern['tone'], detail: string) => cond && out.push({ name, tone, detail });

  add(main.length > 0 && main.every((n) => ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].includes(n)), 'Tử Phủ Vũ Tướng', 'good',
    'Mệnh thuộc bộ Tử Phủ Vũ Tướng: thiên về ổn định, tổ chức, quản lý; hợp môi trường có trật tự, chức danh rõ ràng.');
  add(main.some((n) => ['Thất Sát', 'Phá Quân', 'Tham Lang'].includes(n)), 'Sát Phá Tham', 'mixed',
    'Mệnh thuộc bộ Sát Phá Tham: năng động, dám thay đổi, đời nhiều biến chuyển lớn; thành công nhờ dấn thân, cần kiểm soát tính nóng vội.');
  add(main.length > 0 && main.every((n) => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].includes(n)), 'Cơ Nguyệt Đồng Lương', 'good',
    'Mệnh thuộc bộ Cơ Nguyệt Đồng Lương: ôn hòa, chu đáo, giỏi tính toán, hợp công việc chuyên môn, hành chính, giáo dục, nghiên cứu.');
  add(main.includes('Cự Môn') && main.includes('Thái Dương'), 'Cự Nhật đồng cung', bright('Thái Dương') ? 'good' : 'mixed',
    'Cự Môn gặp Thái Dương ở Mệnh: giỏi ăn nói, lập luận; hợp nghề dùng lời nói (luật, giảng dạy, truyền thông). Thái Dương sáng thì danh tiếng tốt.');
  add(main.includes('Tử Vi') && main.includes('Thiên Phủ'), 'Tử Phủ đồng cung', 'good',
    'Tử Vi – Thiên Phủ đồng cung tại Dần/Thân: hai sao đế – khố hội tụ, chủ người có tầm nhìn, giữ được của, dễ được trọng dụng.');
  add(main.includes('Thất Sát') && [0, 2, 6, 8].includes(m), 'Thất Sát triều đẩu', 'good',
    'Thất Sát miếu địa tại Mệnh: ý chí mạnh, dám nghĩ dám làm, có khí chất lãnh đạo, dễ lập nghiệp lớn khi gặp thời.');
  add(inTP('Thái Dương') && inTP('Thái Âm') && bright('Thái Dương') && bright('Thái Âm'), 'Nhật Nguyệt tịnh minh', 'good',
    'Thái Dương và Thái Âm đều sáng sủa chiếu về Mệnh: trí tuệ minh mẫn, được người trên kẻ dưới giúp đỡ, công danh hanh thông.');
  add((main.includes('Thái Dương') && !bright('Thái Dương')) || (main.includes('Thái Âm') && !bright('Thái Âm')), 'Nhật/Nguyệt hãm địa', 'bad',
    'Thái Dương hoặc Thái Âm hãm tại Mệnh: dễ vất vả, ít được nâng đỡ; nên tự lực, kiên trì và chú ý sức khỏe mắt, tuần hoàn.');
  add(main.includes('Thái Dương') && main.includes('Thái Âm'), 'Nhật Nguyệt đồng lâm', 'mixed',
    'Thái Dương – Thái Âm đồng cung Sửu/Mùi: tính cách hai mặt cương nhu, đa tài nhưng hay do dự; cần chọn hướng đi rõ ràng.');
  add(giap('Tả Phù', 'Hữu Bật'), 'Tả Hữu giáp Mệnh', 'good', 'Tả Phù, Hữu Bật kẹp hai bên Mệnh: luôn có người phò trợ, được bạn bè, đồng nghiệp giúp đỡ đúng lúc.');
  add(giap('Văn Xương', 'Văn Khúc'), 'Xương Khúc giáp Mệnh', 'good', 'Văn Xương, Văn Khúc kẹp Mệnh: thông minh, học hành thuận lợi, có năng khiếu văn chương nghệ thuật.');
  add(giap('Thiên Khôi', 'Thiên Việt'), 'Khôi Việt giáp Mệnh', 'good', 'Thiên Khôi, Thiên Việt kẹp Mệnh: hay gặp quý nhân, có cơ hội được tiến cử.');
  add(giap('Kình Dương', 'Đà La'), 'Kình Đà giáp Mệnh', 'bad', 'Kình Dương, Đà La kẹp Mệnh: dễ bị áp lực, cạnh tranh, thị phi bủa vây; nên giữ chữ tín và mềm mỏng.');
  add(giap('Địa Không', 'Địa Kiếp'), 'Không Kiếp giáp Mệnh', 'bad', 'Địa Không, Địa Kiếp kẹp Mệnh: tài lộc dễ hao hụt bất ngờ; tránh đầu cơ mạo hiểm.');
  add(giap('Hỏa Tinh', 'Linh Tinh'), 'Hỏa Linh giáp Mệnh', 'bad', 'Hỏa Tinh, Linh Tinh kẹp Mệnh: tính nóng nảy, dễ gặp việc gấp gáp; nên rèn sự bình tĩnh.');
  add(inTP('Văn Xương') && inTP('Văn Khúc') && !giap('Văn Xương', 'Văn Khúc'), 'Xương Khúc hội Mệnh', 'good', 'Văn Xương – Văn Khúc hội chiếu Mệnh: học vấn tốt, khéo ăn nói, có duyên với thi cử, chữ nghĩa.');
  add(inTP('Tả Phù') && inTP('Hữu Bật') && !giap('Tả Phù', 'Hữu Bật'), 'Tả Hữu hội Mệnh', 'good', 'Tả Phù – Hữu Bật hội chiếu Mệnh: có tài tổ chức, được nhiều người ủng hộ.');
  add(inTP('Thiên Khôi') && inTP('Thiên Việt') && !giap('Thiên Khôi', 'Thiên Việt'), 'Khôi Việt hội Mệnh (Thiên Ất quý nhân)', 'good', 'Thiên Khôi – Thiên Việt hội Mệnh: gặp nhiều quý nhân, có cơ hội thăng tiến.');
  add(inTP('Hóa Lộc') && inTP('Hóa Quyền') && inTP('Hóa Khoa'), 'Khoa Quyền Lộc hội Mệnh (Tam hóa)', 'good', 'Ba sao Hóa Lộc, Hóa Quyền, Hóa Khoa đều chiếu Mệnh: tài, quyền, danh cùng hội; một trong những cách đẹp nhất.');
  add(inTP('Lộc Tồn') && inTP('Hóa Lộc'), 'Song Lộc', 'good', 'Lộc Tồn và Hóa Lộc cùng chiếu Mệnh: nguồn tài lộc dồi dào, có khả năng tích lũy.');
  add((inTP('Lộc Tồn') || inTP('Hóa Lộc')) && inTP('Thiên Mã'), 'Lộc Mã giao trì', 'good', 'Lộc gặp Thiên Mã trong tam phương Mệnh: tiền tài đến từ di chuyển, giao thương, làm ăn xa.');
  add(has(menh, 'Địa Không') || has(menh, 'Địa Kiếp'), 'Không Kiếp thủ Mệnh', 'mixed', 'Địa Không/Địa Kiếp tại Mệnh: tư duy khác người, dám mạo hiểm; thăng trầm lớn về tiền bạc, hợp nghề sáng tạo, kỹ thuật.');
  add(main.includes('Tham Lang') && (has(menh, 'Hỏa Tinh') || has(menh, 'Linh Tinh')), 'Hỏa Tham / Linh Tham', 'good', 'Tham Lang gặp Hỏa/Linh tại Mệnh: dễ phát đạt bất ngờ (hoạnh phát), nhất là trong kinh doanh.');
  add(has(menh, 'Hóa Kỵ'), 'Hóa Kỵ thủ Mệnh', 'bad', 'Hóa Kỵ tại Mệnh: hay suy nghĩ, dễ vướng thị phi hoặc tự làm khó mình; nên học cách buông bỏ và giao tiếp thẳng thắn.');
  add(inTP('Đào Hoa') && inTP('Hồng Loan') && inTP('Thiên Hỷ'), 'Đào Hồng Hỷ hội Mệnh', 'mixed', 'Đào Hoa, Hồng Loan, Thiên Hỷ cùng chiếu Mệnh: duyên dáng, được yêu mến, đường tình cảm phong phú.');
  add(inTP('Long Trì') && inTP('Phượng Các') && inTP('Bạch Hổ') && inTP('Hoa Cái'), 'Tứ Linh (Long Phượng Hổ Cái)', 'good', 'Long Trì, Phượng Các, Bạch Hổ, Hoa Cái hội Mệnh: có khí chất, danh giá, dễ được tôn trọng.');
  add(menh.chinhTinh.length === 0, 'Mệnh vô chính diệu', 'mixed', 'Mệnh không có chính tinh: tính cách linh hoạt, dễ thích nghi nhưng hay thay đổi; vận mệnh phụ thuộc nhiều vào cung xung chiếu và phụ tinh.');
  add(menh.tuan || menh.triet, 'Mệnh gặp Tuần/Triệt', 'mixed', 'Cung Mệnh gặp Tuần hoặc Triệt: tuổi trẻ nhiều trắc trở, càng về sau càng vững; tự lập là chính.');
  return out;
}

export function analyze(chart: Chart): Reading {
  const P = chart.palaces;
  const menh = P[chart.menhIndex];
  const overview: string[] = [];
  overview.push(
    `${chart.name} sinh năm ${chart.canChi.year} (${chart.amDuong}), bản mệnh ${chart.banMenh.name}, an ${chart.cuc.ten}. ${CUC_INFO[chart.cuc.ten] ?? ''}`,
  );
  overview.push(`Quan hệ Mệnh – Cục: ${MENH_CUC_RELATION[chart.menhCucRelation]}`);
  overview.push(AM_DUONG_RELATION[chart.amDuongMenh]);
  overview.push(
    `Mệnh an tại ${menh.chi}${menh.chinhTinh.length ? ` có ${starListText(menh.chinhTinh)}` : ' (vô chính diệu)'}; Thân cư ${chart.thanCu}. ${PALACE_INFO['Thân']?.meaning ?? ''}`,
  );
  overview.push(`Mệnh chủ ${chart.menhChu}, Thân chủ ${chart.thanChu}.`);

  // Đọc 12 cung theo thứ tự quan trọng.
  const order = ['Mệnh', 'Quan Lộc', 'Tài Bạch', 'Phu Thê', 'Thiên Di', 'Phúc Đức', 'Tật Ách', 'Điền Trạch', 'Tử Tức', 'Phụ Mẫu', 'Huynh Đệ', 'Nô Bộc'];
  const palaces = order.map((n) => readPalace(chart, P.find((p) => p.name === n)!));

  // Đại hạn
  const daiHan = [...P]
    .sort((a, b) => a.daiHan.from - b.daiHan.from)
    .map((p) => {
      const sc = palaceScore(chart, p.index);
      return { palace: p, score: sc, verdict: verdictOf(sc), isCurrent: p.isCurrentDaiHan };
    });

  const v = chart.view;
  let currentDaiHan: string[] | null = null;
  if (v.daiHanIndex !== null) {
    const p = P[v.daiHanIndex];
    const sc = palaceScore(chart, p.index);
    const main = p.chinhTinh.length ? p.chinhTinh : P[mod12(p.index + 6)].chinhTinh;
    currentDaiHan = [
      `Đại hạn ${p.daiHan.from}–${p.daiHan.to} tuổi đi qua cung ${p.name} (${p.can} ${p.chi}) — đánh giá: ${verdictOf(sc)} (${sc}/100).`,
      `Câu hỏi trọng tâm của 10 năm này: “${PALACE_INFO[p.name]?.asks ?? p.name}” Sao chủ đạo${p.chinhTinh.length ? '' : ' (mượn cung xung chiếu)'}: ${starListText(main) || 'không có chính tinh'}.`,
      ...main.map((s) => `${s.name}: ${MAIN_STARS[s.name]?.nature ?? ''}`),
    ];
    if (v.daiHanHoa) {
      const hoaLines = HOA_NAMES.map((h) => {
        const t = v.daiHanHoa![h];
        return `${h.replace('Hóa ', 'Đại hạn hóa ')} ở ${t.star} (cung ${P[t.index].name})`;
      });
      currentDaiHan.push(`Tứ hóa đại hạn (can ${p.can}): ${hoaLines.join('; ')}.`);
      const kyIdx = v.daiHanHoa['Hóa Kỵ'].index;
      if (kyIdx === chart.tuHoa['Hóa Kỵ'].index)
        currentDaiHan.push(`Lưu ý: Kỵ đại hạn trùng Kỵ gốc tại cung ${P[kyIdx].name} (song Kỵ) — việc thuộc cung này cần đặc biệt cẩn trọng trong 10 năm.`);
      const locIdx = v.daiHanHoa['Hóa Lộc'].index;
      currentDaiHan.push(`Nguồn thuận lợi của đại hạn nằm ở cung ${P[locIdx].name}; điểm vướng mắc nằm ở cung ${P[kyIdx].name}.`);
    }
  }

  // Tiểu hạn / lưu niên
  const th = P[v.tieuHanIndex];
  const tt = P[v.luuThaiTueIndex];
  const thScore = palaceScore(chart, th.index);
  const yearly: string[] = [
    `Năm ${v.year} (${v.canChi}), ${v.age} tuổi âm. Tiểu hạn tại cung ${th.name} (${th.chi}) — ${verdictOf(thScore)} (${thScore}/100); Lưu Thái Tuế tại cung ${tt.name} (${tt.chi}).`,
  ];
  const luuHoa = HOA_NAMES.map((h) => `${h.replace('Hóa', 'Lưu')} ở ${v.luuHoa[h].star} (cung ${P[v.luuHoa[h].index].name})`);
  yearly.push(`Tứ hóa lưu niên: ${luuHoa.join('; ')}.`);
  const luuAt = (p: Palace, n: string) => p.luuTinh.some((s) => s.name === n);
  const warn: string[] = [];
  if (luuAt(th, 'L. Kình Dương') || luuAt(th, 'L. Đà La')) warn.push('Lưu Kình/Đà nhập tiểu hạn: dễ va chạm, tranh chấp, nên cẩn thận khi đi lại, ký kết');
  if (luuAt(th, 'L. Tang Môn') || luuAt(th, 'L. Bạch Hổ')) warn.push('Lưu Tang Môn/Bạch Hổ chiếu tiểu hạn: lưu ý sức khỏe người thân, tránh mạo hiểm');
  if (v.luuHoa['Hóa Kỵ'].index === chart.tuHoa['Hóa Kỵ'].index) warn.push(`Lưu Kỵ trùng Kỵ gốc tại cung ${P[v.luuHoa['Hóa Kỵ'].index].name} — năm này việc của cung ấy dễ trục trặc`);
  if (v.luuHoa['Hóa Kỵ'].index === th.index) warn.push('Lưu Hóa Kỵ nhập tiểu hạn: nhiều lo nghĩ, nên làm chậm mà chắc');
  if (th.index === chart.menhIndex) warn.push('Tiểu hạn trùng cung Mệnh: năm bản lề, những thay đổi cá nhân có ảnh hưởng lâu dài');
  if (v.luuThaiTueIndex === chart.yearChi) warn.push('Năm tuổi (Lưu Thái Tuế về cung năm sinh): nên chủ động, giữ ổn định, tránh quyết định vội vàng');
  const good: string[] = [];
  if (luuAt(th, 'L. Lộc Tồn') || v.luuHoa['Hóa Lộc'].index === th.index) good.push('Lộc lưu niên nhập tiểu hạn: thuận lợi về tài chính, cơ hội kiếm tiền');
  if (luuAt(th, 'L. Thiên Mã')) good.push('Lưu Thiên Mã tại tiểu hạn: năm di chuyển, đổi chỗ làm hoặc đi xa có lợi');
  if (v.luuHoa['Hóa Khoa'].index === th.index) good.push('Lưu Khoa nhập tiểu hạn: thuận thi cử, danh tiếng, giấy tờ');
  if (v.luuHoa['Hóa Quyền'].index === th.index) good.push('Lưu Quyền nhập tiểu hạn: có cơ hội nắm quyền, được giao trọng trách');
  if (good.length) yearly.push('Điểm thuận: ' + good.join('; ') + '.');
  if (warn.length) yearly.push('Điểm cần lưu ý: ' + warn.join('; ') + '.');
  if (!good.length && !warn.length) yearly.push('Năm không có biến động lớn từ sao lưu; nên tập trung vào chủ đề của cung tiểu hạn.');

  const monthly = v.nguyetHan.map((idx, k) => {
    const sc = palaceScore(chart, idx);
    return { month: k + 1, palace: P[idx].name, score: sc, verdict: verdictOf(sc) };
  });

  return { overview, patterns: detectPatterns(chart), palaces, daiHan, currentDaiHan, yearly, monthly, disclaimer: DISCLAIMER };
}

export { CUNG_CHUC, CHI, HOA_NAMES };
export type { HoaName };
