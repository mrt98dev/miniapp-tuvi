import type { BirthInput } from '../engine/chart';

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

const int = (v: unknown, min: number, max: number): number | undefined => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

/** Kiểm tra hồ sơ do client gửi; trả về null nếu sai định dạng. */
export function sanitizeProfile(v: unknown): Profile | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const day = int(o.day, 1, 31);
  const month = int(o.month, 1, 12);
  const year = int(o.year, 1800, 2200);
  if (!day || !month || !year) return null;
  if (o.gender !== 'nam' && o.gender !== 'nu') return null;
  const p: Profile = {
    id: String(o.id ?? '').slice(0, 64) || crypto.randomUUID(),
    name: String(o.name ?? '').slice(0, 60),
    gender: o.gender,
    calendar: o.calendar === 'lunar' ? 'lunar' : 'solar',
    day,
    month,
    year,
    relation: String(o.relation ?? 'Bản thân').slice(0, 40),
    createdAt: int(o.createdAt, 0, 9e15) ?? Date.now(),
  };
  if (o.leapMonth === true) p.leapMonth = true;
  const hour = int(o.hour, 0, 23);
  if (hour !== undefined) {
    p.hour = hour;
    p.minute = int(o.minute, 0, 59) ?? 0;
  } else {
    const hc = int(o.hourChi, 0, 11);
    if (hc !== undefined) p.hourChi = hc;
  }
  return p;
}

export function sanitizeProfiles(v: unknown, max = 50): Profile[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, max).map(sanitizeProfile).filter((p): p is Profile => !!p);
}
