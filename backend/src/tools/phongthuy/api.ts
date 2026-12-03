// API nhóm Phong thủy: la bàn bát trạch, thước Lỗ Ban, giải mã tên, bói số điện thoại / biển số xe.
import { resolveBirth } from '../../engine/birth';
import type { Hanh } from '../../engine/constants';
import { NUMBER_INFO } from '../vanmenh/data';
import { handler, needInput, qInt, ToolInputError, type ToolReq } from '../types';
import { DIRS, DIR_ANGLE, STARS, advice, cungPhi, directions, starAt, type Dir } from './battrach';
import { PRESETS, RULERS, goodRanges, measure, type RulerId } from './loban';
import { LINK_LABEL, analyzeName, splitName, type Link } from './names';
import { DIGIT_HANH, LEVEL_LABEL, analyzeNumber, normalizePhone, parsePlate, verdict, type Level, type NumberReport } from './numbers';
import { profileLunarYear } from './helpers';

type Tone = 'good' | 'mid' | 'bad';

/** Màu điểm tổng (thang 10). */
const scoreTone = (s: number): Tone => (s >= 6.5 ? 'good' : s >= 5 ? 'mid' : 'bad');

/** Năm sinh âm lịch từ q (nam=…), hợp lệ 1900–2100. */
const qYear = (q: URLSearchParams) => qInt(q, 'nam', 1900, 2100);

/* ---------------- La bàn bát trạch ---------------- */

const SHORT: Record<Dir, string> = { Bắc: 'B', 'Đông Bắc': 'ĐB', Đông: 'Đ', 'Đông Nam': 'ĐN', Nam: 'N', 'Tây Nam': 'TN', Tây: 'T', 'Tây Bắc': 'TB' };

function laBan(req: ToolReq) {
  const input = needInput(req);
  const b = resolveBirth(input);
  const c = cungPhi(b.lunar.year, input.gender);
  const yy = b.lunar.year % 100;
  const nam = input.gender === 'nam';
  const op = b.lunar.year < 2000 ? (nam ? '10 trừ' : '5 cộng') : nam ? '9 trừ' : '6 cộng';
  const dirs = directions(c);
  const star = (id: keyof typeof STARS) => ({ name: STARS[id].name, good: STARS[id].good, meaning: STARS[id].meaning });
  return {
    cung: { name: c.name, quai: c.quai, group: c.group, hanh: c.hanh as Hanh, dir: c.dir, kua: c.kua },
    lunarYear: b.lunar.year,
    canChiYear: b.canChi.year,
    explain:
      `${nam ? 'Nam' : 'Nữ'} sinh năm âm lịch ${b.lunar.year} (${b.canChi.year}). Cách tính: cộng 2 số cuối (${yy}) rồi lấy ${op} ` +
      `tổng đã rút gọn, được số ${c.kua}${c.kua === 5 ? ` (số 5 ký gửi: ${nam ? 'nam → Khôn' : 'nữ → Cấn'})` : ''}. ` +
      `Người ${c.group} hợp các hướng ${dirs.slice(0, 4).map((x) => x.dir).join(', ')}.`,
    /** 8 hướng theo thứ tự la bàn (Bắc, Đông Bắc, … — mỗi 45°), dùng cho vòng la bàn. */
    compass: DIRS.map((d) => {
      const id = starAt(c, d);
      return { dir: d, short: SHORT[d], angle: DIR_ANGLE[d], best: STARS[id].rank === 1, ...star(id) };
    }),
    /** 8 hướng theo thứ tự sao từ tốt nhất đến xấu nhất. */
    directions: dirs.map((x) => ({ dir: x.dir, ...star(x.star) })),
    advice: advice(c),
  };
}

/* ---------------- Thước Lỗ Ban ---------------- */

const RULER_IDS: RulerId[] = ['52.2', '42.9', '38.8'];
const fmt = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

function thuocLoBan(req: ToolReq) {
  const t = req.q.get('t');
  const rulerId = (RULER_IDS as string[]).includes(t ?? '') ? (t as RulerId) : '52.2';
  const raw = Number(req.q.get('cm'));
  const cm = Math.max(0, Math.min(1000, req.q.get('cm') && Number.isFinite(raw) ? raw : 127));
  const r = measure(cm, rulerId);
  const ruler = RULERS[rulerId];
  const ranges = goodRanges(cm, rulerId, 15);
  const start = r.cycle * ruler.length;
  return {
    cm,
    cmText: fmt(cm),
    rulerId,
    rulers: RULER_IDS.map((id) => ({ id, label: `${id.replace('.', ',')} cm` })),
    ruler: { title: ruler.title, use: ruler.use, lengthText: ruler.length.toString().replace('.', ',') },
    cung: { name: r.cung.name, good: r.cung.good, meaning: r.cung.meaning },
    sub: r.sub,
    subs: r.cung.subs.map((s, i) => ({ name: s, on: i === r.subIndex })),
    segments: ruler.cung.map((k, i) => ({ name: k.name, good: k.good, on: i === r.cungIndex })),
    /** Vị trí kim trên thước, 0–100. */
    markPct: (r.pos / ruler.length) * 100,
    scale: [fmt(start), fmt(start + ruler.length / 2), fmt(start + ruler.length)],
    posText: fmt(r.pos),
    cycle: r.cycle + 1,
    ranges: ranges.map((x) => ({
      key: x.from,
      label: `${fmt(x.from)}–${fmt(x.to)} · ${x.cung}`,
      text: `${fmt(x.from)}–${fmt(x.to)} cm (${x.cung})`,
      mid: Math.round(((x.from + x.to) / 2) * 10) / 10,
    })),
    presets: PRESETS,
  };
}

