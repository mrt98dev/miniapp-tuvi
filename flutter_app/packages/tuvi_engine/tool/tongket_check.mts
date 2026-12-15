// Kết quả mẫu cho Tổng kết tháng / công cụ gợi ý / phản hồi (backend/src/tongket.ts) để tool/tongket_check.dart so.
//   cd backend && TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/tongket_check.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

let NOW = Date.parse('2026-12-07T09:30:00+07:00');
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...a: unknown[]) { if (a.length === 0) super(NOW); else super(...(a as [])); }
  static now() { return NOW; }
}
globalThis.Date = FixedDate as DateConstructor;
const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../backend/src');
const T = await import(join(SRC, 'tongket.ts'));
const { sanitizeProfiles } = await import(join(SRC, 'lib/profile.ts'));
const profiles = sanitizeProfiles(JSON.parse(readFileSync(join(here, 'parity/cases/_profiles.json'), 'utf8')));

const ANS = ['dung', 'mot-phan', 'chua'];
function fbFor(y: number, m: number, n: number, seed: number) {
  const fb: Record<string, string> = {};
  for (let i = 0; i < n; i++) fb[`${y}-${String(m).padStart(2, '0')}-${String(((i * 7 + seed) % 28) + 1).padStart(2, '0')}`] = ANS[(i * seed) % 3];
  return fb;
}
const usage = {
  '2025-10': { 'tarot': 2 },
  '2026-11': { 'la-so-tu-vi': 3, 'xem-ngay': 3, 'bat-tu': 5, 'khong-co': 9 },
  '2026-12': { 'giai-mong': 2, 'tarot': 4, 'than-so-hoc': 4, 'xin-xam': 1, 'van-khan': 7 },
};
const out: unknown[] = [];
const times = ['2026-12-07T09:30:00+07:00', '2026-12-07T18:05:00+07:00', '2027-01-01T00:10:00+07:00'];
for (const t of times) {
  NOW = Date.parse(t);
  for (const [pi, months] of [[0, [null, '2026-11', '2026-02', '2026-13', '2030-01', 'abc', '1999-05', '2000-02']], [1, [null, '2026-10']], [2, [null, '2025-12']], [3, ['2024-02']], [null, [null]]] as const) {
    for (const m of months) {
      const d = { usage: structuredClone(usage), feedback: { ...fbFor(2026, 11, 12, 3), ...fbFor(2026, 12, 5, 5), ...fbFor(2026, 10, 3, 1), ...fbFor(2026, 2, 9, 2), ...fbFor(2025, 12, 8, 4) } };
      out.push({ now: NOW, kind: 'tongKet', profile: pi, m, d, res: T.tongKet(d, pi === null ? null : profiles[pi], m) });
    }
  }
  // công cụ gợi ý + phản hồi + lượt dùng
  const ops: [string, unknown, unknown?][] = [
    ['home', null], ['usage', 'tarot'], ['usage', 'khong-co'], ['usage', 'bat-tu'], ['usage', 'bat-tu'], ['home', null],
    ['setHome', ['xem-ngay', 'xem-ngay', 'khong-co', 'tarot']], ['home', null], ['setHome', 'x'], ['setHome', []], ['home', null], ['setHome', null], ['home', null],
    ['fb', '2026-12-07', 'dung'], ['fb', '2026-11-30', 'mot-phan'], ['fb', '2026-11-29', 'chua'], ['fb', '2026-12-08', 'dung'], ['fb', '2026-12-01', 'x'],
    ['fb', '2026-12-07', null], ['fb', '2026-02-31', 'dung'], ['fb', '12-07', 'dung'], ['today', null], ['fb', '2026-12-31', 'chua'], ['fb', '2027-01-01', 'dung'], ['today', null],
  ];
  const d: Record<string, unknown> = { usage: structuredClone(usage) };
  out.push({ now: NOW, kind: 'init', d: structuredClone(d) });
  for (const [op, a, b] of ops) {
    let res: unknown;
    try {
      if (op === 'home') res = T.homeTools(d);
      else if (op === 'usage') res = T.recordUsage(d, a);
      else if (op === 'setHome') res = (T.setHomeTools(d, a), T.homeTools(d));
      else if (op === 'fb') res = (T.setFeedback(d, a, b), T.todayState(d));
      else res = T.todayState(d);
    } catch (e) {
      res = { error: (e as Error).message };
    }
    out.push({ now: NOW, kind: op, a, b: b ?? null, res: JSON.parse(JSON.stringify(res ?? null)), d: JSON.parse(JSON.stringify(d)) });
  }
}
writeFileSync(join(here, 'parity/tongket.json'), JSON.stringify(out));
console.log(`tongket: ${out.length} ca`);
