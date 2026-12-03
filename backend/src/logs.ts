// Nhật ký gọi AI: chỉ lưu số liệu, không lưu nội dung tin nhắn hay ảnh.
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';

export interface LogEntry {
  at: string;
  tool: string;
  scope: string;
  model: string;
  ms: number;
  status: number;
  inChars: number;
  outChars: number;
  image: boolean;
  error?: string;
  user?: string;
}

const MAX = 500;
const ring: LogEntry[] = [];

export function addLog(e: LogEntry) {
  ring.push(e);
  if (ring.length > MAX) ring.shift();
  try {
    fs.mkdirSync(DATA_DIR(), { recursive: true });
    fs.appendFileSync(path.join(DATA_DIR(), 'logs.jsonl'), JSON.stringify(e) + '\n', { mode: 0o600 });
  } catch { /* ghi log lỗi thì bỏ qua */ }
}

export function recentLogs(limit = 200): LogEntry[] {
  return ring.slice(-limit).reverse();
}

export function stats() {
  const day = new Date().toISOString().slice(0, 10);
  const today = ring.filter((e) => e.at.startsWith(day));
  const byTool: Record<string, number> = {};
  for (const e of today) byTool[e.tool] = (byTool[e.tool] ?? 0) + 1;
  return { today: today.length, errors: today.filter((e) => e.status >= 400).length, byTool };
}
