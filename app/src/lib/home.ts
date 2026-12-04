// Công cụ gợi ý ở trang chủ và câu hỏi "vận hôm nay có đúng không".
// Đã đăng nhập: backend lưu và tự chọn theo lượt dùng trong tháng. Chưa đăng nhập: lưu tại máy.
import { useCallback, useEffect, useState } from 'react';
import { api, getToken } from './api';
import { useAuth } from './auth';
import { HOME_DEFAULT, TOOLS } from '../tools/registry';

export type Answer = 'dung' | 'mot-phan' | 'chua';
export interface TodayState { iso: string; answer: Answer | null; ask: boolean }
interface HomeState { tools: string[]; custom: boolean; today: TodayState | null }

const LOCAL_KEY = 'tuvi_home_tools';
const ready = (id: string) => TOOLS.some((t) => t.id === id && t.ready);

function readLocal(): HomeState {
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? 'null');
    if (Array.isArray(list)) return { tools: list.filter((x) => typeof x === 'string' && ready(x)), custom: true, today: null };
  } catch { /* bỏ qua */ }
  return { tools: HOME_DEFAULT.filter(ready), custom: false, today: null };
}

export function useHome() {
  const { user, ready: authReady } = useAuth();
  const [state, setState] = useState<HomeState | null>(() => (getToken() ? null : readLocal()));

  useEffect(() => {
    if (!authReady) return;
    if (!user) return setState(readLocal());
    let off = false;
    api<HomeState>('/api/me/home')
      .then((r) => !off && setState(r))
      .catch(() => !off && setState(readLocal()));
    return () => {
      off = true;
    };
  }, [user, authReady]);

  /** Lưu danh sách tự chọn; null = quay về tự động. */
  const saveTools = useCallback(
    async (tools: string[] | null) => {
      if (!user) {
        try {
          if (tools) localStorage.setItem(LOCAL_KEY, JSON.stringify(tools));
          else localStorage.removeItem(LOCAL_KEY);
        } catch { /* bỏ qua */ }
        return setState(readLocal());
      }
      const r = await api<{ tools: string[]; custom: boolean }>('/api/me/home-tools', { method: 'PUT', body: { tools } });
      setState((s) => ({ today: s?.today ?? null, ...r }));
    },
    [user],
  );

  const answerToday = useCallback(async (answer: Answer) => {
    const iso = state?.today?.iso;
    if (!iso) return;
    const r = await sendFeedback(iso, answer);
    setState((s) => (s ? { ...s, today: r.today } : s));
  }, [state?.today?.iso]);

  return { state, signedIn: !!user, saveTools, answerToday };
}

export function sendFeedback(date: string, answer: Answer | null) {
  return api<{ ok: true; today: TodayState }>('/api/me/feedback', { method: 'PUT', body: { date, answer } });
}

/** Ghi một lượt mở công cụ (chỉ khi đã đăng nhập; lỗi thì bỏ qua). */
export function recordUsage(toolId: string) {
  api('/api/me/usage', { body: { tool: toolId } }).catch(() => undefined);
}
