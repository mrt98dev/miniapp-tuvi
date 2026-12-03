// Bảo đảm mọi xử lý dữ liệu nằm ở backend: client chỉ được import KIỂU từ backend.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(__dirname, '..');
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : files(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });

describe('mini-app không chứa logic xử lý', () => {
  const all = files(SRC);
  it('không còn thư mục engine / data phía client', () => {
    expect(fs.existsSync(path.join(SRC, 'engine'))).toBe(false);
    expect(fs.existsSync(path.join(SRC, 'data'))).toBe(false);
  });
  it('mọi import từ backend (@be) chỉ là import type', () => {
    const bad: string[] = [];
    for (const f of all) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/^\s*(import|export)\s+(?!type\b)[^;]*?from\s+['"]@be\/[^'"]+['"]/gm)) bad.push(`${path.relative(SRC, f)}: ${m[0].trim()}`);
    }
    expect(bad).toEqual([]);
  });
});
