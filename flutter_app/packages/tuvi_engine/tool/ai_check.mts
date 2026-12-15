// Sinh kết quả mẫu cho phần dựng prompt AI (resolveAi + buildSystem của server.ts/ai.ts) để tool/ai_check.dart so.
//   cd backend && TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/ai_check.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXED_MS = Date.parse('2026-12-07T09:30:00+07:00');
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...a: unknown[]) { if (a.length === 0) super(FIXED_MS); else super(...(a as [])); }
  static now() { return FIXED_MS; }
}
globalThis.Date = FixedDate as DateConstructor;
const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../backend/src');
const { profileContext, todayContext } = await import(join(SRC, 'lib/aiContext.ts'));
const { prefsContext } = await import(join(SRC, 'onboard.ts'));
const { adminToolsMeta } = await import(join(SRC, 'catalog.ts'));
const { buildSystem, DEFAULT_GLOBAL, DEFAULT_SCOPES, todayVN } = await import(join(SRC, 'prompts.ts'));
const { hasHandler, makeReq, toolContext } = await import(join(SRC, 'tools/run.ts'));
const { sanitizeProfiles } = await import(join(SRC, 'lib/profile.ts'));

const profiles = sanitizeProfiles(JSON.parse(readFileSync(join(here, 'parity/cases/_profiles.json'), 'utf8')));
const prefs = { topics: ['tinh-duyen', 'tien-bac'], relationship: 'dang-yeu', hasChildren: true };
const META = new Map(adminToolsMeta().tools.map((t: { id: string }) => [t.id, t]));
const CASES = [
  { tool: 'hoi-ai', active: 0, withFamily: false },
  { tool: 'hoi-ai', active: 0, withFamily: true },
  { tool: 'hoi-ai', active: null, withFamily: true },
  { tool: 'hoi-ai', active: 2, withFamily: true, noPrefs: true },
  { tool: 'la-so-tu-vi', q: 'n=Minh&c=duong&d=1990-8-15&t=7:30&g=nam', active: 0 },
  { tool: 'tarot', q: 'n=3&c=1,40r,77', active: null },
  { tool: 'xin-xam', q: 's=12345', active: 0 },
  { tool: 'giai-mong', q: 'tim=r%E1%BA%AFn', active: 0 },
  { tool: 'than-so-hoc', q: 'd=1993-2-3&g=nu&c=duong&n=Lan', active: 1 },
  { tool: 'chi-tay', q: '', active: 0 },
  { tool: 'unknown-tool', q: '', active: 0 },
];
const out = CASES.map((c) => {
  const active = c.active === null ? undefined : profiles[c.active];
  const pr = c.noPrefs ? undefined : prefs;
  const meta = META.get(c.tool) as { group?: string; title: string } | undefined;
  let context = '';
  if (c.tool === 'hoi-ai') {
    context = [profileContext(active, c.withFamily ? profiles.filter((p: { id: string }) => p.id !== active?.id) : []), prefsContext(pr)].filter(Boolean).join('\n\n');
  } else if (hasHandler(c.tool)) {
    context = `${todayContext()}\n\n${toolContext(c.tool, makeReq(c.q ?? '', active ?? null, profiles, {}))}`;
  }
  const { system, scope } = buildSystem(DEFAULT_GLOBAL, DEFAULT_SCOPES, c.tool, meta?.group || undefined, {
    toolName: meta?.title ?? c.tool,
    context: context.slice(0, 20000) || '(không có dữ liệu)',
    today: todayVN(),
  });
  return { ...c, prefs: pr ?? null, system, scope };
});
writeFileSync(join(here, 'parity/ai.json'), JSON.stringify(out, null, 1));
console.log(`ai: ${out.length} ca`);
