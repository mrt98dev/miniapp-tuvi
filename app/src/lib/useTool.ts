// Lấy kết quả công cụ đã tính ở backend: POST /api/tool/<key> với query của trang.
import { useEffect, useState } from 'react';
import { api, getToken } from './api';
import { getActiveProfile, listProfiles } from './profiles';

export interface ToolState<T> {
  data: T | undefined;
  error: string;
  loading: boolean;
}

const cache = new Map<string, unknown>();
const MAX_CACHE = 60;

/** Gọi trực tiếp (vd. khi bấm nút). Chưa đăng nhập thì gửi kèm hồ sơ trên máy để công cụ dùng. */
export async function fetchTool<T>(key: string, q: string | URLSearchParams = '', extra?: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const qs = typeof q === 'string' ? q.replace(/^\?/, '') : q.toString();
  const body: Record<string, unknown> = { q: qs };
  if (extra) body.extra = extra;
  if (!getToken()) {
    body.profile = getActiveProfile() ?? null;
    body.profiles = listProfiles();
  }
  const r = await api<{ data: T }>(`/api/tool/${key}`, { body, signal });
  return r.data;
}

/**
 * Hook: tính lại mỗi khi key/q/extra đổi. `skip` để chưa gọi (vd. chưa nhập đủ).
 * Kết quả được nhớ tạm theo (key, q, extra) để quay lại trang không phải chờ.
 */
export function useTool<T>(key: string, q: string | URLSearchParams = '', opts: { extra?: Record<string, unknown>; skip?: boolean } = {}): ToolState<T> {
  const qs = typeof q === 'string' ? q.replace(/^\?/, '') : q.toString();
  const extraJson = opts.extra ? JSON.stringify(opts.extra) : '';
  const id = `${key}?${qs}#${extraJson}#${getToken() ? 'u' : JSON.stringify([getActiveProfile()?.id, listProfiles().length])}`;
  const [state, setState] = useState<ToolState<T> & { id: string }>(() =>
    cache.has(id) ? { id, data: cache.get(id) as T, error: '', loading: false } : { id, data: undefined, error: '', loading: !opts.skip },
  );

  useEffect(() => {
    if (opts.skip) return;
    if (cache.has(id)) {
      setState({ id, data: cache.get(id) as T, error: '', loading: false });
      return;
    }
    const abort = new AbortController();
    setState((s) => ({ id, data: s.id === id ? s.data : undefined, error: '', loading: true }));
    fetchTool<T>(key, qs, extraJson ? JSON.parse(extraJson) : undefined, abort.signal)
      .then((data) => {
        cache.set(id, data);
        if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!);
        setState({ id, data, error: '', loading: false });
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setState({ id, data: undefined, error: e.message, loading: false });
      });
    return () => abort.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, opts.skip]);

  // Tránh hiện dữ liệu cũ của tham số khác trong lúc chờ.
  if (state.id !== id) return { data: cache.get(id) as T | undefined, error: '', loading: !opts.skip && !cache.has(id) };
  return state;
}
