// API nhóm Tử Vi: lá số 12 cung, tử vi trọn đời, giai đoạn cuộc đời, đoán giờ sinh, xem theo chủ đề.
import type { BirthInput, Chart, Palace } from '../../engine/chart';
import { VERDICT_GOOD, VERDICT_MID } from '../../engine/analysis';
import { CHI, GIO_RANGES, LUC_CAT, LUC_SAT, mod12 } from '../../engine/constants';
import { AUX_STARS, DISCLAIMER, MAIN_STARS, PALACE_INFO, SIHUA_IN_PALACE } from '../../data/interpret';
import { handler, needInput, ToolInputError, type ToolHandler, type ToolReq } from '../types';
import {
  brightnessLabel, chartContextLines, computeTuVi, decadeHoa, decadesFor, loveYears, mainOf, natureOf, palaceAsk, palaceScore,
  readByName, safeBuild, starLine, starTexts, tamPhuongTuChinh, verdictOf,
} from './common';
import { CHU_DE_TOPICS, chuDe, chuDeContext, type ChuDeResult, type ChuDeTopic } from './chude';

/* ---------------- Lá số 12 cung ---------------- */

const KEY_STARS = new Set([...LUC_CAT, ...LUC_SAT, 'Thiên Mã']);
const MENH_VCD = {
  meaning:
    'Mệnh vô chính diệu là Mệnh không có chính tinh tọa thủ. Người có Mệnh này thường linh hoạt, dễ thích nghi, chịu ảnh hưởng nhiều của môi trường, người xung quanh và các phụ tinh trong cung; tính cách định hình rõ dần theo trải nghiệm.',
  advice:
    'Nên chọn môi trường và người đồng hành tốt, đặt mục tiêu rõ ràng để không bị cuốn theo hoàn cảnh. Chính tinh mượn từ cung xung chiếu chỉ để tham khảo, cần xét thêm phụ tinh và tam phương tứ chính.',
};

function laSo(input: BirthInput) {
  const { chart, reading } = computeTuVi(input);
  const P = chart.palaces;
  const palaces = P.map((p) => {
    const r = reading.palaces.find((x) => x.palace.index === p.index)!;
    return {
      index: p.index,
      /** Tam phương tứ chính (tô nhạt khi chọn cung). */
      tp: tamPhuongTuChinh(p.index),
      ask: palaceAsk(p.name),
      /** Chính tinh (kể cả mượn cung xung chiếu) kèm thông tin. */
      main: r.mainStars.map((n) => {
        const st = P[chart.starIndex[n]].chinhTinh.find((x) => x.name === n);
        const info = MAIN_STARS[n];
        return {
          name: n,
          hanViet: info?.hanViet ?? '',
          element: info?.element ?? '',
          brightness: brightnessLabel(st?.brightness),
          hoa: st?.hoa ?? null,
          keywords: info?.keywords.join(' · ') ?? '',
        };
      }),
      /** Sao quan trọng hiện gọn trong ô lá số (lục cát, lục sát, Thiên Mã), kèm hóa nếu có. */
      key: [...p.catTinh, ...p.hungTinh]
        .filter((s) => KEY_STARS.has(s.name))
        .map((s) => ({ name: s.name, hung: s.kind === 'hung', hoa: s.hoa ? s.hoa.replace('Hóa ', '') : null })),
      /** Tạp diệu: phụ tinh còn lại (dòng cuối của "Đọc nhanh cung này"). */
      minor: [...p.catTinh, ...p.hungTinh].filter((s) => s.kind !== 'hoa' && !KEY_STARS.has(s.name)).map((s) => s.name),
      /**
       * Nét khái quát chính tinh — chỉ ở cung Mệnh, như trang gốc. Mệnh vô chính diệu thì mượn chính tinh
       * cung xung chiếu, đánh dấu borrowed ("mượn để tham khảo") và thu gọn mặc định.
       */
      profiles: p.index === chart.menhIndex
        ? r.mainStars.flatMap((n) => {
            const info = MAIN_STARS[n];
            return info ? [{ name: n, borrowed: r.borrowed, nature: info.nature, bright: info.bright, dark: info.dark }] : [];
          })
        : [],
      /** Ghi chú riêng khi Mệnh vô chính diệu. */
      vcdNote: p.index === chart.menhIndex && p.chinhTinh.length === 0 ? MENH_VCD : null,
      /** Phụ tinh trong cung (bỏ sao hóa). */
      aux: [...p.catTinh, ...p.hungTinh]
        .filter((s) => s.kind !== 'hoa')
        .map((s) => {
          const info = AUX_STARS[s.name];
          return { name: s.name, hung: s.kind === 'hung', brightness: brightnessLabel(s.brightness), group: info?.group ?? null, meaning: info?.meaning ?? null };
        }),
    };
  });
  const c = chart;
  return {
    chart,
    reading,
    palaces,
    historyLabel: `${c.name} — ${c.solar.day}/${c.solar.month}/${c.solar.year} giờ ${CHI[c.hourChi]} (${c.canChi.year}, ${c.amDuong})`,
  };
}

