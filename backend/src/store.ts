// Cấu hình lưu ở DATA_DIR/config.json (quyền 600 vì chứa API key).
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import { DEFAULT_GLOBAL, DEFAULT_SCOPES } from './prompts.js';

export interface Settings {
  /** Base URL kiểu OpenAI (vd. https://api.openai.com/v1) hoặc URL đầy đủ tới /chat/completions. */
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Model dùng khi có ảnh; để trống thì dùng model chính. */
  visionModel: string;
  temperature: number;
  maxTokens: number;
  timeoutSec: number;
  rateLimitPerMin: number;
  /** Danh sách origin được gọi API, cách nhau dấu phẩy; '*' là mọi nơi. */
  allowedOrigins: string;
}

export interface Config {
  settings: Settings;
  prompts: { global: string; scopes: Record<string, string> };
  updatedAt: string;
}

export const DEFAULT_SETTINGS: Settings = {
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
  visionModel: '',
  temperature: 0.7,
  maxTokens: 1500,
  timeoutSec: 90,
  rateLimitPerMin: 20,
  allowedOrigins: '*',
};

const file = () => path.join(DATA_DIR(), 'config.json');

function defaults(): Config {
  return { settings: { ...DEFAULT_SETTINGS }, prompts: { global: DEFAULT_GLOBAL, scopes: { ...DEFAULT_SCOPES } }, updatedAt: new Date().toISOString() };
}

let cache: Config | null = null;

export function loadConfig(): Config {
  if (cache) return cache;
  const base = defaults();
  try {
    const saved = JSON.parse(fs.readFileSync(file(), 'utf8')) as Partial<Config>;
    cache = {
      settings: { ...base.settings, ...saved.settings },
      prompts: {
        global: saved.prompts?.global ?? base.prompts.global,
        // Phạm vi mặc định mới được thêm vào; phạm vi đã sửa giữ nguyên.
        scopes: { ...base.prompts.scopes, ...saved.prompts?.scopes },
      },
      updatedAt: saved.updatedAt ?? base.updatedAt,
    };
  } catch {
    cache = base;
  }
  return cache;
}

export function saveConfig(next: Config): Config {
  next.updatedAt = new Date().toISOString();
  fs.mkdirSync(DATA_DIR(), { recursive: true });
  const tmp = file() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file());
  cache = next;
  return next;
}

export function resetCache() {
  cache = null;
}

export const maskKey = (k: string) => (k ? `${k.slice(0, 4)}…${k.slice(-4)}` : '');
