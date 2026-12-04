// Luồng chào mừng (như trang gốc): tên gọi + ngày sinh + giới tính → giờ sinh → điều đang quan tâm → xác nhận.
// Thẻ "Hồ sơ của bạn" xem trước được tính ở đây; khi hoàn tất, hồ sơ được lưu vào tài khoản.
import { resolveBirth } from './engine/birth.js';
import type { BirthInput } from './engine/chart.js';
import { napAm } from './engine/constants.js';
import { sanitizeProfile, type Profile } from './lib/profile.js';
import { cungPhi } from './tools/phongthuy/battrach.js';
import { lifePath } from './tools/vanmenh/engine.js';

export const TOPICS = [
  { key: 'tinh-duyen', label: 'Tình duyên' },
  { key: 'cong-viec', label: 'Công việc' },
  { key: 'tien-bac', label: 'Tiền bạc' },
  { key: 'tinh-than', label: 'Tinh thần' },
  { key: 'gia-dao', label: 'Gia đạo' },
  { key: 'hoc-hanh', label: 'Học hành' },
];
export const RELATIONSHIPS = [
  { key: 'doc-than', label: 'Độc thân' },
  { key: 'dang-yeu', label: 'Đang có người thương' },
  { key: 'da-ket-hon', label: 'Đã lập gia đình' },
  { key: 'khong-noi', label: 'Không muốn nói' },
];
export const MAX_TOPICS = 3;

export class OnboardError extends Error {}

const pad = (n: number) => String(n).padStart(2, '0');

/** Thẻ xem trước: tuổi, mệnh, số chủ đạo, cung phi. null nếu ngày chưa đủ / không tồn tại. */
export function preview(input: unknown) {
  const i = input as Partial<BirthInput> | null;
  if (!i || !i.day || !i.month || !i.year || (i.gender !== 'nam' && i.gender !== 'nu')) return { ok: false as const, error: '' };
  try {
    const b = resolveBirth({ calendar: i.calendar === 'lunar' ? 'lunar' : 'solar', day: +i.day, month: +i.month, year: +i.year, leapMonth: !!i.leapMonth, gender: i.gender });
    const s = b.solar;
    return {
      ok: true as const,
      canChi: b.canChi.year,
      napAm: napAm(b.yearCan, b.yearChi).name,
      lifePath: lifePath(s.year, s.month, s.day),
      cungPhi: cungPhi(b.lunar.year, i.gender).name,
      solar: `${pad(s.day)}/${pad(s.month)}/${s.year}`,
      lunar: `${pad(b.lunar.day)}/${pad(b.lunar.month)}${b.lunar.leap ? ' nhuận' : ''}/${b.lunar.year}`,
    };
  } catch (e) {
    return {
      ok: false as const,
      error: i.calendar === 'lunar' ? 'Tháng âm này không có ngày đó, bạn xem lại nhé.' : (e as Error).message || 'Ngày sinh này không có thật, bạn xem lại nhé.',
    };
  }
}

export interface OnboardData {
  profiles: Profile[];
  activeProfileId: string | null;
  onboarded?: boolean;
  prefs?: { topics: string[]; relationship: string | null; hasChildren: boolean; consentAt?: string };
}

/** Lưu kết quả luồng chào mừng: hồ sơ "Bản thân" (đặt làm hồ sơ đang chọn) + sở thích. */
export function complete(d: OnboardData, body: Record<string, unknown>): Profile {
  if (body.consent !== true) throw new OnboardError('Bạn cần đồng ý cho lưu ngày giờ sinh để hoàn tất.');
  const raw = (body.profile ?? {}) as Record<string, unknown>;
  const name = String(raw.name ?? '').trim();
  if (name.length < 2) throw new OnboardError('Bạn cho tôi biết tên gọi nhé.');
  const p = sanitizeProfile({ ...raw, name, relation: 'Bản thân', id: undefined, createdAt: Date.now() });
  if (!p) throw new OnboardError('Bạn chọn đủ ngày, tháng, năm sinh và giới tính nhé.');
  const pv = preview(p);
  if (!pv.ok) throw new OnboardError(pv.error || 'Ngày sinh không hợp lệ.');

  const topics = Array.isArray(body.topics) ? [...new Set(body.topics.filter((t): t is string => TOPICS.some((x) => x.key === t)))].slice(0, MAX_TOPICS) : [];
  const relationship = RELATIONSHIPS.some((r) => r.key === body.relationship) ? (body.relationship as string) : null;
  d.profiles = [p, ...d.profiles].slice(0, 50);
  d.activeProfileId = p.id;
  d.onboarded = true;
  d.prefs = { topics, relationship, hasChildren: body.hasChildren === true, consentAt: new Date().toISOString() };
  return p;
}

/** Một dòng ngữ cảnh cho AI từ sở thích người dùng. */
export function prefsContext(prefs: OnboardData['prefs']): string {
  if (!prefs) return '';
  const parts: string[] = [];
  const topics = prefs.topics.map((k) => TOPICS.find((t) => t.key === k)?.label).filter(Boolean);
  if (topics.length) parts.push(`đang quan tâm: ${topics.join(', ')}`);
  const rel = RELATIONSHIPS.find((r) => r.key === prefs.relationship);
  if (rel && rel.key !== 'khong-noi') parts.push(`tình trạng: ${rel.label.toLowerCase()}`);
  if (prefs.hasChildren) parts.push('đã có con');
  return parts.length ? `Người hỏi ${parts.join('; ')}.` : '';
}
