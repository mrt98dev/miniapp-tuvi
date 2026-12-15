// Sinh lib/src/gen/*.g.dart: mọi export KHÔNG phải hàm (bảng dữ liệu, hằng số) của các module backend,
// chuyển nguyên giá trị (sau JSON) thành literal Dart. Nhờ vậy không phải chép tay hàng nghìn dòng dữ liệu.
//
//   cd backend && npx tsx ../flutter_app/packages/tuvi_engine/tool/gen_data.mts
//
// Mỗi module → lib/src/gen/<thư_mục>_<tên>.g.dart, ví dụ data/interpret.ts → data_interpret.g.dart (MAIN_STARS, …).
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '../../../../backend/src');
const OUT = join(here, '../lib/src/gen');
const SKIP = /(^|\/)(__tests__|server|auth|db|store|logs|hostAuth|config|ai)\b/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return walk(p);
    return p.endsWith('.ts') && !p.endsWith('.d.ts') ? [p] : [];
  });
}

const hasFn = (v: unknown): boolean =>
  typeof v === 'function' || (v !== null && typeof v === 'object' && Object.values(v as object).some(hasFn));

function str(s: string): string {
  return "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\$/g, '\\$').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + "'";
}

function lit(v: unknown, ind = ''): string {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'string') return str(v);
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'null';
  if (typeof v === 'boolean') return String(v);
  const next = ind + '  ';
  if (Array.isArray(v)) {
    if (!v.length) return '<dynamic>[]';
    const items = v.map((x) => lit(x, next));
    const flat = '<dynamic>[' + items.join(', ') + ']';
    return flat.length < 100 && !flat.includes('\n') ? flat : '<dynamic>[\n' + items.map((x) => next + x + ',').join('\n') + '\n' + ind + ']';
  }
  const entries = Object.entries(v as object).filter(([, x]) => x !== undefined);
  if (!entries.length) return '<String, dynamic>{}';
  const items = entries.map(([k, x]) => `${str(k)}: ${lit(x, next)}`);
  const flat = '<String, dynamic>{' + items.join(', ') + '}';
  return flat.length < 100 && !flat.includes('\n') ? flat : '<String, dynamic>{\n' + items.map((x) => next + x + ',').join('\n') + '\n' + ind + '}';
}

const type = (v: unknown) =>
  Array.isArray(v) ? 'List<dynamic>' : v !== null && typeof v === 'object' ? 'Map<String, dynamic>' : typeof v === 'string' ? 'String' : typeof v === 'number' ? 'num' : typeof v === 'boolean' ? 'bool' : 'dynamic';

mkdirSync(OUT, { recursive: true });
let files = 0;
for (const file of walk(SRC)) {
  const rel = relative(SRC, file);
  if (SKIP.test(rel.replace(/\.ts$/, ''))) continue;
  const mod = await import(pathToFileURL(file).href);
  const parts: string[] = [];
  for (const [name, value] of Object.entries(mod)) {
    if (hasFn(value) || value === undefined) continue;
    const json = JSON.parse(JSON.stringify(value));
    parts.push(`const ${type(json)} ${name} = ${lit(json)};`);
  }
  if (!parts.length) continue;
  const out = rel.replace(/\.ts$/, '').replace(/[/\\]/g, '_').replace(/-/g, '_') + '.g.dart';
  writeFileSync(
    join(OUT, out),
    `// SINH TỰ ĐỘNG từ backend/src/${rel} bởi tool/gen_data.mts — không sửa tay.\n// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars\n\n${parts.join('\n\n')}\n`,
  );
  files++;
}
console.log(`Đã sinh ${files} file vào ${relative(process.cwd(), OUT)}`);
