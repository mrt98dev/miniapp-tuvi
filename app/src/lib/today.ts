// Thông tin "hôm nay" theo giờ Việt Nam do backend tính (năm âm lịch hiện tại…).
import { useEffect, useState } from 'react';
import { api } from './api';

export interface Today {
  lunarYear: number;
  date: string;
  text: string;
  /** Dòng chào đầu trang chủ, theo giờ Việt Nam. */
  greeting?: { date: string; hello: string; lunar: string };
}

let cached: Today | null = null;
let pending: Promise<Today> | null = null;

export function loadToday(): Promise<Today> {
  if (cached) return Promise.resolve(cached);
  pending ??= api<Today>('/api/today')
    .then((t) => (cached = t))
    .finally(() => (pending = null));
  return pending;
}

/** Năm âm lịch hiện tại; trong lúc chờ backend tạm dùng năm dương lịch. */
export function useToday(): Today {
  const [t, setT] = useState<Today | null>(cached);
  useEffect(() => {
    if (!cached) loadToday().then(setT).catch(() => undefined);
  }, []);
  const y = new Date().getFullYear();
  return t ?? { lunarYear: y, date: '', text: '' };
}