/* ---------------- Giải mã tên ---------------- */

const linkTone = (l: Link): Tone => (l === 'binh' ? 'mid' : l === 'khac' || l === 'bi-khac' ? 'bad' : 'good');

function giaiMaTen(req: ToolReq) {
  const profileYear = profileLunarYear(req.profile) ?? null;
  const ten = (req.q.get('ten') ?? '').trim();
  if (!ten) return { profileYear, report: null };
  if (!splitName(ten).length) throw new ToolInputError('Vui lòng nhập họ tên.');
  const r = analyzeName(ten, qYear(req.q))!;
  const num = (label: string, v: number) => ({ label, value: v, title: NUMBER_INFO[v]?.title ?? '' });
  return {
    profileYear,
    report: {
      name: r.name,
      score: r.score,
      verdict: verdict(r.score),
      tone: scoreTone(r.score),
      main: { word: r.main.word, hanh: r.main.hanh },
      menh: r.menh
        ? {
            year: r.menh.year,
            name: r.menh.name,
            hanh: r.menh.hanh,
            label: r.menh.label,
            tone: (r.menh.rel === 'sinh-menh' || r.menh.rel === 'binh-hoa' ? 'good' : r.menh.rel === 'khac-menh' ? 'bad' : '') as Tone | '',
          }
        : null,
      words: r.words.map((w, i) => ({
        word: w.word,
        hanh: w.hanh,
        meaning: w.meaning,
        /** Quan hệ với chữ đứng trước (chữ đầu: null). */
        link: i > 0 ? { label: LINK_LABEL[r.links[i - 1].link], tone: linkTone(r.links[i - 1].link) } : null,
      })),
      links: r.links.map((l) => ({ from: l.from, to: l.to, label: LINK_LABEL[l.link] })),
      numbers: [num('Chỉ số biểu đạt', r.expression), num('Chỉ số linh hồn', r.soul), num('Chỉ số nhân cách', r.personality)],
      expressionSummary: NUMBER_INFO[r.expression]?.summary ?? null,
    },
  };
}

/* ---------------- Bói số ---------------- */

