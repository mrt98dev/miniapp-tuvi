// API nhóm Xem tuổi: xây nhà, sinh con, làm ăn, xông đất. Mọi năm là năm âm lịch, tuổi là tuổi mụ.
import type { BirthInput } from '../../engine/chart';
import { currentLunarYear } from '../../engine/chart';
import { canChiOfYear, chiOfYear, resolveBirth } from '../../engine/birth';
import { CON_GIAP } from '../../engine/constants';
import { decodeInput } from '../../lib/params';
import { profileToBirthInput } from '../../lib/profile';
import { tamTai, thaiTue } from '../vanhan/engine';
import { handler, needInput, ToolInputError, type ToolReq } from '../types';
import {
  borrowYears, buildMonths, buildYear, buildYears, childYears, napAmOfYear, partnerFit, tone, xongDatRanking, xongDatScore,
  type Level,
} from './engine';

const BUILD_LV: Record<Level, string> = { tot: 'Làm nhà được', trung: 'Tạm được', xau: 'Không nên' };
const CHILD_LV: Record<Level, string> = { tot: 'Hợp', trung: 'Bình thường', xau: 'Kém hợp' };
const PARTNER_LV: Record<Level, string> = { tot: 'Hợp làm ăn', trung: 'Trung bình', xau: 'Kém hợp' };
const XONG_LV: Record<Level, string> = { tot: 'Hợp', trung: 'Tạm được', xau: 'Không nên' };

/** Năm âm lịch của ngày sinh; ngày sai → lỗi nhập liệu. */
function lunarYear(i: BirthInput, who = 'Ngày sinh'): number {
  try {
    return resolveBirth(i).lunar.year;
  } catch (e) {
    throw new ToolInputError(`${who}: ${(e as Error).message}`);
  }
}

/** Năm âm lịch của hồ sơ; hồ sơ hỏng thì bỏ qua. */
function profileYear(i: BirthInput): number | null {
  try {
    return resolveBirth(i).lunar.year;
  } catch {
    return null;
  }
}

const pairSummary = (i: BirthInput) => `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${i.day}/${i.month}/${i.year}${i.calendar === 'lunar' ? ' (ÂL)' : ''}`;

/** Hai người mã hóa lồng trong q: a=<encodeInput>, b=<encodeInput>. */
function needPair(req: ToolReq, labels: [string, string]): { a: BirthInput; b: BirthInput; ay: number; by: number } {
  const a = req.q.get('a') ? decodeInput(req.q.get('a')!) : null;
  const b = req.q.get('b') ? decodeInput(req.q.get('b')!) : null;
  if (!a || !b) throw new ToolInputError('Thiếu ngày sinh của hai người.');
  return { a, b, ay: lunarYear(a, labels[0]), by: lunarYear(b, labels[1]) };
}

function yearNote(birthYear: number, view: number) {
  const tt = tamTai(chiOfYear(birthYear), view);
  const th = thaiTue(chiOfYear(birthYear), chiOfYear(view));
  const parts: string[] = [];
  if (tt.pos !== null) parts.push(`Tam Tai (${tt.posLabel})`);
  if (th.kinds.length) parts.push(th.kinds.join(', ') + ' Thái Tuế');
  return parts.length ? parts.join('; ') : 'không vướng Tam Tai, Thái Tuế';
}

