// Chạy các ca thử (tool/parity/cases/*.json) qua backend TypeScript với đồng hồ cố định, ghi kết quả mẫu vào
// tool/parity/fixtures/<nhóm>.json để tool/parity.dart so với bản Dart.
//
//   cd backend && TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/parity/gen_fixtures.mts [nhóm…]
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---- Đồng hồ và Math.random cố định (trùng với FIXED_MS trong tool/parity.dart) ----
export const FIXED_MS = Date.parse('2026-12-07T09:30:00+07:00');
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(FIXED_MS);
    else super(...(args as []));
  }
  static now() {
    return FIXED_MS;
  }
}
globalThis.Date = FixedDate as DateConstructor;
let seed = 42;
Math.random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// crypto.getRandomValues (tarot.draw, *.seed) lấy từ Math.random đã cố định; Dart dùng Rng.random() → trùng nhau.
globalThis.crypto.getRandomValues = (<T extends ArrayBufferView | null>(a: T): T => {
  const arr = a as unknown as Uint32Array;
  for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 4294967296);
  return a;
}) as Crypto['getRandomValues'];

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../../backend/src');
const { makeReq, runTool, toolContext, ToolInputError } = await import(join(SRC, 'tools/run.ts'));
const { sanitizeProfiles } = await import(join(SRC, 'lib/profile.ts'));

const CASES = join(here, 'cases');
const OUT = join(here, 'fixtures');
mkdirSync(OUT, { recursive: true });
const profiles = sanitizeProfiles(JSON.parse(readFileSync(join(CASES, '_profiles.json'), 'utf8')));
const only = process.argv.slice(2);

interface Case { key: string; q?: string; extra?: Record<string, unknown>; profile?: number | null; noProfiles?: boolean }

for (const f of readdirSync(CASES).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
  const group = f.replace(/\.json$/, '');
  if (only.length && !only.includes(group)) continue;
  const cases: Case[] = JSON.parse(readFileSync(join(CASES, f), 'utf8'));
  const out = cases.map((c) => {
    const profile = c.profile === undefined || c.profile === null ? null : profiles[c.profile];
    const list = c.noProfiles ? [] : profiles;
    const mk = () => { seed = 42; return makeReq(c.q ?? '', profile, list, c.extra ?? {}); };
    let data: unknown = null;
    let error: string | null = null;
    try {
      data = JSON.parse(JSON.stringify(runTool(c.key, mk())));
    } catch (e) {
      if (!(e instanceof ToolInputError)) error = 'CRASH: ' + (e as Error).message;
      else error = (e as Error).message;
    }
    let context = '';
    try {
      context = toolContext(c.key, mk());
    } catch (e) {
      context = 'CRASH: ' + (e as Error).message;
    }
    return { ...c, data, error, context };
  });
  writeFileSync(join(OUT, f), JSON.stringify(out, null, 1));
  console.log(`${group}: ${out.length} ca`);
}
