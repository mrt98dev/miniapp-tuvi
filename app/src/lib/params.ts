import type { BirthInput } from '@be/engine/chart';

/** Mã hóa đầu vào vào query string (để chia sẻ link / lưu lịch sử). */
export function encodeInput(i: BirthInput): string {
  const q = new URLSearchParams();
  if (i.name) q.set('n', i.name);
  q.set('c', i.calendar === 'lunar' ? 'am' : 'duong');
  q.set('d', `${i.year}-${i.month}-${i.day}`);
  if (i.leapMonth) q.set('nhuan', '1');
  if (i.hour !== undefined) q.set('t', `${i.hour}:${String(i.minute ?? 0).padStart(2, '0')}`);
  else if (i.hourChi !== undefined && i.hourChi >= 0) q.set('gio', String(i.hourChi));
  q.set('g', i.gender);
  if (i.viewYear) q.set('xem', String(i.viewYear));
  if (i.lateZiRule === 'same_day') q.set('ty', 'giu');
  if (i.leapMonthRule && i.leapMonthRule !== 'split_15') q.set('nr', i.leapMonthRule);
  return q.toString();
}

export function decodeInput(qs: string): BirthInput | null {
  const q = new URLSearchParams(qs);
  const d = q.get('d');
  const g = q.get('g');
  if (!d || (g !== 'nam' && g !== 'nu')) return null;
  const [year, month, day] = d.split('-').map(Number);
  if (!year || !month || !day) return null;
  const input: BirthInput = { calendar: q.get('c') === 'am' ? 'lunar' : 'solar', year, month, day, gender: g };
  const n = q.get('n');
  if (n) input.name = n;
  if (q.get('nhuan') === '1') input.leapMonth = true;
  const t = q.get('t');
  if (t) {
    const [h, m] = t.split(':').map(Number);
    input.hour = h;
    input.minute = m || 0;
  } else if (q.get('gio') !== null) input.hourChi = Number(q.get('gio'));
  const xem = q.get('xem');
  if (xem) input.viewYear = Number(xem);
  if (q.get('ty') === 'giu') input.lateZiRule = 'same_day';
  const nr = q.get('nr');
  if (nr === 'current' || nr === 'next') input.leapMonthRule = nr;
  return input;
}

const KEY = 'tuvi.history.v1';
export interface HistoryItem { qs: string; label: string; at: number }

/** Bỏ năm xem khỏi khóa lịch sử (mục cũ có thể còn tham số này). */
const historyKey = (qs: string) => {
  const q = new URLSearchParams(qs);
  q.delete('xem');
  return q.toString();
};

export function loadHistory(): HistoryItem[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]') as HistoryItem[];
    const seen = new Set<string>();
    return list.filter((h) => {
      const k = historyKey(h.qs);
      return !seen.has(k) && !!seen.add(k);
    });
  } catch {
    return [];
  }
}

export function saveHistory(item: HistoryItem) {
  try {
    const list = loadHistory().filter((h) => historyKey(h.qs) !== historyKey(item.qs));
    list.unshift(item);
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* bộ nhớ trình duyệt không khả dụng — bỏ qua */
  }
}

export function removeHistory(qs: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadHistory().filter((h) => historyKey(h.qs) !== historyKey(qs))));
  } catch {
    /* bỏ qua */
  }
}

const LAST = 'tuvi.lastInput.v1';
/** Lưu thông tin ngày sinh gần nhất để tự điền ở công cụ khác. */
export function saveLastInput(i: BirthInput) {
  try {
    localStorage.setItem(LAST, encodeInput(i));
  } catch {
    /* bỏ qua */
  }
}
export function loadLastInput(): BirthInput | null {
  try {
    const s = localStorage.getItem(LAST);
    return s ? decodeInput(s) : null;
  } catch {
    return null;
  }
}
