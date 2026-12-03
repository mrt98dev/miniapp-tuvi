// Giải mã hai người trong query (tiền tố a…/b…: ad=1990-5-12&ag=nam&bd=…&bg=nu) và kiểm tra ngày sinh.
import type { BirthInput } from '../../engine/chart';
import { resolveBirth } from '../../engine/birth';
import { CHI } from '../../engine/constants';
import { decodeInput, encodeInput } from '../../lib/params';
import { ToolInputError } from '../types';

/** Mã hóa hai người vào query (giống client). */
export function encodePair(a: BirthInput, b?: BirthInput | null): URLSearchParams {
  const q = new URLSearchParams();
  for (const [k, v] of new URLSearchParams(encodeInput(a))) q.set('a' + k, v);
  if (b) for (const [k, v] of new URLSearchParams(encodeInput(b))) q.set('b' + k, v);
  return q;
}

/** Lấy một người theo tiền tố ('a' hoặc 'b'). */
export function decodeOne(q: URLSearchParams, prefix: 'a' | 'b'): BirthInput | null {
  const sub = new URLSearchParams();
  for (const [k, v] of q) if (k.startsWith(prefix) && k.length > 1) sub.set(k.slice(1), v);
  return decodeInput(sub.toString());
}

/** Kiểm tra ngày sinh hợp lệ; sai thì báo lỗi nhập liệu. */
export function checkBirth(i: BirthInput, who: string): BirthInput {
  try {
    resolveBirth(i);
  } catch (e) {
    throw new ToolInputError(`${who}: ${(e as Error).message}`);
  }
  return i;
}

/** Hai người; người thứ hai có thể không bắt buộc. */
export function needPair(q: URLSearchParams, optionalB: true): { a: BirthInput; b: BirthInput | null };
export function needPair(q: URLSearchParams, optionalB?: false): { a: BirthInput; b: BirthInput };
export function needPair(q: URLSearchParams, optionalB = false): { a: BirthInput; b: BirthInput | null } {
  const a = decodeOne(q, 'a');
  const b = decodeOne(q, 'b');
  if (!a) throw new ToolInputError('Thiếu ngày sinh của người thứ nhất.');
  if (!b && !optionalB) throw new ToolInputError('Thiếu ngày sinh của người thứ hai.');
  checkBirth(a, a.name || 'Người thứ nhất');
  if (b) checkBirth(b, b.name || 'Người thứ hai');
  return { a, b };
}

export function personLine(i: BirthInput): string {
  const d = `${i.day}/${i.month}${i.leapMonth ? ' nhuận' : ''}/${i.year}${i.calendar === 'lunar' ? ' ÂL' : ''}`;
  const h = i.hour !== undefined ? `, ${String(i.hour).padStart(2, '0')}:${String(i.minute ?? 0).padStart(2, '0')}` : i.hourChi !== undefined && i.hourChi >= 0 ? `, giờ ${CHI[i.hourChi]}` : '';
  return `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${d}${h}`;
}
