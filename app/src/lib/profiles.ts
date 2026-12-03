import type { BirthInput } from '@be/engine/chart';
import { api, getToken } from './api';

export interface Profile {
  id: string;
  name: string;
  gender: 'nam' | 'nu';
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  year: number;
  leapMonth?: boolean;
  hour?: number;
  minute?: number;
  hourChi?: number;
  relation?: string;
  createdAt: number;
}

const KEY = 'tuvi_profiles';
const ACTIVE_KEY = 'tuvi_active_profile';

function read(): Profile[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function write(ps: Profile[], sync = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ps));
  } catch { /* bộ nhớ bị chặn */ }
  if (sync) pushLater();
}

// ---- Đồng bộ với tài khoản: khi đã đăng nhập, backend là nơi lưu chính, máy chỉ giữ bản sao. ----
let timer: ReturnType<typeof setTimeout> | undefined;
function pushLater() {
  if (!getToken()) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    api('/api/me/profiles', { method: 'PUT', body: { profiles: read(), activeId: getActiveProfileId() } }).catch(() => undefined);
  }, 300);
}

/** Tải hồ sơ từ tài khoản về máy. migrate: tài khoản chưa có hồ sơ thì đưa hồ sơ trên máy lên. */
export async function pullProfiles(migrate: boolean) {
  const r = await api<{ profiles: Profile[]; activeId: string | null }>('/api/me/profiles');
  const local = read();
  if (migrate && r.profiles.length === 0 && local.length > 0) {
    await api('/api/me/profiles', { method: 'PUT', body: { profiles: local, activeId: getActiveProfileId() } });
    return;
  }
  write(r.profiles, false);
  setActive(r.activeId, false);
}

/** Đăng xuất: xóa bản sao hồ sơ của tài khoản trên máy. */
export function clearLocalProfiles() {
  clearTimeout(timer);
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(ACTIVE_KEY);
  } catch { /* bỏ qua */ }
}

export function listProfiles(): Profile[] {
  return read();
}

export function getProfile(id: string): Profile | undefined {
  return read().find((p) => p.id === id);
}

export function saveProfile(p: Profile): void {
  const list = read();
  const idx = list.findIndex((x) => x.id === p.id);
  if (idx >= 0) list[idx] = p;
  else list.push(p);
  write(list);
}

export function deleteProfile(id: string): void {
  write(read().filter((p) => p.id !== id));
  if (getActiveProfileId() === id) setActiveProfileId(null);
}

export function getActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

function setActive(id: string | null, sync: boolean) {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch { /* bỏ qua */ }
  if (sync) pushLater();
}

export function setActiveProfileId(id: string | null): void {
  setActive(id, true);
}

export function getActiveProfile(): Profile | undefined {
  const id = getActiveProfileId();
  return id ? getProfile(id) : undefined;
}

export function profileToBirthInput(p: Profile): BirthInput {
  const input: BirthInput = {
    name: p.name,
    gender: p.gender,
    calendar: p.calendar,
    day: p.day,
    month: p.month,
    year: p.year,
  };
  if (p.leapMonth) input.leapMonth = true;
  if (p.hour !== undefined) {
    input.hour = p.hour;
    input.minute = p.minute ?? 0;
  } else if (p.hourChi !== undefined && p.hourChi >= 0) {
    input.hourChi = p.hourChi;
  }
  return input;
}

export function birthInputToProfile(input: BirthInput, relation?: string): Profile {
  return {
    id: crypto.randomUUID(),
    name: input.name ?? '',
    gender: input.gender ?? 'nam',
    calendar: input.calendar ?? 'solar',
    day: input.day,
    month: input.month,
    year: input.year,
    leapMonth: input.leapMonth,
    hour: input.hour,
    minute: input.minute,
    hourChi: input.hourChi,
    relation: relation ?? 'Bản thân',
    createdAt: Date.now(),
  };
}

export function uid(): string {
  return crypto.randomUUID();
}