function laSoContext(r: ReturnType<typeof laSo>): string {
  const { chart, reading } = r;
  return [
    ...chartContextLines(chart),
    'Tổng quan: ' + reading.overview.join(' '),
    'Cách cục: ' + (reading.patterns.map((p) => `${p.name} (${p.detail})`).join('; ') || 'không có'),
    'Điểm 12 cung: ' + reading.palaces.map((x) => `${x.palace.name} ${x.score}/100 ${x.verdict}`).join('; '),
    reading.currentDaiHan ? 'Đại hạn hiện tại: ' + reading.currentDaiHan.join(' ') : '',
    `Vận năm ${chart.view.year} (${chart.view.canChi}): ` + reading.yearly.join(' '),
  ]
    .filter(Boolean)
    .join('\n');
}

/* ---------------- Tử vi trọn đời ---------------- */

function strengthsAndCautions(chart: Chart) {
  const ids = tamPhuongTuChinh(chart.menhIndex);
  const strengths: string[] = [];
  const cautions: string[] = [];
  for (const i of [ids[0], ids[2], ids[3], ids[1]])
    for (const s of [...chart.palaces[i].catTinh, ...chart.palaces[i].hungTinh]) {
      const info = AUX_STARS[s.name];
      if (!info) continue;
      if (LUC_CAT.includes(s.name) || ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Thiên Mã'].includes(s.name)) strengths.push(`${s.name}: ${info.meaning}`);
      if (LUC_SAT.includes(s.name) || s.name === 'Hóa Kỵ') cautions.push(`${s.name}: ${info.meaning}`);
    }
  return { strengths: [...new Set(strengths)].slice(0, 6), cautions: [...new Set(cautions)].slice(0, 6) };
}

function bestRanges(chart: Chart, name: string, n = 2) {
  return [...decadesFor(chart, name)]
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .sort((a, b) => a.decade.daiHan.from - b.decade.daiHan.from)
    .map((d) => `${d.decade.daiHan.from}–${d.decade.daiHan.to} tuổi`)
    .join(' và ');
}

const sc = (score: number) => ({ score, verdict: verdictOf(score) });

function tronDoi(input: BirthInput) {
  const { chart, reading } = computeTuVi(input);
  const menh = readByName(chart, 'Mệnh');
  const ql = readByName(chart, 'Quan Lộc');
  const tai = readByName(chart, 'Tài Bạch');
  const pt = readByName(chart, 'Phu Thê');
  const ta = readByName(chart, 'Tật Ách');
  const phuc = readByName(chart, 'Phúc Đức');
  const { strengths, cautions } = strengthsAndCautions(chart);
  const love = loveYears(chart, 18, 40);
  const totalScore = Math.round((menh.score * 3 + ql.score + tai.score + pt.score + phuc.score + ta.score) / 8);
  const familyScore = Math.round((readByName(chart, 'Tử Tức').score + readByName(chart, 'Phụ Mẫu').score + readByName(chart, 'Điền Trạch').score) / 3);
  const weakest = [menh, ql, tai, pt, ta, phuc].sort((a, b) => a.score - b.score)[0].palace.name;

  return {
    notes: chart.notes,
    name: chart.name,
    total: sc(totalScore),
    canChiYear: chart.canChi.year,
    amDuong: chart.amDuong,
    banMenh: chart.banMenh.name,
    cuc: chart.cuc.ten,
    overview: reading.overview,
    patterns: reading.patterns,
    menh: {
      ...sc(menh.score),
      borrowed: menh.borrowed,
      stars: mainOf(chart, menh.palace).map((s) => {
        const info = MAIN_STARS[s.name];
        return { name: s.name, label: brightnessLabel(s.brightness), text: `${info?.nature ?? ''} ${(s.brightness === 'H' ? info?.dark : info?.bright) ?? ''}` };
      }),
      thanCu: chart.thanCu,
      thanAsk: palaceAsk(chart.thanCu),
      strengths,
      cautions,
    },
    career: { ...sc(ql.score), stars: starTexts(mainOf(chart, ql.palace), 'Quan Lộc'), hoa: ql.hoa, best: bestRanges(chart, 'Quan Lộc') },
    wealth: {
      ...sc(tai.score),
      stars: starTexts(mainOf(chart, tai.palace), 'Tài Bạch'),
      hoa: tai.hoa,
      locTon: chart.palaces[chart.starIndex['Lộc Tồn']].name,
      hoaLoc: chart.palaces[chart.tuHoa['Hóa Lộc'].index].name,
      best: bestRanges(chart, 'Tài Bạch'),
    },
    love: {
      ...sc(pt.score),
      stars: starTexts(mainOf(chart, pt.palace), 'Phu Thê'),
      hoa: pt.hoa,
      tuanTriet: pt.tuanTriet,
      years: love.length ? love.slice(0, 8).map((y) => `${y.year} (${y.age} tuổi)`).join(', ') : null,
    },
    family: {
      ...sc(familyScore),
      rows: (['Phụ Mẫu', 'Huynh Đệ', 'Tử Tức', 'Điền Trạch'] as const).map((n) => {
        const r = readByName(chart, n);
        return { name: n, starLine: starLine(r.palace), verdict: r.verdict, text: mainOf(chart, r.palace).slice(0, 1).map((s) => natureOf(s.name)).join(' ') };
      }),
    },
    health: { ...sc(ta.score), stars: starTexts(mainOf(chart, ta.palace), 'Tật Ách') },
    phuc: {
      ...sc(phuc.score),
      stars: mainOf(chart, phuc.palace).map((s) => ({ name: s.name, text: natureOf(s.name) })),
      meaning: PALACE_INFO['Phúc Đức']?.meaning ?? '',
    },
    decades: [...chart.palaces]
      .sort((a, b) => a.daiHan.from - b.daiHan.from)
      .filter((p) => p.daiHan.from <= 95)
      .map((p) => {
        const dh = decadeHoa(chart, p);
        const lp = dh['Hóa Lộc'].palace.name;
        const kp = dh['Hóa Kỵ'].palace.name;
        return {
          index: p.index,
          from: p.daiHan.from,
          to: p.daiHan.to,
          name: p.name,
          starLine: starLine(p),
          isCurrent: p.isCurrentDaiHan,
          ...sc(palaceScore(chart, p.index)),
          ask: palaceAsk(p.name),
          stars: mainOf(chart, p).map((s) => ({ name: s.name, text: natureOf(s.name) })),
          loc: { palace: lp, star: dh['Hóa Lộc'].star, text: SIHUA_IN_PALACE['Hóa Lộc'][lp] ?? '' },
          ky: { palace: kp, star: dh['Hóa Kỵ'].star, text: SIHUA_IN_PALACE['Hóa Kỵ'][kp] ?? '' },
        };
      }),
    advice: [
      `Phát huy thế mạnh của Mệnh (${menh.mainStars.join(', ') || 'vô chính diệu'}): ${mainOf(chart, menh.palace).flatMap((s) => MAIN_STARS[s.name]?.keywords.slice(0, 2) ?? []).join(', ').toLowerCase()}.`,
      `Đầu tư công sức vào lĩnh vực của cung Thân (${chart.thanCu}) — đó là nơi tạo dấu ấn cuộc đời.`,
      `Tận dụng các giai đoạn thuận: sự nghiệp ${bestRanges(chart, 'Quan Lộc', 1)}, tài chính ${bestRanges(chart, 'Tài Bạch', 1)}.`,
      `Cung yếu nhất là ${weakest}: nên chủ động chuẩn bị, học hỏi và tìm người hỗ trợ ở mảng này.`,
    ],
    disclaimer: DISCLAIMER,
    chartLines: chartContextLines(chart),
  };
}

function tronDoiContext(r: ReturnType<typeof tronDoi>): string {
  const st = (xs: { name: string; text: string }[]) => xs.map((s) => `${s.name}: ${s.text}`).join(' ');
  return [
    ...r.chartLines,
    `Điểm tổng: ${r.total.score}/100 (${r.total.verdict}).`,
    'Tổng quan: ' + r.overview.join(' '),
    'Cách cục: ' + (r.patterns.map((p) => `${p.name} (${p.detail})`).join('; ') || 'không có'),
    `Tính cách (Mệnh ${r.menh.score}): ${st(r.menh.stars)}`,
    r.menh.strengths.length ? 'Điểm mạnh: ' + r.menh.strengths.join('; ') : '',
    r.menh.cautions.length ? 'Cần rèn luyện: ' + r.menh.cautions.join('; ') : '',
    `Sự nghiệp (${r.career.score}): ${st(r.career.stars)} Giai đoạn thăng hoa: ${r.career.best}.`,
    `Tài lộc (${r.wealth.score}): ${st(r.wealth.stars)} Giai đoạn dồi dào: ${r.wealth.best}.`,
    `Tình duyên (${r.love.score}): ${st(r.love.stars)}${r.love.years ? ' Năm có tin vui: ' + r.love.years + '.' : ''}`,
    `Gia đạo (${r.family.score}): ` + r.family.rows.map((x) => `${x.name} ${x.verdict}`).join('; '),
    `Sức khỏe (${r.health.score}): ${st(r.health.stars)}`,
    `Phúc đức (${r.phuc.score}).`,
    'Đại hạn: ' + r.decades.map((d) => `${d.from}–${d.to} ${d.name} ${d.score}${d.isCurrent ? ' (hiện tại)' : ''}`).join('; '),
  ]
    .filter(Boolean)
    .join('\n');
}

/* ---------------- Giai đoạn cuộc đời ---------------- */

const PHASES = [
  { key: 'tien', title: 'Tiền vận', range: [0, 29], desc: 'tuổi trẻ, học hành, lập thân' },
  { key: 'trung', title: 'Trung vận', range: [30, 54], desc: 'lập nghiệp, gia đình, tích lũy' },
  { key: 'hau', title: 'Hậu vận', range: [55, 90], desc: 'thành quả, an hưởng, truyền lại' },
] as const;

const toneOf = (s: number) => (s >= VERDICT_GOOD ? 'good' : s >= VERDICT_MID ? 'mid' : 'bad') as 'good' | 'mid' | 'bad';

function giaiDoan(input: BirthInput) {
  const { chart } = computeTuVi(input);
  const age = chart.view.age;
  const rows = [...chart.palaces]
    .sort((a, b) => a.daiHan.from - b.daiHan.from)
    .filter((p) => p.daiHan.from <= 90)
    .map((p) => ({ p, score: palaceScore(chart, p.index) }));

  const phases = PHASES.flatMap((ph) => {
    const pr = rows.filter((r) => r.p.daiHan.from <= ph.range[1] && r.p.daiHan.to >= ph.range[0]);
    if (!pr.length) return [];
    const avg = Math.round(pr.reduce((a, r) => a + r.score, 0) / pr.length);
    const best = [...pr].sort((a, b) => b.score - a.score)[0];
    const worst = [...pr].sort((a, b) => a.score - b.score)[0];
    const stars = pr.flatMap((r) => mainOf(chart, r.p).map((s) => s.name));
    const kw = [...new Set(stars.flatMap((s) => MAIN_STARS[s]?.keywords.slice(0, 1) ?? []))].slice(0, 4);
    const toneText =
      avg >= VERDICT_GOOD
        ? 'Đây là quãng đời thuận lợi, nên mạnh dạn nắm cơ hội.'
        : avg >= VERDICT_MID
          ? 'Thuận nghịch đan xen; kết quả phụ thuộc nhiều vào sự chuẩn bị và lựa chọn.'
          : 'Quãng đời nhiều thử thách; tập trung xây nền tảng, giữ sức khỏe và các mối quan hệ tin cậy.';
    const bp: Palace = best.p;
    const wp: Palace = worst.p;
    return [
      {
        key: ph.key,
        title: ph.title,
        from: ph.range[0],
        to: ph.range[1],
        desc: ph.desc,
        isNow: age >= ph.range[0] && age <= ph.range[1],
        ...sc(avg),
        summary: `Các đại hạn trong giai đoạn này đi qua cung ${pr.map((r) => r.p.name).join(', ')} — năng lượng chủ đạo: ${kw.join(', ').toLowerCase() || 'linh hoạt theo hoàn cảnh'}. ${toneText}`,
        best: { from: bp.daiHan.from, to: bp.daiHan.to, name: bp.name, starLine: starLine(bp), ask: palaceAsk(bp.name), locPalace: decadeHoa(chart, bp)['Hóa Lộc'].palace.name },
        worst: wp.index !== bp.index ? { from: wp.daiHan.from, to: wp.daiHan.to, name: wp.name, kyPalace: decadeHoa(chart, wp)['Hóa Kỵ'].palace.name } : null,
      },
    ];
  });

  return {
    cucSo: chart.cuc.so,
    cucTen: chart.cuc.ten,
    isThuan: chart.isThuan,
    age,
    viewYear: chart.view.year,
    rows: rows.map(({ p, score }) => ({
      index: p.index,
      from: p.daiHan.from,
      to: p.daiHan.to,
      name: p.name,
      shortName: p.name.split(' ')[0],
      starLine: starLine(p),
      isCurrent: p.isCurrentDaiHan,
      /** Tuổi xem nằm trong đại hạn (khung viền trên biểu đồ). */
      inAge: age >= p.daiHan.from && age <= p.daiHan.to,
      score,
      verdict: verdictOf(score),
      tone: toneOf(score),
    })),
    phases,
    disclaimer: DISCLAIMER,
    chartLines: chartContextLines(chart),
  };
}

function giaiDoanContext(r: ReturnType<typeof giaiDoan>): string {
  return [
    ...r.chartLines,
    `Tuổi hiện tại: ${r.age} (năm ${r.viewYear}).`,
    ...r.phases.map(
      (ph) =>
        `${ph.title} (${ph.from}–${ph.to} tuổi): ${ph.score}/100 (${ph.verdict}). ${ph.summary} Đỉnh cao ${ph.best.from}–${ph.best.to} (cung ${ph.best.name}).` +
        (ph.worst ? ` Cần vững vàng ${ph.worst.from}–${ph.worst.to} (cung ${ph.worst.name}).` : ''),
    ),
    'Đại hạn: ' + r.rows.map((d) => `${d.from}–${d.to} ${d.name} ${d.score}`).join('; '),
  ].join('\n');
}

/* ---------------- Đoán giờ sinh ---------------- */

/** Nhãn tính cách của 14 chính tinh — dùng để so với câu trả lời. */
const TAGS: Record<string, string[]> = {
  'Tử Vi': ['lead', 'stable', 'principle'],
  'Thiên Cơ': ['think', 'change', 'skill'],
  'Thái Dương': ['extro', 'generous', 'lead'],
  'Vũ Khúc': ['money', 'decisive', 'reserved'],
  'Thiên Đồng': ['easy', 'gentle', 'enjoy'],
  'Liêm Trinh': ['principle', 'intense', 'decisive'],
  'Thiên Phủ': ['stable', 'money', 'careful'],
  'Thái Âm': ['reserved', 'gentle', 'art'],
  'Tham Lang': ['extro', 'enjoy', 'change'],
  'Cự Môn': ['talk', 'intense', 'think'],
  'Thiên Tướng': ['help', 'careful', 'principle'],
  'Thiên Lương': ['help', 'mature', 'principle'],
  'Thất Sát': ['bold', 'decisive', 'independent'],
  'Phá Quân': ['bold', 'change', 'independent'],
};

const QUESTIONS: { q: string; opts: [string, string[]][] }[] = [
  { q: 'Bạn thấy mình là người…', opts: [['Sôi nổi, hướng ngoại', ['extro', 'enjoy']], ['Trầm tĩnh, hướng nội', ['reserved', 'careful']], ['Ôn hòa, dễ gần', ['easy', 'gentle']]] },
  { q: 'Khi làm việc nhóm, bạn thường…', opts: [['Đứng ra dẫn dắt, quyết định', ['lead', 'decisive']], ['Phân tích, lên kế hoạch', ['think', 'skill']], ['Hỗ trợ, kết nối mọi người', ['help', 'gentle']]] },
  { q: 'Với thay đổi (việc làm, chỗ ở)…', opts: [['Thích mới lạ, hay thay đổi', ['change', 'bold']], ['Ưa ổn định, ngại xáo trộn', ['stable', 'careful']]] },
  { q: 'Chuyện tiền bạc…', opts: [['Giỏi tính toán, biết giữ tiền', ['money', 'careful']], ['Rộng rãi, chi tiêu thoáng', ['generous', 'enjoy']]] },
  { q: 'Cách bạn nói chuyện…', opts: [['Thẳng thắn, thích tranh luận', ['talk', 'intense']], ['Mềm mỏng, khéo léo', ['gentle', 'help']]] },
  { q: 'Lúc rảnh rỗi bạn thích…', opts: [['Gặp gỡ bạn bè, nhiều thú vui', ['extro', 'enjoy']], ['Yên tĩnh, đọc sách, nghệ thuật', ['reserved', 'art', 'think']]] },
  { q: 'Khi gặp khó khăn…', opts: [['Tự xoay xở, ít nhờ ai', ['independent', 'bold']], ['Tìm người tin cậy để bàn bạc', ['help', 'mature']]] },
  { q: 'Nguyên tắc sống…', opts: [['Coi trọng kỷ luật, lẽ phải', ['principle', 'mature']], ['Linh hoạt, tùy cơ ứng biến', ['change', 'skill']]] },
];

const WINDOWS: [string, number[] | null][] = [
  ['Không rõ', null],
  ['Đêm (23h–5h)', [0, 1, 2]],
  ['Sáng (5h–11h)', [3, 4, 5]],
  ['Trưa chiều (11h–17h)', [6, 7, 8]],
  ['Tối (17h–23h)', [9, 10, 11]],
];

const MIN_ANSWERS = 4;

function mainStarsAt(chart: Chart, idx: number) {
  const p = chart.palaces[idx];
  return p.chinhTinh.length ? { stars: p.chinhTinh.map((s) => s.name), borrowed: false } : { stars: chart.palaces[mod12(idx + 6)].chinhTinh.map((s) => s.name), borrowed: true };
}

/** Đọc câu trả lời: ans=0,,1,… (trống = chưa trả lời). */
function parseAnswers(q: URLSearchParams): (number | null)[] {
  const raw = (q.get('ans') ?? '').split(',');
  return QUESTIONS.map((qq, i) => {
    const v = raw[i]?.trim();
    if (!v) return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n >= qq.opts.length) throw new ToolInputError('Câu trả lời không hợp lệ.');
    return n;
  });
}

