// Xem tử vi theo chủ đề (cung Mệnh, Phu Thê, đại vận, tình duyên…): dựng sẵn dữ liệu hiển thị.
import { readPalace } from '../../engine/analysis';
import type { BirthInput, Chart, Palace } from '../../engine/chart';
import { CHI, LUC_SAT, mod12 } from '../../engine/constants';
import { canChiOfYear } from '../../engine/birth';
import { DISCLAIMER, MAIN_STARS, PALACE_INFO, SIHUA_IN_PALACE } from '../../data/interpret';
import {
  auxMeaning, brightnessLabel, chartContextLines, computeTuVi, decadeHoa, decadeRows, decadesFor, hasStar, loveYears, mainOf,
  natureOf, palaceAsk, palaceBlock, palaceByName, palaceScore, readByName, starLine, starsWhere, starTexts, tieuHanPalaceOf,
  verdictOf, type PalaceBlockData, type TuViData,
} from './common';

export const CHU_DE_TOPICS = [
  'cung-menh', 'cung-than', 'cung-phu-the', 'cung-tai-bach', 'cung-quan-loc', 'cung-dien-trach', 'cung-tu-tuc',
  'cung-phuc-duc', 'dai-van', 'tieu-van', 'tai-van', 'tinh-duyen', 'cong-danh', 'gia-dao-con-cai', 'suc-khoe',
] as const;
export type ChuDeTopic = (typeof CHU_DE_TOPICS)[number];

const PALACE_TOPIC: Partial<Record<ChuDeTopic, string>> = {
  'cung-menh': 'Mệnh', 'cung-phu-the': 'Phu Thê', 'cung-tai-bach': 'Tài Bạch', 'cung-quan-loc': 'Quan Lộc',
  'cung-dien-trach': 'Điền Trạch', 'cung-tu-tuc': 'Tử Tức', 'cung-phuc-duc': 'Phúc Đức',
};

const tp4 = (i: number) => [i, mod12(i + 4), mod12(i + 8), mod12(i + 6)];
const rangeText = (d: { decade: Palace }[]) => d.map((x) => `${x.decade.daiHan.from}–${x.decade.daiHan.to} tuổi`).join(', ');

function palaceTopic(chart: Chart, name: string) {
  const r = readByName(chart, name);
  const decades = decadesFor(chart, name);
  const best = [...decades].sort((a, b) => b.score - a.score)[0];
  const worst = [...decades].sort((a, b) => a.score - b.score)[0];
  const p = r.palace;
  const dh = decadeHoa(chart, p);
  const menh = palaceByName(chart, 'Mệnh');
  return {
    kind: 'palace' as const,
    name,
    block: palaceBlock(r),
    menhExtra:
      name === 'Mệnh'
        ? {
            keywords: mainOf(chart, menh).flatMap((s) => MAIN_STARS[s.name]?.keywords ?? []),
            banMenh: chart.banMenh.name,
            cuc: chart.cuc.ten,
            menhChu: chart.menhChu,
            thanChu: chart.thanChu,
            thanCu: chart.thanCu,
          }
        : null,
    from: p.daiHan.from,
    to: p.daiHan.to,
    ask: palaceAsk(name),
    can: p.can,
    loc: { star: dh['Hóa Lộc'].star, palace: dh['Hóa Lộc'].palace.name },
    ky: { star: dh['Hóa Kỵ'].star, palace: dh['Hóa Kỵ'].palace.name },
    best: { from: best.decade.daiHan.from, to: best.decade.daiHan.to },
    worst: { from: worst.decade.daiHan.from, to: worst.decade.daiHan.to },
    decades: decadeRows(chart, name),
  };
}

function thanTopic(chart: Chart) {
  const p = chart.palaces[chart.thanIndex];
  const r = readPalace(chart, p);
  const tc = chart.thanChu;
  return {
    kind: 'than' as const,
    name: p.name,
    chi: p.chi,
    thanMeaning: PALACE_INFO['Thân']?.meaning ?? '',
    palaceMeaning: PALACE_INFO[p.name]?.meaning ?? '',
    thanChu: tc,
    thanChuText: MAIN_STARS[tc] ? ` — ${MAIN_STARS[tc].nature}` : auxMeaning(tc) ? ` — ${auxMeaning(tc)}` : '',
    block: palaceBlock(r, `Cung ${p.name} (nơi Thân cư)`),
  };
}

