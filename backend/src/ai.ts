import { buildSystem, todayVN } from './prompts.js';
import type { Config } from './store.js';

export const MAX_CONTEXT = 20_000;
export type Part = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };
export interface Msg {
  role: 'user' | 'assistant';
  content: string | Part[];
}

export interface AiRequest {
  /** Mã công cụ (chọn prompt). */
  tool: string;
  /** Mã handler để tính ngữ cảnh (mặc định = tool). */
  key: string;
  /** Query của trang công cụ để backend tự tính lại kết quả làm ngữ cảnh. */
  q: string;
  /** Hỏi AI: kèm hồ sơ người thân. */
  withFamily: boolean;
  /** Dữ liệu thêm cho handler (đã giới hạn kích thước). */
  extra: Record<string, unknown>;
  messages: Msg[];
  stream?: boolean;
}

/** Yêu cầu đã có ngữ cảnh do backend tính. */
export interface ResolvedAi {
  tool: string;
  group?: string;
  toolName: string;
  context: string;
  messages: Msg[];
  stream?: boolean;
}

export class BadRequest extends Error {}

const ID = /^[a-z0-9-]{1,60}$/;
export const KEY = /^[a-z0-9-]{1,60}(\.[a-z0-9-]{1,40})?$/;
const MAX_MESSAGES = 40;
const MAX_TEXT = 60_000;
const MAX_IMAGES = 2;
const MAX_IMAGE_CHARS = 8 * 1024 * 1024;

/** Kiểm tra dữ liệu từ mini-app. Client không được gửi vai 'system'. */
export function parseRequest(body: unknown): AiRequest {
  if (!body || typeof body !== 'object') throw new BadRequest('Thiếu dữ liệu.');
  const b = body as Record<string, unknown>;
  const tool = String(b.tool ?? '');
  if (!ID.test(tool)) throw new BadRequest('Mã công cụ không hợp lệ.');
  const key = b.key === undefined || b.key === null || b.key === '' ? tool : String(b.key);
  if (!KEY.test(key)) throw new BadRequest('Mã dữ liệu không hợp lệ.');
  const q = String(b.q ?? '').replace(/^\?/, '').slice(0, 4000);
  const extra = b.extra && typeof b.extra === 'object' && !Array.isArray(b.extra) ? (b.extra as Record<string, unknown>) : {};
  if (JSON.stringify(extra).length > MAX_CONTEXT) throw new BadRequest('Dữ liệu kèm theo quá lớn.');
  if (!Array.isArray(b.messages) || b.messages.length === 0) throw new BadRequest('Thiếu tin nhắn.');
  if (b.messages.length > MAX_MESSAGES) throw new BadRequest('Cuộc trò chuyện quá dài, hãy bắt đầu lại.');

  let textLen = 0;
  let images = 0;
  const messages: Msg[] = b.messages.map((m: unknown) => {
    const mm = m as Record<string, unknown>;
    if (mm?.role !== 'user' && mm?.role !== 'assistant') throw new BadRequest('Vai tin nhắn không hợp lệ.');
    if (typeof mm.content === 'string') {
      textLen += mm.content.length;
      return { role: mm.role, content: mm.content };
    }
    if (!Array.isArray(mm.content) || mm.role !== 'user') throw new BadRequest('Nội dung tin nhắn không hợp lệ.');
    const parts: Part[] = mm.content.map((p: unknown) => {
      const pp = p as Record<string, unknown>;
      if (pp?.type === 'text' && typeof pp.text === 'string') {
        textLen += pp.text.length;
        return { type: 'text', text: pp.text };
      }
      const url = (pp?.image_url as Record<string, unknown> | undefined)?.url;
      if (pp?.type === 'image_url' && typeof url === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(url)) {
        if (++images > MAX_IMAGES) throw new BadRequest('Quá nhiều ảnh.');
        if (url.length > MAX_IMAGE_CHARS) throw new BadRequest('Ảnh quá lớn.');
        return { type: 'image_url', image_url: { url } };
      }
      throw new BadRequest('Phần nội dung không hợp lệ.');
    });
    return { role: 'user', content: parts };
  });
  if (textLen > MAX_TEXT) throw new BadRequest('Tin nhắn quá dài.');
  if (messages.at(-1)!.role !== 'user') throw new BadRequest('Tin nhắn cuối phải là câu hỏi.');
  return { tool, key, q, withFamily: b.withFamily === true, extra, messages, stream: b.stream !== false };
}

export const hasImage = (msgs: Msg[]) => msgs.some((m) => typeof m.content !== 'string' && m.content.some((p) => p.type === 'image_url'));

export function endpointOf(baseUrl: string): string {
  const u = baseUrl.trim().replace(/\/+$/, '');
  return /\/chat\/completions$/.test(u) ? u : `${u}/chat/completions`;
}

export function buildProviderBody(cfg: Config, req: ResolvedAi) {
  const { system, scope } = buildSystem(cfg.prompts.global, cfg.prompts.scopes, req.tool, req.group, {
    toolName: req.toolName,
    context: req.context || '(không có dữ liệu)',
    today: todayVN(),
  });
  const s = cfg.settings;
  const model = hasImage(req.messages) && s.visionModel.trim() ? s.visionModel.trim() : s.model;
  return {
    scope,
    model,
    body: {
      model,
      messages: [{ role: 'system', content: system }, ...req.messages],
      temperature: s.temperature,
      max_tokens: s.maxTokens,
      stream: !!req.stream,
    },
  };
}

export class ProviderError extends Error {
  constructor(public status: number, public detail: string) {
    super(`AI provider ${status}`);
  }
}

/** Gọi API kiểu OpenAI; trả về Response gốc (stream hoặc JSON). */
export async function callProvider(cfg: Config, body: object, signal: AbortSignal): Promise<Response> {
  const s = cfg.settings;
  if (!s.baseUrl.trim() || !s.apiKey.trim()) throw new ProviderError(503, 'Chưa cấu hình URL hoặc API key.');
  const timeout = AbortSignal.timeout(Math.max(5, s.timeoutSec) * 1000);
  const res = await fetch(endpointOf(s.baseUrl), {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${s.apiKey.trim()}` },
    body: JSON.stringify(body),
    signal: AbortSignal.any([signal, timeout]),
  });
  if (!res.ok) throw new ProviderError(res.status, (await res.text().catch(() => '')).slice(0, 500));
  return res;
}

export const contentOf = (json: unknown): string => {
  const j = json as { choices?: { message?: { content?: string } }[] };
  return j?.choices?.[0]?.message?.content ?? '';
};