function doanGioSinh(req: ToolReq) {
  const input = needInput(req);
  const answers = parseAnswers(req.q);
  const winRaw = req.q.get('win');
  const win = winRaw === null || winRaw === '' ? 0 : Number(winRaw);
  if (!Number.isInteger(win) || win < 0 || win >= WINDOWS.length) throw new ToolInputError('Khoảng giờ không hợp lệ.');
  const answered = answers.filter((a) => a !== null).length;
  const chosen = answers.flatMap((a, i) => (a === null ? [] : [QUESTIONS[i].opts[a][1]]));
  const allowedSet = WINDOWS[win][1];

  const hours = CHI.map((_, h) => {
    const c = safeBuild({ ...input, hour: undefined, minute: undefined, hourChi: h });
    const m = mainStarsAt(c, c.menhIndex);
    const t = c.thanIndex !== c.menhIndex ? mainStarsAt(c, c.thanIndex) : { stars: [] as string[], borrowed: false };
    let score = 0;
    let max = 0;
    for (const tags of chosen) {
      let best = 0;
      for (const s of m.stars) best = Math.max(best, tags.filter((x) => TAGS[s]?.includes(x)).length * (m.borrowed ? 0.7 : 1));
      let bt = 0;
      for (const s of t.stars) bt = Math.max(bt, tags.filter((x) => TAGS[s]?.includes(x)).length * 0.4);
      score += Math.min(best + bt, tags.length);
      max += tags.length;
    }
    return {
      h,
      chi: CHI[h],
      range: GIO_RANGES[h],
      menhChi: CHI[c.menhIndex],
      thanCu: c.thanCu,
      stars: m.stars,
      borrowed: m.borrowed,
      keywords: m.stars.map((s) => MAIN_STARS[s]?.keywords.slice(0, 3).join(', ') ?? '').join(' · '),
      pct: max ? Math.round((score / max) * 100) : 0,
      allowed: !allowedSet || allowedSet.includes(h),
    };
  });

  const ranked = [...hours].sort((a, b) => Number(b.allowed) - Number(a.allowed) || b.pct - a.pct || a.h - b.h);
  return {
    questions: QUESTIONS.map((x) => ({ q: x.q, opts: x.opts.map((o) => o[0]) })),
    windows: WINDOWS.map((w) => w[0]),
    answers,
    win,
    answered,
    minAnswers: MIN_ANSWERS,
    /** Theo thứ tự giờ Tý → Hợi. */
    hours,
    /** 3 giờ khớp nhất (chỉ khi đã trả lời đủ). */
    top: answered >= MIN_ANSWERS ? ranked.filter((r) => r.allowed).slice(0, 3) : [],
    disclaimer: DISCLAIMER,
  };
}