function daiVanBlock(chart: Chart, p: Palace, label: string) {
  const sc = palaceScore(chart, p.index);
  const dh = decadeHoa(chart, p);
  return {
    label,
    from: p.daiHan.from,
    to: p.daiHan.to,
    score: sc,
    verdict: verdictOf(sc),
    name: p.name,
    can: p.can,
    chi: p.chi,
    starLine: starLine(p),
    ask: palaceAsk(p.name),
    stars: mainOf(chart, p).map((s) => ({ name: s.name, label: brightnessLabel(s.brightness), text: natureOf(s.name) })),
    hoa: (['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'] as const).map((h) => ({
      h,
      star: dh[h].star,
      palace: dh[h].palace.name,
      text: SIHUA_IN_PALACE[h]?.[dh[h].palace.name] ?? '',
    })),
  };
}

function daiVanTopic({ chart, reading }: TuViData) {
  const v = chart.view;
  const cur = v.daiHanIndex !== null ? chart.palaces[v.daiHanIndex] : null;
  const sorted = [...chart.palaces].sort((a, b) => a.daiHan.from - b.daiHan.from);
  const next = cur ? sorted[sorted.findIndex((p) => p.index === cur.index) + 1] : sorted[0];
  return {
    kind: 'dai-van' as const,
    viewYear: v.year,
    cucSo: chart.cuc.so,
    cur: cur ? daiVanBlock(chart, cur, 'Đại vận hiện tại') : null,
    next: next ? daiVanBlock(chart, next, cur ? 'Đại vận kế tiếp' : 'Đại vận đầu tiên') : null,
    all: reading.daiHan.map((d) => ({
      index: d.palace.index,
      from: d.palace.daiHan.from,
      to: d.palace.daiHan.to,
      name: d.palace.name,
      starLine: starLine(d.palace),
      isCurrent: d.isCurrent,
      score: d.score,
      verdict: d.verdict,
    })),
  };
}

function tieuVanTopic({ chart, reading }: TuViData) {
  const th = chart.palaces[chart.view.tieuHanIndex];
  return {
    kind: 'tieu-van' as const,
    year: chart.view.year,
    canChi: chart.view.canChi,
    age: chart.view.age,
    yearly: reading.yearly,
    block: palaceBlock(readPalace(chart, th), `Cung tiểu hạn: ${th.name}`),
    monthly: reading.monthly,
  };
}

