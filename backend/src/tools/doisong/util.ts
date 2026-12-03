/** Bỏ dấu tiếng Việt, chữ thường — dùng cho tìm kiếm. */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
}
