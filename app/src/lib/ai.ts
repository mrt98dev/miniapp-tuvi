// Mini-app chỉ gửi câu hỏi + query của công cụ; backend tự tính ngữ cảnh, chọn prompt, model và API key.
import { apiUrl, authHeaders, getToken } from './api';

export type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string | ContentPart[];
}

/** Backend chọn prompt theo tool → nhóm → mặc định và tự tính ngữ cảnh từ key + q. */
export interface AiMeta {
  tool: string;
  /** Mã handler để tính ngữ cảnh (mặc định = tool). */
  key?: string;
  /** Query của trang công cụ. */
  q?: string;
  /** Hỏi AI: kèm hồ sơ người thân. */
  withFamily?: boolean;
  extra?: Record<string, unknown>;
}

export class NeedLogin extends Error {}

export interface ChatOptions {
  signal?: AbortSignal;
  onToken?: (token: string) => void;
}

export const textOf = (c: ChatMessage['content']) =>
  typeof c === 'string' ? c : c.filter((p) => p.type === 'text').map((p) => (p as { text: string }).text).join('\n');

export async function chat(meta: AiMeta, messages: ChatMessage[], opts?: ChatOptions): Promise<string> {
  if (!getToken()) throw new NeedLogin('Vui lòng đăng nhập để dùng AI luận giải.');
  let res: Response;
  try {
    res = await fetch(apiUrl('/api/ai/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ ...meta, messages, stream: !!opts?.onToken }),
      signal: opts?.signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Không kết nối được máy chủ, vui lòng kiểm tra mạng.');
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (res.status === 401) throw new NeedLogin(data?.error ?? 'Vui lòng đăng nhập để dùng AI luận giải.');
    throw new Error(data?.error ?? (res.status === 404 ? 'Chưa kết nối được máy chủ AI.' : `Máy chủ lỗi ${res.status}.`));
  }

  if (opts?.onToken && res.headers.get('content-type')?.includes('text/event-stream')) {
    return streamSSE(res, opts.onToken);
  }

  const json = await res.json();
  const content = json.choices?.[0]?.message?.content ?? '';
  if (opts?.onToken && content) opts.onToken(content);
  return content;
}

async function streamSSE(res: Response, onToken: (t: string) => void): Promise<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let full = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop()!;
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content ?? '';
        if (delta) {
          full += delta;
          onToken(delta);
        }
      } catch { /* bỏ qua dòng không phải JSON */ }
    }
  }
  return full;
}