const HANH_ORDER: Hanh[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
const levelTone = (l: Level): Tone => (l === 'hung' ? 'bad' : l === 'ban' ? 'mid' : 'good');

function numberView(r: NumberReport) {
  const n = Math.max(1, r.digits.length);
  return {
    digits: r.digits,
    tail4: r.digits.slice(-4),
    score: r.score,
    verdict: verdict(r.score),
    tone: scoreTone(r.score),
    parts: r.parts.map((p) => ({ ...p, pct: (p.value / p.max) * 100 })),
    que: r.que,
    queLevel: LEVEL_LABEL[r.queInfo.level],
    queTone: levelTone(r.queInfo.level),
    queMeaning: r.queInfo.meaning,
    digitList: r.digits.split('').map((d) => ({ d, hanh: DIGIT_HANH[Number(d)] })),
    hanhBars: HANH_ORDER.map((h) => ({ hanh: h, count: r.hanhCount[h], pct: (r.hanhCount[h] / n) * 100 })),
    duong: r.duong,
    am: r.am,
    amDuongNote:
      Math.abs(r.duong - r.am) <= 2
        ? 'Âm dương cân bằng — tốt.'
        : r.duong > r.am
          ? 'Thiên về dương: năng động nhưng dễ nóng vội.'
          : 'Thiên về âm: ổn định nhưng thiếu bứt phá.',
    nut: r.nut,
    nutNote: r.nut >= 9 ? ' — nút cao, được ưa chuộng.' : r.nut <= 3 ? ' — nút thấp.' : '.',
    patterns: r.patterns,
    pairs: r.pairs,
    menh: r.menh ? { year: r.menh.year, name: r.menh.name, hanh: r.menh.hanh } : null,
  };
}

type NumView = ReturnType<typeof numberView>;
interface BoiSoResult {
  profileYear: number | null;
  value: string;
  report: (NumView & { display: string; plate: { province: string; code: string; series: string } | null }) | null;
}

function boiSo(mode: 'phone' | 'plate', req: ToolReq): BoiSoResult {
  const profileYear = profileLunarYear(req.profile) ?? null;
  const value = (req.q.get(mode === 'phone' ? 'so' : 'bien') ?? '').trim();
  if (!value) return { profileYear, value, report: null };
  const nam = qYear(req.q);
  if (mode === 'phone') {
    const digits = normalizePhone(value);
    if (!digits) throw new ToolInputError('Số điện thoại không hợp lệ (cần 9–11 chữ số).');
    const v = numberView(analyzeNumber(digits, nam));
    return { profileYear, value, report: { ...v, display: v.digits.replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3'), plate: null } };
  }
  const plate = parsePlate(value);
  if (!plate) throw new ToolInputError('Không đọc được biển số. Ví dụ đúng: 30A-123.45 hoặc 29B1-234.56.');
  const v = numberView(analyzeNumber(plate.number, nam));
  return {
    profileYear,
    value,
    report: {
      ...v,
      display: value.toUpperCase(),
      plate: plate.province ? { province: plate.province, code: plate.code ?? '', series: plate.series ?? '' } : null,
    },
  };
}

function boiSoContext(mode: 'phone' | 'plate', r: BoiSoResult): string {
  const x = r.report;
  if (!x) return 'Người dùng chưa nhập số.';
  return [
    `${mode === 'phone' ? 'Số điện thoại' : 'Biển số xe'}: ${r.value}${x.plate ? ` (đăng ký tại ${x.plate.province}, sê-ri ${x.plate.series})` : ''}.`,
    `Dãy số xét: ${x.digits}. Quẻ 80 số (4 số cuối chia 80 lấy dư): số ${x.que} — ${x.queLevel}: ${x.queMeaning}`,
    `Nút: ${x.nut} nút. Âm dương: ${x.duong} số lẻ, ${x.am} số chẵn.`,
    'Ngũ hành các số: ' + x.hanhBars.map((h) => `${h.hanh} ${h.count}`).join(', ') + '.',
    x.pairs.length ? 'Cặp số dân gian: ' + x.pairs.map((p) => `${p.text} (${p.meaning})`).join(', ') + '.' : '',
    x.patterns.length ? 'Kiểu số: ' + x.patterns.join(', ') + '.' : '',
    x.menh ? `Chủ sở hữu sinh năm âm lịch ${x.menh.year}, mệnh ${x.menh.name} (${x.menh.hanh}).` : 'Chưa có năm sinh chủ sở hữu.',
    'Điểm thành phần: ' + x.parts.map((p) => `${p.label} ${p.value}/${p.max} (${p.note})`).join('; ') + '.',
    `Tổng điểm ${x.score}/10 — ${x.verdict}.`,
  ].filter(Boolean).join('\n');
}

export const handlers = {
  'la-ban': handler({
    run: laBan,
    context: (r) =>
      [
        `Cung phi: ${r.cung.quai} ${r.cung.name} (${r.cung.group}), hành ${r.cung.hanh}, hướng gốc ${r.cung.dir}.`,
        r.explain,
        '8 hướng: ' + r.directions.map((d) => `${d.dir} — ${d.name} (${d.good ? 'tốt' : 'xấu'})`).join('; ') + '.',
        'Bố trí nhà theo tuổi:',
        ...r.advice.map((a) => `- ${a.item}: ${a.text}`),
      ].join('\n'),
  }),
  'thuoc-lo-ban': handler({
    run: thuocLoBan,
    context: (r) =>
      [
        `Kích thước đo: ${r.cmText} cm, dùng ${r.ruler.title} (${r.ruler.use}).`,
        `Rơi vào cung ${r.cung.name} (${r.cung.good ? 'tốt' : 'xấu'}), cung nhỏ ${r.sub}. Ý nghĩa: ${r.cung.meaning}`,
        `Các khoảng tốt gần đó: ${r.ranges.map((x) => x.text).join('; ')}.`,
      ].join('\n'),
  }),
  'giai-ma-ten': handler({
    run: giaiMaTen,
    context: ({ report: r }) => {
      if (!r) return 'Người dùng chưa nhập họ tên.';
      return [
        `Họ tên: ${r.name}.`,
        'Ngũ hành từng chữ: ' + r.words.map((w) => `${w.word} — ${w.hanh}${w.meaning ? ` (${w.meaning})` : ' (theo phụ âm đầu)'}`).join('; ') + '.',
        'Quan hệ giữa các chữ: ' + (r.links.map((l) => `${l.from} → ${l.to}: ${l.label}`).join('; ') || 'tên một chữ') + '.',
        `Thần số học của tên: chỉ số biểu đạt ${r.numbers[0].value}, linh hồn ${r.numbers[1].value}, nhân cách ${r.numbers[2].value}.`,
        r.menh ? `Năm sinh ${r.menh.year}, mệnh ${r.menh.name}: tên chính "${r.main.word}" hành ${r.main.hanh} ${r.menh.label}.` : 'Chưa có năm sinh.',
        `Điểm tổng hợp: ${r.score}/10 (${r.verdict}).`,
      ].join('\n');
    },
  }),
  'boi-so-dien-thoai': handler({
    run: (req) => boiSo('phone', req),
    context: (r) => boiSoContext('phone', r),
  }),
  'boi-bien-so-xe': handler({
    run: (req) => boiSo('plate', req),
    context: (r) => boiSoContext('plate', r),
  }),
};
