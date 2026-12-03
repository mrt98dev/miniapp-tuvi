// API nhóm Tình duyên: se duyên, xem tuổi kết hôn, bát tự hợp hôn, bói tên, cung hoàng đạo.
// Hai người mã hóa trong query với tiền tố a…/b… (xem ./pair.ts).
import { currentLunarYear } from '../../engine/chart';
import { resolveBirth } from '../../engine/birth';
import { CON_GIAP, mod12 } from '../../engine/constants';
import type { BaziChart } from '../bazi/engine';
import { normalizeName } from '../thansohoc/engine';
import { handler, needInput, ToolInputError } from '../types';
import {
  FLAMES, FLAMES_TEXT, SIGNS, basics, hopHon, marriageYears, nameLove, seDuyen, signOf, toneOf, zodiacMatch,
  type Criterion, type PersonBasics, type Sign, type Tone,
} from './engine';
import { checkBirth, needPair, personLine } from './pair';

const TONE_LABEL: Record<Tone, string> = { good: 'Nên cưới', mid: 'Cân nhắc', bad: 'Nên tránh' };

const crit = (cs: Criterion[]) => cs.map((c) => ({ ...c, tone: toneOf(c.score) }));
const criteriaText = (cs: Criterion[]) => cs.map((c) => `- ${c.title}: ${c.label} (${c.score}/100, trọng số ${c.weight}) — ${c.detail}`).join('\n');

const personCard = (p: PersonBasics) => ({
  label: p.label,
  canChi: p.canChi,
  conGiap: CON_GIAP[p.chi],
  napAm: p.napAm,
  quai: { name: p.quai.name, nhom: p.quai.nhom },
  lifePath: p.lifePath,
});

function pillarsView(c: BaziChart) {
  return {
    name: c.name,
    pillars: c.pillars.map((p) => ({ key: p.key, label: p.label, canName: p.canName, chiName: p.chiName, canHanh: p.canHanh, chiHanh: p.chiHanh })),
    missingHour: c.pillars.length < 4,
    hasHour: c.hasHour,
    dayMaster: { name: c.dayMaster.name, hanh: c.dayMaster.hanh },
    strength: c.strength.level,
    gods: { dung: c.gods.dung, hy: c.gods.hy, ky: c.gods.ky },
    tallyPct: c.tallyPct,
  };
}
type PillarsView = ReturnType<typeof pillarsView>;

const pillarText = (c: PillarsView) =>
  `${c.pillars.map((p) => `${p.label} ${p.canName} ${p.chiName}`).join(', ')}; nhật chủ ${c.dayMaster.name} ${c.dayMaster.hanh} (${c.strength}); dụng thần ${c.gods.dung}, hỷ ${c.gods.hy}, kỵ ${c.gods.ky}; ngũ hành ${Object.entries(c.tallyPct).map(([h, v]) => `${h} ${v}%`).join(', ')}`;

const signView = (s: Sign) => ({
  idx: s.idx, name: s.name, latin: s.latin, symbol: s.symbol, element: s.element, modality: s.modality, trait: s.trait,
  fromText: `${s.from[0]}/${s.from[1]}`, toText: `${s.to[0]}/${s.to[1]}`,
});

const parseSign = (v: string | null) => (v !== null && /^\d+$/.test(v) && +v < 12 ? +v : null);

function nameVerdict(score: number) {
  return score >= 80 ? 'Hai cái tên rất “ăn ý” — trời sinh một cặp!' : score >= 65 ? 'Khá hợp — có nhiều điểm đồng điệu.' : score >= 50 ? 'Hợp vừa phải — cần thêm thời gian tìm hiểu.' : 'Tên gọi hơi “lệch pha” — nhưng tình yêu đâu chỉ ở cái tên!';
}

