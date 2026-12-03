// Trạng thái đăng nhập: token lưu ở máy, thông tin tài khoản lấy từ backend.
import { useSyncExternalStore } from 'react';
import { api, getToken, setToken, setUnauthorizedHandler } from './api';
import { clearLocalProfiles, pullProfiles } from './profiles';

export interface User {
  id: string;
  identifier: string;
  name: string;
  role: 'user' | 'admin';
  locked: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

interface State {
  user: User | null;
  /** Đã kiểm tra xong phiên lúc mở app. */
  ready: boolean;
}

let state: State = { user: null, ready: !getToken() };
const subs = new Set<() => void>();
const set = (s: Partial<State>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};

export function useAuth(): State {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
  );
}

export const currentUser = () => state.user;
export const isAdmin = () => state.user?.role === 'admin';

function signedOut() {
  setToken(null);
  clearLocalProfiles();
  set({ user: null, ready: true });
}
setUnauthorizedHandler(signedOut);

async function afterLogin(token: string, user: User) {
  setToken(token);
  await pullProfiles(true).catch(() => undefined);
  set({ user, ready: true });
}

/** Gọi một lần khi mở app. */
export async function initAuth() {
  if (!getToken()) return set({ ready: true });
  try {
    const { user } = await api<{ user: User }>('/api/auth/me');
    await pullProfiles(false).catch(() => undefined);
    set({ user, ready: true });
  } catch (e) {
    // Mất mạng thì giữ token, chỉ coi như chưa đăng nhập ở phiên này.
    if ((e as { status?: number }).status === 401) signedOut();
    else set({ ready: true });
  }
}

export async function login(identifier: string, password: string) {
  const r = await api<{ token: string; user: User }>('/api/auth/login', { body: { identifier, password } });
  await afterLogin(r.token, r.user);
  return r.user;
}

export async function register(name: string, identifier: string, password: string) {
  const r = await api<{ token: string; user: User }>('/api/auth/register', { body: { name, identifier, password } });
  await afterLogin(r.token, r.user);
  return r.user;
}

export async function logout() {
  await api('/api/auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
  signedOut();
}

export async function updateAccount(patch: { name?: string; oldPassword?: string; newPassword?: string }) {
  const { user } = await api<{ user: User }>('/api/auth/me', { method: 'PATCH', body: patch });
  set({ user });
  return user;
}
