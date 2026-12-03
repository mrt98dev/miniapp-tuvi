// Gọi API backend (mọi phép tính và dữ liệu tài khoản nằm ở backend).
const BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/+$/, '') ?? '';
const TOKEN_KEY = 'tuvi_token';

export const apiUrl = (path: string) => `${BASE}${path}`;

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(t: string | null) {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* bộ nhớ bị chặn */ }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

/** Ai đó (vd. lib/auth) đăng ký để biết khi phiên hết hạn. */
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (f: () => void) => {
  onUnauthorized = f;
};

export function authHeaders(): Record<string, string> {
  const t = getToken();
  return t ? { authorization: `Bearer ${t}` } : {};
}

export async function api<T>(path: string, init: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
      headers: { ...(init.body === undefined ? {} : { 'content-type': 'application/json' }), ...authHeaders() },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: init.signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.');
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    if (res.status === 401 && getToken()) onUnauthorized?.();
    throw new ApiError(res.status, data.error ?? `Lỗi máy chủ (${res.status}).`);
  }
  return data as T;
}
