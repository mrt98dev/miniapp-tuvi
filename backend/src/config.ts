import path from 'node:path';

try {
  process.loadEnvFile();
} catch { /* không có .env */ }

// Mọi phép tính "hôm nay" theo giờ Việt Nam, bất kể máy chủ đặt ở đâu.
process.env.TZ ??= 'Asia/Ho_Chi_Minh';

export const PORT = Number(process.env.PORT ?? 8787);
/** Email/số điện thoại được cấp quyền quản trị khi đăng ký hoặc đăng nhập (cách nhau dấu phẩy). */
export const ADMIN_ACCOUNTS = () => (process.env.ADMIN_ACCOUNTS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
/** Email/số điện thoại là quản trị cấp cao nhất (cách nhau dấu phẩy), ngoài tài khoản đầu tiên. */
export const SUPER_ADMIN_ACCOUNTS = () => (process.env.SUPER_ADMIN_ACCOUNTS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
export const DATA_DIR = () => path.resolve(process.env.DATA_DIR ?? './data');
export const MAX_BODY_BYTES = 12 * 1024 * 1024;
/** Đặt TRUST_PROXY=1 khi chạy sau nginx/load balancer để lấy IP từ X-Forwarded-For. */
export const TRUST_PROXY = process.env.TRUST_PROXY === '1';
export const SESSION_DAYS = Number(process.env.SESSION_DAYS ?? 30);