function taiVanTopic(chart: Chart) {
  const tai = readByName(chart, 'Tài Bạch');
  const phuc = readByName(chart, 'Phúc Đức');
  const dien = readByName(chart, 'Điền Trạch');
  const avg = Math.round((tai.score * 2 + phuc.score + dien.score) / 4);
  const decades = decadesFor(chart, 'Tài Bạch');
  const top = [...decades].sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.decade.daiHan.from - b.decade.daiHan.from);
  const v = chart.view;
  return {
    kind: 'tai-van' as const,
    avg,
    verdict: verdictOf(avg),
    scores: { tai: tai.score, phuc: phuc.score, dien: dien.score },
    stars: starTexts(tai.palace.chinhTinh, 'Tài Bạch'),
    borrowed: tai.borrowed ? tai.mainStars.join(', ') : null,
    top: rangeText(top),
    viewYear: v.year,
    luuLoc: chart.palaces[v.luuHoa['Hóa Lộc'].index].name,
    where: starsWhere(chart, ['Lộc Tồn', 'Hóa Lộc', 'Vũ Khúc', 'Thiên Phủ', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Đại Hao', 'Tiểu Hao'], 'Các sao tài lộc trên lá số'),
    block: palaceBlock(tai),
    decades: decadeRows(chart, 'Tài Bạch'),
  };
}

function tinhDuyenTopic(chart: Chart) {
  const pt = readByName(chart, 'Phu Thê');
  const years = loveYears(chart);
  const upcoming = years.filter((y) => y.year >= chart.view.year).slice(0, 6);
  const menhTP = tp4(chart.menhIndex);
  const daoNearMenh = ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Thiên Riêu'].filter((n) => menhTP.includes(chart.starIndex[n]));
  const p = pt.palace;
  return {
    kind: 'tinh-duyen' as const,
    stars: starTexts(p.chinhTinh, 'Phu Thê'),
    borrowed: pt.borrowed ? pt.mainStars.join(', ') || 'cung đối' : null,
    daoText: daoNearMenh.length
      ? `Các sao đào hoa ${daoNearMenh.join(', ')} chiếu về Mệnh: bạn có duyên, dễ được để ý; nên chọn lọc mối quan hệ để tránh rối ren.`
      : 'Sao đào hoa không tụ quanh Mệnh: tình cảm thường đến từ sự quen biết lâu dài hơn là tiếng sét ái tình.',
    tuanTriet: p.tuan || p.triet ? (p.tuan && p.triet ? 'Tuần và Triệt' : p.tuan ? 'Tuần' : 'Triệt') : null,
    noUpcoming: upcoming.length === 0,
    years: upcoming.length ? upcoming : years.slice(-4),
    block: palaceBlock(pt),
    where: starsWhere(chart, ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Thiên Riêu', 'Cô Thần', 'Quả Tú'], 'Sao tình cảm trên lá số'),
  };
}

function congDanhTopic(chart: Chart) {
  const ql = readByName(chart, 'Quan Lộc');
  const decades = decadesFor(chart, 'Quan Lộc');
  const top = [...decades].sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.decade.daiHan.from - b.decade.daiHan.from);
  const menhTP = tp4(chart.menhIndex);
  const study = ['Văn Xương', 'Văn Khúc', 'Hóa Khoa', 'Thiên Khôi', 'Thiên Việt', 'Tam Thai', 'Bát Tọa', 'Quốc Ấn'].filter((n) => menhTP.includes(chart.starIndex[n]));
  return {
    kind: 'cong-danh' as const,
    stars: starTexts(ql.palace.chinhTinh, 'Quan Lộc'),
    borrowed: ql.borrowed ? ql.mainStars.join(', ') || 'cung đối' : null,
    studyText: study.length
      ? `Tam phương Mệnh có ${study.join(', ')} — thuận lợi cho học hành, thi cử, bằng cấp và được cấp trên trọng dụng.`
      : 'Tam phương Mệnh ít văn tinh, quý tinh: thành công nhờ kinh nghiệm thực tế và sự bền bỉ nhiều hơn là bằng cấp.',
    top: rangeText(top),
    block: palaceBlock(ql),
    decades: decadeRows(chart, 'Quan Lộc'),
    where: starsWhere(chart, ['Văn Xương', 'Văn Khúc', 'Hóa Khoa', 'Hóa Quyền', 'Thiên Khôi', 'Thiên Việt', 'Tả Phù', 'Hữu Bật', 'Quốc Ấn'], 'Văn tinh, quý tinh trên lá số'),
  };
}

function giaDaoTopic(chart: Chart) {
  const rs = ['Phụ Mẫu', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Điền Trạch'].map((n) => readByName(chart, n));
  return {
    kind: 'gia-dao' as const,
    rows: rs.map((r) => ({ name: r.palace.name, starLine: starLine(r.palace), score: r.score, verdict: r.verdict })),
    blocks: rs.map((r) => palaceBlock(r)),
  };
}

function sucKhoeTopic(chart: Chart) {
  const ta = readByName(chart, 'Tật Ách');
  const menh = palaceByName(chart, 'Mệnh');
  const sat = [menh, ta.palace].flatMap((p) => p.hungTinh.filter((s) => LUC_SAT.includes(s.name)).map((s) => `${s.name} (cung ${p.name})`));
  const years: { year: number; canChi: string; age: number; why: string }[] = [];
  for (let age = Math.max(chart.view.age, 1); age < chart.view.age + 10; age++) {
    const y = chart.lunar.year + age - 1;
    const th = tieuHanPalaceOf(chart, y);
    const bad = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Bệnh Phù', 'Thiên Hình'].filter((n) => hasStar(th, n));
    if (th.name === 'Tật Ách' || bad.length >= 2)
      years.push({ year: y, canChi: canChiOfYear(y), age, why: th.name === 'Tật Ách' ? 'tiểu hạn vào cung Tật Ách' : `tiểu hạn gặp ${bad.join(', ')}` });
  }
  return {
    kind: 'suc-khoe' as const,
    stars: starTexts(mainOf(chart, ta.palace), 'Tật Ách'),
    satText: sat.length
      ? `Sát tinh ở Mệnh/Tật Ách: ${sat.join(', ')} — nên chú ý an toàn khi lao động, đi lại và tránh làm việc quá sức.`
      : 'Mệnh và Tật Ách không có lục sát tinh: thể trạng nền tương đối ổn, giữ thói quen sinh hoạt điều độ là đủ.',
    years,
    block: palaceBlock(ta),
  };
}

function body(topic: ChuDeTopic, data: TuViData) {
  const { chart } = data;
  const palace = PALACE_TOPIC[topic];
  if (palace) return palaceTopic(chart, palace);
  switch (topic) {
    case 'cung-than': return thanTopic(chart);
    case 'dai-van': return daiVanTopic(data);
    case 'tieu-van': return tieuVanTopic(data);
    case 'tai-van': return taiVanTopic(chart);
    case 'tinh-duyen': return tinhDuyenTopic(chart);
    case 'cong-danh': return congDanhTopic(chart);
    case 'gia-dao-con-cai': return giaDaoTopic(chart);
    default: return sucKhoeTopic(chart);
  }
}

export function chuDe(topic: ChuDeTopic, input: BirthInput) {
  const data = computeTuVi(input);
  const { chart } = data;
  return {
    topic,
    notes: chart.notes,
    header: `${chart.name} · ${chart.canChi.year} · ${chart.amDuong} · Mệnh tại ${CHI[chart.menhIndex]} · ${chart.cuc.ten}`,
    body: body(topic, data),
    disclaimer: DISCLAIMER,
    /** Chỉ dùng cho ngữ cảnh AI. */
    chartLines: chartContextLines(chart),
  };
}

export type ChuDeResult = ReturnType<typeof chuDe>;

const blockText = (b: PalaceBlockData) =>
  [`${b.title}: ${b.score}/100 (${b.verdict}). ${b.intro}`, ...b.hoa, b.tuanTriet ?? '', b.notableStars.length ? 'Phụ tinh: ' + b.notableStars.map((s) => s.name).join(', ') + '.' : '']
    .filter(Boolean)
    .join('\n');

/** Ngữ cảnh AI cho xem theo chủ đề. */
export function chuDeContext(r: ChuDeResult): string {
  const b = r.body;
  const lines: string[] = [...r.chartLines];
  switch (b.kind) {
    case 'palace':
      lines.push(blockText(b.block));
      lines.push(`Đại hạn tại cung ${b.name}: ${b.from}–${b.to} tuổi. Giai đoạn thuận nhất ${b.best.from}–${b.best.to}, cần thận trọng ${b.worst.from}–${b.worst.to}.`);
      lines.push('Cung ' + b.name + ' qua từng đại hạn: ' + b.decades.map((d) => `${d.from}–${d.to}: ${d.score} ${d.verdict}`).join('; '));
      break;
    case 'than':
      lines.push(`Thân cư ${b.name} (${b.chi}). Thân chủ ${b.thanChu}${b.thanChuText}.`, blockText(b.block));
      break;
    case 'dai-van':
      for (const d of [b.cur, b.next]) if (d) lines.push(`${d.label}: ${d.from}–${d.to} tuổi, cung ${d.name} (${d.starLine}), ${d.score}/100 ${d.verdict}. Tứ hóa: ${d.hoa.map((h) => `${h.h} ${h.star} → ${h.palace}`).join('; ')}.`);
      lines.push('12 đại vận: ' + b.all.map((d) => `${d.from}–${d.to} ${d.name} ${d.score}`).join('; '));
      break;
    case 'tieu-van':
      lines.push(`Năm ${b.year} (${b.canChi}), ${b.age} tuổi.`, ...b.yearly, blockText(b.block));
      lines.push('Nguyệt hạn: ' + b.monthly.map((m) => `tháng ${m.month} ${m.palace} ${m.score}`).join('; '));
      break;
    case 'tai-van':
      lines.push(`Tài vận: ${b.avg}/100 (${b.verdict}); Tài Bạch ${b.scores.tai}, Phúc Đức ${b.scores.phuc}, Điền Trạch ${b.scores.dien}. Giai đoạn thuận: ${b.top}. Năm ${b.viewYear} Lưu Hóa Lộc vào cung ${b.luuLoc}.`);
      lines.push(blockText(b.block));
      break;
    case 'tinh-duyen':
      lines.push(b.daoText, blockText(b.block));
      lines.push('Năm có tín hiệu tình duyên: ' + b.years.map((y) => `${y.year} (${y.age} tuổi: ${y.reasons.join(', ')})`).join('; '));
      break;
    case 'cong-danh':
      lines.push(b.studyText, `Giai đoạn công danh thuận: ${b.top}.`, blockText(b.block));
      break;
    case 'gia-dao':
      lines.push(...b.blocks.map(blockText));
      break;
    case 'suc-khoe':
      lines.push(b.satText, blockText(b.block));
      if (b.years.length) lines.push('Năm cần chú ý sức khỏe: ' + b.years.map((y) => `${y.year} (${y.why})`).join('; '));
      break;
  }
  return lines.join('\n');
}
