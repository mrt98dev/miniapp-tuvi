// Chuyển kết quả JSON thành văn bản dòng để làm ngữ cảnh cho AI (khi công cụ không tự viết context).
const MAX = 20_000;

function walk(v: unknown, key: string, depth: number, out: string[]) {
  if (out.join('\n').length > MAX) return;
  const pad = '  '.repeat(depth);
  const label = key ? `${key}: ` : '';
  if (v === null || v === undefined || v === '' || typeof v === 'function') return;
  if (typeof v !== 'object') {
    out.push(`${pad}${label}${String(v)}`);
    return;
  }
  if (v instanceof Date) {
    out.push(`${pad}${label}${v.toISOString().slice(0, 10)}`);
    return;
  }
  if (Array.isArray(v)) {
    if (v.every((x) => x === null || typeof x !== 'object')) {
      if (v.length) out.push(`${pad}${label}${v.join(', ')}`);
      return;
    }
    if (key) out.push(`${pad}${key}:`);
    v.forEach((x, i) => walk(x, `${i + 1}`, depth + (key ? 1 : 0), out));
    return;
  }
  if (key) out.push(`${pad}${key}:`);
  for (const [k, x] of Object.entries(v)) walk(x, k, depth + (key ? 1 : 0), out);
}

export function textify(v: unknown): string {
  const out: string[] = [];
  walk(v, '', 0, out);
  return out.join('\n').slice(0, MAX);
}