export const handlers = {
  /** q: ngày sinh gia chủ (d, g, c…), xem = năm âm lịch muốn làm nhà (mặc định năm nay). */
  'xem-tuoi-xay-nha': handler({
    run(req) {
      const input = needInput(req);
      const birthYear = lunarYear(input);
      const year = input.viewYear ?? currentLunarYear();
      if (!Number.isInteger(year) || year < 1900 || year > 2200) throw new ToolInputError('Năm xem không hợp lệ.');
      const r = buildYear(birthYear, year);
      const family = req.profiles
        .map((p) => ({ p, y: profileYear(profileToBirthInput(p)) }))
        .filter((x): x is { p: typeof x.p; y: number } => x.y !== null)
        .filter(({ p, y }) => y !== birthYear || p.gender !== input.gender)
        .filter(({ y }) => year - y + 1 >= 20 && buildYear(y, year).level === 'tot')
        .map(({ p, y }) => ({ id: p.id, name: p.name, canChi: canChiOfYear(y) }));
      return {
        year,
        birthCanChi: canChiOfYear(birthYear),
        detail: {
          canChi: r.canChi,
          age: r.age,
          level: r.level,
          levelLabel: BUILD_LV[r.level],
          tone: tone(r.level),
          kimLau: { bad: r.kimLau.pham, text: r.kimLau.text },
          hoangOc: { bad: !r.hoangOc?.good, text: r.hoangOc ? r.hoangOc.text : 'Dưới 10 tuổi, chưa xét.' },
          tamTai: {
            bad: r.tamTai.pos !== null,
            text: r.tamTai.pos !== null ? `Phạm Tam Tai (${r.tamTai.posLabel}).` : `Không phạm. Tam Tai kế tiếp bắt đầu năm ${r.tamTai.nextStart}.`,
          },
          thaiTue: { tone: r.thaiTue.level === 'tot' ? 'good' : r.thaiTue.level === 'xau' ? 'bad' : '', text: r.thaiTue.text },
          problems: r.problems,
        },
        borrow: r.level === 'tot' ? [] : borrowYears(birthYear, year).map((y) => ({ year: y, canChi: canChiOfYear(y) })),
        family,
        months: buildMonths(birthYear).map((m) => ({ ...m, tone: tone(m.level) })),
        years: buildYears(birthYear, year, 11).map((y) => ({
          year: y.year,
          canChi: y.canChi,
          age: y.age,
          kimLau: y.kimLau.pham ? y.kimLau.kind : null,
          hoangOc: y.hoangOc?.name ?? null,
          hoangOcGood: !!y.hoangOc?.good,
          tamTai: y.tamTai.pos !== null ? y.tamTai.posLabel : null,
          levelLabel: BUILD_LV[y.level],
          tone: tone(y.level),
        })),
      };
    },
    context: (r) =>
      [
        `Gia chủ tuổi ${r.birthCanChi}. Xây nhà năm ${r.year} (${r.detail.canChi}), tuổi mụ ${r.detail.age}: ${r.detail.levelLabel}.`,
        `Kim Lâu: ${r.detail.kimLau.text}`,
        `Hoang Ốc: ${r.detail.hoangOc.text}`,
        `Tam Tai: ${r.detail.tamTai.text}`,
        `Thái Tuế: ${r.detail.thaiTue.text}`,
        r.detail.problems.length ? `Vướng: ${r.detail.problems.join(', ')}.` : '',
        r.borrow.length ? `Tuổi có thể mượn: ${r.borrow.map((b) => `${b.year} ${b.canChi}`).join(', ')}.` : '',
        r.family.length ? `Người thân hợp tuổi năm ${r.year}: ${r.family.map((f) => `${f.name} (${f.canChi})`).join(', ')}.` : '',
        `Tháng động thổ: ${r.months.map((m) => `tháng ${m.month} (${m.chi}) ${m.level === 'tot' ? 'tốt' : m.level === 'xau' ? 'xấu' : 'bình'} — ${m.reason}`).join('; ')}.`,
        '11 năm tới:',
        ...r.years.map((y) => `- ${y.year} ${y.canChi}, tuổi ${y.age}: ${y.levelLabel}${y.kimLau ? `; ${y.kimLau}` : ''}${y.hoangOc ? `; ${y.hoangOc}` : ''}${y.tamTai ? `; Tam Tai ${y.tamTai}` : ''}`),
      ].filter(Boolean).join('\n'),
  }),

  /** q: a = ngày sinh bố (encodeInput), b = ngày sinh mẹ. Xét 16 năm từ năm âm lịch hiện tại. */
  'xem-tuoi-sinh-con': handler({
    run(req) {
      const { a, b, ay: fy, by: my } = needPair(req, ['Bố', 'Mẹ']);
      const from = currentLunarYear();
      const list = childYears(fy, my, from, 16).map((c) => ({
        year: c.year,
        canChi: c.canChi,
        conGiap: CON_GIAP[chiOfYear(c.year)],
        napAm: c.napAm,
        score: c.score,
        levelLabel: CHILD_LV[c.level],
        best: !!c.best,
        father: { label: CHILD_LV[c.father.chi.tone], tone: tone(c.father.chi.tone), chiLabels: c.father.chi.labels, text: c.father.text },
        mother: { label: CHILD_LV[c.mother.chi.tone], tone: tone(c.mother.chi.tone), chiLabels: c.mother.chi.labels, text: c.mother.text },
      }));
      return {
        people: [pairSummary(a), pairSummary(b)],
        from,
        to: from + 15,
        father: { year: fy, canChi: canChiOfYear(fy), napAm: napAmOfYear(fy).name },
        mother: { year: my, canChi: canChiOfYear(my), napAm: napAmOfYear(my).name },
        best: list.filter((c) => c.best).map((c) => c.year),
        list,
      };
    },
    context: (r) =>
      [
        `Bố tuổi ${r.father.canChi} (${r.father.year}), mệnh ${r.father.napAm}. Mẹ tuổi ${r.mother.canChi} (${r.mother.year}), mệnh ${r.mother.napAm}.`,
        `Năm sinh con đẹp nhất: ${r.list.filter((c) => c.best).map((c) => `${c.year} ${c.canChi}`).join(', ') || 'không có năm nào đạt mức hợp'}.`,
        ...r.list.map((c) => `${c.year} ${c.canChi} (${c.napAm.name}): ${c.score}/100 — bố: ${c.father.text.join(' ')} mẹ: ${c.mother.text.join(' ')}`),
      ].join('\n'),
  }),

  /** q: a = ngày sinh của bạn (encodeInput), b = ngày sinh đối tác. */
  'xem-tuoi-lam-an': handler({
    run(req) {
      const { a, b, ay, by } = needPair(req, ['Bạn', 'Đối tác']);
      const an = a.name || 'Bạn';
      const bn = b.name || 'Đối tác';
      const r = partnerFit(ay, a.gender, by, b.gender, an, bn);
      const view = currentLunarYear();
      const side = (n: string, s: typeof r.a) => ({
        name: n, year: s.year, canChi: s.canChi, napAm: s.napAm.name,
        cungPhi: { name: s.cungPhi.name, hanh: s.cungPhi.hanh, group: s.cungPhi.group },
      });
      return {
        people: [pairSummary(a), pairSummary(b)],
        score: r.score,
        levelLabel: PARTNER_LV[r.level],
        verdict: r.verdict,
        chips: [
          { text: r.chi.labels.join(', '), tone: tone(r.chi.tone) },
          { text: `${r.a.napAm.hanh} – ${r.b.napAm.hanh}`, tone: r.hanh === 'khac' || r.hanh === 'bi-khac' ? 'bad' : 'good' },
          { text: `Can ${r.can === 'hop' ? 'hợp' : r.can === 'xung' ? 'xung' : 'bình'}`, tone: r.can === 'hop' ? 'good' : r.can === 'xung' ? 'bad' : 'mid' },
          { text: r.duNien.name, tone: r.duNien.good ? 'good' : 'bad' },
        ],
        a: side(an, r.a),
        b: side(bn, r.b),
        lines: r.lines,
        roles: r.roles,
        view,
        notes: [`${an}: ${yearNote(ay, view)}.`, `${bn}: ${yearNote(by, view)}.`],
      };
    },
    context: (r) =>
      [
        ...[r.a, r.b].map((s) => `${s.name}: tuổi ${s.canChi} (${s.year}), mệnh ${s.napAm}, cung phi ${s.cungPhi.name} (${s.cungPhi.group}).`),
        `Điểm hợp làm ăn: ${r.score}/100 — ${r.verdict}`,
        ...r.lines,
        'Gợi ý phân vai: ' + r.roles.join(' '),
        `Năm ${r.view}: ` + r.notes.join(' '),
      ].join('\n'),
  }),

  /** q: ngày sinh gia chủ (d, g, c…), xem = năm mới âm lịch (mặc định năm sau). */
  'xem-tuoi-xong-dat': handler({
    run(req) {
      const input = needInput(req);
      const host = lunarYear(input);
      const year = input.viewYear ?? currentLunarYear() + 1;
      if (!Number.isInteger(year) || year < 1900 || year > 2200) throw new ToolInputError('Năm xem không hợp lệ.');
      const view = (c: ReturnType<typeof xongDatScore>) => ({ ...c, levelLabel: XONG_LV[c.level] });
      const family = req.profiles
        .map((p) => ({ p, y: profileYear(profileToBirthInput(p)) }))
        .filter((x): x is { p: typeof x.p; y: number } => x.y !== null && x.y !== host)
        .map(({ p, y }) => ({ id: p.id, name: p.name, relation: p.relation ?? '', r: view(xongDatScore(y, host, year)) }))
        .sort((x, z) => z.r.score - x.r.score);
      return {
        year,
        yearCanChi: canChiOfYear(year),
        hostCanChi: canChiOfYear(host),
        hostNapAm: napAmOfYear(host).name,
        top: xongDatRanking(host, year).map(view),
        family,
      };
    },
    context: (r) =>
      [
        `Xông đất Tết ${r.yearCanChi} (${r.year}). Gia chủ tuổi ${r.hostCanChi}, mệnh ${r.hostNapAm}.`,
        '10 tuổi xông đất đẹp nhất:',
        ...r.top.map((c, i) => `${i + 1}. ${c.year} ${c.canChi} (${c.napAm}, ${c.age} tuổi): ${c.score}/100 ${c.levelLabel}${c.reasons.length ? ` — ✔ ${c.reasons.join('; ')}` : ''}${c.warnings.length ? ` — ⚠ ${c.warnings.join('; ')}` : ''}`),
        r.family.length ? 'Người thân trong hồ sơ:' : '',
        ...r.family.map((f) => `- ${f.name} (${f.r.canChi}): ${f.r.score}/100 ${f.r.levelLabel}`),
      ].filter(Boolean).join('\n'),
  }),
};
