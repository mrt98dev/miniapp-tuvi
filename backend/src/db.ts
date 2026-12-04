// Kho dữ liệu người dùng: một tệp JSON (ghi nguyên tử, quyền 600), giữ toàn bộ trong bộ nhớ.
// Đủ cho quy mô mini-app vài nghìn tài khoản; muốn lớn hơn thì thay bằng CSDL thật sau lớp này.
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import type { Profile } from './lib/profile.js';
import type { Msg } from './ai.js';

export type Role = 'user' | 'admin';

export interface User {
  id: string;
  /** Email (chữ thường) hoặc số điện thoại dạng 0xxxxxxxxx. */
  identifier: string;
  name: string;
  passHash: string;
  role: Role;
  locked?: boolean;
  /** 'host' = tài khoản tạo khi đăng nhập bằng token của app chủ (không có mật khẩu). */
  via?: 'host';
  /** Số điện thoại app chủ cung cấp (nếu có). */
  phone?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Session {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: number;
}

export interface UserData {
  profiles: Profile[];
  activeProfileId: string | null;
  /** Cuộc hỏi AI đang mở ở trang Hỏi AI (không lưu ảnh). */
  chat: Msg[];
  /** Công cụ gợi ý ở trang chủ do người dùng tự chọn; null/thiếu = tự động theo lượt dùng. */
  homeTools?: string[] | null;
  /** Lượt mở công cụ theo tháng: { 'YYYY-MM': { toolId: số lần } }. */
  usage?: Record<string, Record<string, number>>;
  /** Phản hồi "vận hôm nay có đúng không": { 'YYYY-MM-DD': câu trả lời }. */
  feedback?: Record<string, 'dung' | 'mot-phan' | 'chua'>;
  /** Đã qua (hoặc bỏ qua) luồng chào mừng. */
  onboarded?: boolean;
  /** Thông tin thêm từ luồng chào mừng, dùng để cá nhân hóa câu trả lời AI. */
  prefs?: { topics: string[]; relationship: string | null; hasChildren: boolean; consentAt?: string };
  updatedAt: string;
}

interface Db {
  users: User[];
  sessions: Session[];
  data: Record<string, UserData>;
}

let db: Db | null = null;
const file = () => path.join(DATA_DIR(), 'db.json');

export function getDb(): Db {
  if (db) return db;
  try {
    const raw = JSON.parse(fs.readFileSync(file(), 'utf8')) as Partial<Db>;
    db = { users: raw.users ?? [], sessions: raw.sessions ?? [], data: raw.data ?? {} };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    db = { users: [], sessions: [], data: {} };
  }
  return db;
}

export function persist() {
  const d = getDb();
  const now = Date.now();
  d.sessions = d.sessions.filter((s) => s.expiresAt > now);
  fs.mkdirSync(DATA_DIR(), { recursive: true });
  const tmp = file() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(d), { mode: 0o600 });
  fs.renameSync(tmp, file());
}

/** Chỉ dùng trong test. */
export function resetDb() {
  db = null;
}

export function userData(userId: string): UserData {
  const d = getDb();
  return (d.data[userId] ??= { profiles: [], activeProfileId: null, chat: [], updatedAt: new Date().toISOString() });
}
