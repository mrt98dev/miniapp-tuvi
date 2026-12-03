// Chạy handler công cụ và dựng ngữ cảnh AI từ kết quả (mọi phép tính ở backend).
import type { BirthInput } from '../engine/chart';
import { CHI, GIO_RANGES } from '../engine/constants';
import { decodeInput } from '../lib/params';
import { textify } from '../lib/textify';
import type { Profile } from '../lib/profile';
import { HANDLERS } from './index';
import { ToolInputError, type ToolReq } from './types';

export { ToolInputError };

export function makeReq(qs: string, profile: Profile | null, profiles: Profile[], extra: Record<string, unknown> = {}): ToolReq {
  const q = new URLSearchParams(qs.replace(/^\?/, ''));
  return { q, input: decodeInput(q.toString()), profile, profiles, extra };
}

export const hasHandler = (key: string) => Object.hasOwn(HANDLERS, key);

export function runTool(key: string, req: ToolReq): unknown {
  const h = HANDLERS[key];
  if (!h) throw new ToolInputError('Công cụ không tồn tại.');
  return h.run(req);
}

export function inputSummary(i: BirthInput): string {
  const d = `${i.day}/${i.month}${i.leapMonth ? ' nhuận' : ''}/${i.year}${i.calendar === 'lunar' ? ' (âm lịch)' : ''}`;
  const h =
    i.hour !== undefined
      ? `, ${String(i.hour).padStart(2, '0')}:${String(i.minute ?? 0).padStart(2, '0')}`
      : i.hourChi !== undefined && i.hourChi >= 0
        ? `, giờ ${CHI[i.hourChi]} (${GIO_RANGES[i.hourChi]})`
        : '';
  return `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${d}${h}`;
}

/** Ngữ cảnh AI cho một công cụ: tính lại kết quả từ query rồi chuyển thành văn bản. */
export function toolContext(key: string, req: ToolReq): string {
  const h = HANDLERS[key];
  if (!h) return '';
  const head = req.input ? `Thông tin nhập: ${inputSummary(req.input)}\n\n` : '';
  try {
    const r = h.run(req);
    return head + (h.context ? h.context(r, req) : textify(r));
  } catch (e) {
    if (e instanceof ToolInputError) return head;
    throw e;
  }
}