function zodiacVerdict(overall: number) {
  return overall >= 75 ? 'Cặp đôi rất hòa hợp.' : overall >= 58 ? 'Hợp ở nhiều mặt, cần vun đắp thêm.' : overall >= 45 ? 'Có hút có đẩy — học cách hiểu nhau.' : 'Khác biệt lớn — thử thách nhưng không phải không thể.';
}

export const handlers = {
  /** q: a… (người 1), b… (người 2). */
  'se-duyen': handler({
    run(req) {
      const { a, b } = needPair(req.q);
      const r = seDuyen(a, b);
      const byScore = [...r.criteria].sort((x, y) => y.score - x.score);
      return {
        people: [personLine(a), personLine(b)],
        score: r.score,
        tone: toneOf(r.score),
        verdict: r.verdict,
        title: `${r.a.label} ❤ ${r.b.label}`,
        a: personCard(r.a),
        b: personCard(r.b),
        criteria: crit(r.criteria),
        best: byScore[0].title.toLowerCase(),
        worst: byScore[byScore.length - 1].title.toLowerCase(),
        cungPhiWarn: r.criteria.some((c) => c.key === 'cung-phi' && c.score < 50),
      };
    },
    context: (r) =>
      [
        ...[r.a, r.b].map((p, i) => `Người ${i + 1}: ${r.people[i]} — tuổi ${p.canChi}, mệnh ${p.napAm.name} (${p.napAm.hanh}), cung phi ${p.quai.name} (${p.quai.nhom}), số chủ đạo ${p.lifePath}.`),
        `Điểm hợp tổng: ${r.score}/100 — ${r.verdict}`,
        criteriaText(r.criteria),
      ].join('\n'),
  }),

  /** q: a… (người xem), b… (người ấy, không bắt buộc). Bảng 10 năm từ năm âm lịch hiện tại. */
  'xem-tuoi-ket-hon': handler({
    run(req) {
      const { a, b } = needPair(req.q, true);
      const from = currentLunarYear();
      const years = marriageYears(a, from, 10, b).map((y) => ({
        year: y.year,
        canChi: y.canChi,
        age: y.age,
        issues: y.issues,
        level: y.level,
        levelLabel: TONE_LABEL[y.level],
        partner: y.partner ? { age: y.partner.age, issues: y.partner.issues } : null,
      }));
      const bride = a.gender === 'nu' ? a : b?.gender === 'nu' ? b : null;
      const pa = basics(a, 'Bạn');
      return {
        people: b ? [personLine(a), personLine(b)] : [personLine(a)],
        from,
        canChi: pa.canChi,
        hasPartner: !!b,
        good: years.filter((y) => y.level === 'good').map((y) => ({ year: y.year, canChi: y.canChi })),
        kimLauOf: bride ? `của cô dâu${bride.name ? ` (${bride.name})` : ''}` : '(thường chỉ tính cho nữ)',
        scope: b ? 'cả hai' : 'bạn',
        pairScore: b ? seDuyen(a, b).score : null,
        years,
      };
    },
    context: (r) =>
      [
        `Người xem: ${r.people[0]} (tuổi ${r.canChi}).`,
        r.people[1] ? `Người ấy: ${r.people[1]}. Điểm hợp tuổi tổng: ${r.pairScore}/100.` : 'Chưa nhập người ấy.',
        `Bảng 10 năm từ ${r.from}:`,
        ...r.years.map((y) => `- ${y.year} (${y.canChi}), tuổi mụ ${y.age}: ${y.levelLabel}; ${y.issues.join(', ') || 'không phạm'}${y.partner ? `; người ấy ${y.partner.age} tuổi: ${y.partner.issues.join(', ') || 'không phạm'}` : ''}`),
      ].join('\n'),
  }),

  /** q: a… , b… (có thể kèm giờ sinh: agio / bgio, at / bt). */
  'bat-tu-hop-hon': handler({
    run(req) {
      const { a, b } = needPair(req.q);
      const r = hopHon(a, b);
      return {
        people: [personLine(a), personLine(b)],
        score: r.score,
        tone: toneOf(r.score),
        verdict: r.verdict,
        a: pillarsView(r.a),
        b: pillarsView(r.b),
        partial: !r.a.hasHour || !r.b.hasHour,
        criteria: crit(r.criteria),
      };
    },
    context: (r) =>
      [
        `Người 1: ${r.people[0]} — tứ trụ: ${pillarText(r.a)}.`,
        `Người 2: ${r.people[1]} — tứ trụ: ${pillarText(r.b)}.`,
        `Điểm hợp hôn: ${r.score}/100 — ${r.verdict}`,
        criteriaText(r.criteria),
      ].join('\n'),
  }),

  /** q: na (tên 1), nb (tên 2). */
  'boi-tinh-yeu-theo-ten': handler({
    run(req) {
      const na = (req.q.get('na') ?? '').slice(0, 80);
      const nb = (req.q.get('nb') ?? '').slice(0, 80);
      if (!normalizeName(na) || !normalizeName(nb)) throw new ToolInputError('Vui lòng nhập tên của cả hai người.');
      const r = nameLove(na, nb);
      return {
        ...r,
        tone: toneOf(r.score),
        verdict: nameVerdict(r.score),
        flamesText: FLAMES_TEXT[r.flames],
        flamesList: [...FLAMES],
      };
    },
    context: (r) =>
      [
        `Tên 1: ${r.a.name} — chỉ số biểu đạt ${r.a.expression}, linh hồn ${r.a.soul}.`,
        `Tên 2: ${r.b.name} — chỉ số biểu đạt ${r.b.expression}, linh hồn ${r.b.soul}.`,
        `Hợp linh hồn: ${r.soul.label} (${r.soul.score}) — ${r.soul.text}`,
        `Hợp biểu đạt: ${r.expr.label} (${r.expr.score}) — ${r.expr.text}`,
        `Trò gạch tên (FLAMES): còn ${r.cancel.count} chữ → ${r.flames}.`,
        `Trò LOVES: ${r.loves.percent}%.`,
        `Điểm tổng: ${r.score}/100.`,
      ].join('\n'),
  }),

  /** q: za, zb (chỉ số cung 0–11). */
  'cung-hoang-dao-hop-nhau': handler({
    run(req) {
      const ia = parseSign(req.q.get('za'));
      const ib = parseSign(req.q.get('zb'));
      if (ia === null || ib === null) throw new ToolInputError('Hãy chọn cung hoàng đạo của cả hai người.');
      const r = zodiacMatch(ia, ib);
      return {
        ...r,
        a: signView(r.a),
        b: signView(r.b),
        tone: toneOf(r.overall),
        verdict: zodiacVerdict(r.overall),
      };
    },
    context: (r) =>
      [
        `${r.a.name} (${r.a.element}, ${r.a.modality}; ${r.a.trait}) và ${r.b.name} (${r.b.element}, ${r.b.modality}; ${r.b.trait}).`,
        `Góc chiếu: ${r.aspect} — ${r.aspectText}.`,
        `Nguyên tố: ${r.elementText}`,
        `Tính chất: ${r.modalityText}`,
        `Tình yêu ${r.love}%, tình bạn ${r.friend}%, công việc ${r.work}%, tổng ${r.overall}%.`,
      ].join('\n'),
  }),

  /** Danh sách 12 cung (cho lưới chọn). */
  'cung-hoang-dao-hop-nhau.data': handler({
    run: () => ({ signs: SIGNS.map(signView) }),
  }),

  /** Cung Mặt Trời theo ngày sinh trong q (d, g, c…). */
  'cung-hoang-dao-hop-nhau.sign': handler({
    run(req) {
      const i = checkBirth(needInput(req), 'Ngày sinh');
      const b = resolveBirth(i);
      return { idx: mod12(signOf(b.solar.day, b.solar.month).idx) };
    },
  }),
};