function doanGioSinhContext(r: ReturnType<typeof doanGioSinh>): string {
  const lines = [
    'Đoán giờ sinh theo tính cách (so chính tinh cung Mệnh của 12 canh giờ).',
    `Khoảng giờ nhớ được: ${r.windows[r.win]}. Đã trả lời ${r.answered}/${r.questions.length} câu.`,
    ...r.questions.flatMap((q, i) => (r.answers[i] === null ? [] : [`- ${q.q} ${q.opts[r.answers[i]!]}`])),
    '12 canh giờ: ' + r.hours.map((h) => `${h.chi}: Mệnh ${h.menhChi} ${h.stars.join(', ') || 'vô chính diệu'}${r.answered >= r.minAnswers ? ` (khớp ${h.pct}%)` : ''}`).join('; '),
  ];
  if (r.top.length) lines.push('Giờ khả dĩ nhất: ' + r.top.map((t) => `${t.chi} (${t.range}) ${t.pct}%`).join(', '));
  return lines.join('\n');
}

/* ---------------- Đăng ký ---------------- */

const chuDeHandler = (topic: ChuDeTopic): ToolHandler<ChuDeResult> =>
  handler({
    run: (req) => chuDe(topic, needInput(req)),
    context: (r) => chuDeContext(r),
  });

export const handlers = {
  'la-so-tu-vi': handler({ run: (req) => laSo(needInput(req)), context: laSoContext }),
  'tu-vi-tron-doi': handler({ run: (req) => tronDoi(needInput(req)), context: tronDoiContext }),
  'giai-doan-cuoc-doi': handler({ run: (req) => giaiDoan(needInput(req)), context: giaiDoanContext }),
  'doan-gio-sinh': handler({ run: doanGioSinh, context: doanGioSinhContext }),
  ...(Object.fromEntries(CHU_DE_TOPICS.map((t) => [t, chuDeHandler(t)])) as Record<ChuDeTopic, ToolHandler<ChuDeResult>>),
};

