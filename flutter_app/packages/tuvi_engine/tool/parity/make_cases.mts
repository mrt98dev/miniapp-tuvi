// Sinh bộ ca thử cơ bản cho mỗi nhóm: mỗi công cụ × vài ngày sinh mẫu (dương/âm/nhuận/không giờ/giờ Tý muộn)
// + một ca không nhập. Chỉ ghi file chưa có (cases/<nhóm>.json) — người port bổ sung ca riêng của công cụ vào đó.
//   cd backend && npx tsx ../flutter_app/packages/tuvi_engine/tool/parity/make_cases.mts [--force]
import { existsSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../../backend/src');
const force = process.argv.includes('--force');
const BIRTHS = [
  'n=Minh&c=duong&d=1990-8-15&t=7:30&g=nam',
  'c=duong&d=1993-2-3&gio=6&g=nu',
  'c=am&d=1962-4-12&g=nam',
  'c=am&d=2020-4-10&nhuan=1&t=23:40&g=nu&ty=giu',
  'c=duong&d=2001-12-31&t=0:15&g=nam&xem=2030',
  'c=duong&d=1975-6-1&gio=0&g=nu',
];
for (const g of readdirSync(join(SRC, 'tools'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const file = join(here, 'cases', `${g}.json`);
  if (existsSync(file) && !force) continue;
  const { handlers } = await import(join(SRC, 'tools', g, 'api.ts'));
  const cases: unknown[] = [];
  for (const key of Object.keys(handlers)) {
    cases.push({ key, q: '' });
    BIRTHS.forEach((q, i) => cases.push({ key, q, profile: i % 2 === 0 ? 0 : null }));
  }
  writeFileSync(file, JSON.stringify(cases, null, 1) + '\n');
  console.log(`${g}: ${Object.keys(handlers).length} công cụ, ${cases.length} ca`);
}
