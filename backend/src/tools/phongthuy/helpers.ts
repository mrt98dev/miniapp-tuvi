import { resolveBirth } from '../../engine/birth';
import { profileToBirthInput, type Profile } from '../../lib/profile';

/** Năm sinh âm lịch từ hồ sơ đang dùng (nếu có). */
export function profileLunarYear(p?: Profile | null): number | undefined {
  if (!p) return undefined;
  try {
    return resolveBirth(profileToBirthInput(p)).lunar.year;
  } catch {
    return undefined;
  }
}

export const queryNum = (q: URLSearchParams, k: string): number | undefined => {
  const v = Number(q.get(k));
  return q.get(k) && Number.isFinite(v) ? v : undefined;
};
