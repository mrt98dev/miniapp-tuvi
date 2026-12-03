// API Cân xương tính số.
import { handler, needInput } from '../types';
import { canXuong, formatLuong, SCALE_MAX, SCALE_MIN } from './engine';
import { CAN_XUONG_TEXT, tierOf } from './data';

export const handlers = {
  'can-xuong': handler({
    run(req) {
      const r = canXuong(needInput(req));
      return {
        total: r.total,
        totalText: formatLuong(r.total),
        tier: tierOf(r.total),
        /** Vị trí trên thang, 0–100. */
        pct: ((r.total - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100,
        scaleMin: formatLuong(SCALE_MIN),
        scaleMax: formatLuong(SCALE_MAX),
        parts: r.parts.map((p) => ({ label: p.label, detail: p.detail, weight: formatLuong(p.chi) })),
        notes: r.notes,
        reading: CAN_XUONG_TEXT[r.total] ?? null,
      };
    },
    context: (r) =>
      [
        `Cân xương: ${r.totalText} (${r.tier.label}).`,
        ...r.parts.map((p) => `- ${p.label}: ${p.detail} → ${p.weight}`),
        r.reading ? `Lời thơ/giải: ${r.reading.title}. ${r.reading.text}` : '',
      ].filter(Boolean).join('\n'),
  }),
};
