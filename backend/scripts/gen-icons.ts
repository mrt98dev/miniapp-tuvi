// Sinh src/icons.gen.json: SVG của các icon dùng trong danh mục (bộ Fluent Emoji Flat của Microsoft, giấy phép MIT).
// Chạy lại sau khi đổi trường `icon` trong src/catalog.ts: npm run gen-icons
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { GROUPS, TOOLS } from '../src/catalog.js';

interface IconSet {
  width?: number;
  height?: number;
  icons: Record<string, { body: string; width?: number; height?: number }>;
  aliases?: Record<string, { parent: string }>;
}

const set = createRequire(import.meta.url)('@iconify-json/fluent-emoji-flat/icons.json') as IconSet;

function svg(name: string): string {
  const real = set.icons[name] ? name : set.aliases?.[name]?.parent;
  const icon = real && set.icons[real];
  if (!icon) throw new Error(`Không có icon "${name}" trong fluent-emoji-flat.`);
  const w = icon.width ?? set.width ?? 32;
  const h = icon.height ?? set.height ?? 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${icon.body}</svg>`;
}

const names = [...new Set([...GROUPS, ...TOOLS].map((x) => x.icon))].sort();
const out = Object.fromEntries(names.map((n) => [n, svg(n)]));
fs.writeFileSync(new URL('../src/icons.gen.json', import.meta.url), JSON.stringify(out) + '\n');
const kb = Math.round(Buffer.byteLength(JSON.stringify(out)) / 1024);
console.log(`Đã ghi ${names.length} icon (${kb} KB) vào src/icons.gen.json.`);
