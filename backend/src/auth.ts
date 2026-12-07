// Đăng ký, đăng nhập, phiên (token Bearer lưu dạng băm), vai trò.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { ADMIN_ACCOUNTS, SESSION_DAYS, SUPER_ADMIN_ACCOUNTS } from './config.js';
import { getDb, persist, type Role, type User } from './db.js';

const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer, len: number, opts: crypto.ScryptOptions) => Promise<Buffer>;
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function hashPassword(pw: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt, 32, SCRYPT);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, salt, key] = stored.split('$');
  if (alg !== 'scrypt' || !salt || !key) return false;
  const want = Buffer.from(key, 'base64');
  const got = await scrypt(pw, Buffer.from(salt, 'base64'), want.length, SCRYPT);
  return crypto.timingSafeEqual(want, got);
}

/** Chuẩn hóa email / số điện thoại Việt Nam; trả về null nếu không hợp lệ. */
export function normalizeIdentifier(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  if (s.includes('@')) return /^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/.test(s) && s.length <= 120 ? s : null;
  let d = s.replace(/[\s.\-()]/g, '');
  if (d.startsWith('+84')) d = '0' + d.slice(3);
  else if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2);
  return /^0\d{9}$/.test(d) ? d : null;
}

export function checkPasswordRule(pw: string) {
  if (pw.length < 8) throw new AuthError(400, 'Mật khẩu cần ít nhất 8 ký tự.');
  if (pw.length > 200) throw new AuthError(400, 'Mật khẩu quá dài.');
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) throw new AuthError(400, 'Mật khẩu cần có cả chữ và số.');
}

const isBootstrapAdmin = (identifier: string) =>
  isBootstrapSuper(identifier) || ADMIN_ACCOUNTS().some((a) => normalizeIdentifier(a) === identifier);

const isBootstrapSuper = (identifier: string) =>
  SUPER_ADMIN_ACCOUNTS().some((a) => (a.startsWith('host:') ? a : normalizeIdentifier(a)) === identifier);

/** Tài khoản nằm trong SUPER_ADMIN_ACCOUNTS được nâng lên quản trị cấp cao nhất. */
function applyBootstrap(u: User, ...ids: string[]) {
  if (ids.some(isBootstrapSuper)) {
    u.superAdmin = true;
    u.role = 'admin';
  } else if (u.role !== 'admin' && ids.some(isBootstrapAdmin)) u.role = 'admin';
}

export interface AdminActions {
  /** Cấp hoặc thu quyền quản trị. */
  role: boolean;
  lock: boolean;
  password: boolean;
  delete: boolean;
}

/**
 * Quyền của một quản trị viên với tài khoản khác. Dùng cho cả kiểm tra ở API lẫn
 * danh sách hiển thị (client chỉ đọc kết quả này, không tự quyết).
 * - Không ai tác động lên chính mình qua đây.
 * - Admin thường không đụng được quản trị cấp cao nhất, và không cấp/thu quyền quản trị.
 * - Quản trị cấp cao nhất không bị hạ quyền, khóa hay xóa qua API (chỉ đặt lại mật khẩu).
 */
export function adminActions(actor: User, target: User): AdminActions {
  const none = { role: false, lock: false, password: false, delete: false };
  if (actor.id === target.id || actor.role !== 'admin') return none;
  if (target.superAdmin) return actor.superAdmin ? { ...none, password: true } : none;
  return { role: !!actor.superAdmin, lock: true, password: true, delete: true };
}

export interface PublicUser {
  id: string;
  identifier: string;
  name: string;
  role: Role;
  /** Quản trị cấp cao nhất. */
  superAdmin: boolean;
  locked: boolean;
  /** Đăng nhập qua app chủ: không đổi mật khẩu được. */
  via: 'host' | 'password';
  createdAt: string;
  lastLoginAt?: string;
}

export const publicUser = (u: User): PublicUser => ({
  id: u.id,
  identifier: u.identifier,
  name: u.name,
  role: u.role,
  superAdmin: !!u.superAdmin,
  locked: !!u.locked,
  via: u.via === 'host' ? 'host' : 'password',
  createdAt: u.createdAt,
  lastLoginAt: u.lastLoginAt,
});

const sha = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

function createSession(u: User): string {
  const token = crypto.randomBytes(32).toString('base64url');
  getDb().sessions.push({
    tokenHash: sha(token),
    userId: u.id,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + SESSION_DAYS * 86400_000,
  });
  return token;
}

export async function register(body: { identifier?: unknown; password?: unknown; name?: unknown }) {
  const identifier = normalizeIdentifier(String(body.identifier ?? ''));
  if (!identifier) throw new AuthError(400, 'Email hoặc số điện thoại không hợp lệ.');
  const password = String(body.password ?? '');
  checkPasswordRule(password);
  const name = String(body.name ?? '').trim().slice(0, 60);
  if (!name) throw new AuthError(400, 'Vui lòng nhập tên hiển thị.');
  const d = getDb();
  if (d.users.some((u) => u.identifier === identifier)) throw new AuthError(409, 'Tài khoản này đã được đăng ký.');
  const u: User = {
    id: crypto.randomUUID(),
    identifier,
    name,
    passHash: await hashPassword(password),
    // Tài khoản đầu tiên của hệ thống hoặc có trong ADMIN_ACCOUNTS là quản trị viên.
    role: d.users.length === 0 ? 'admin' : 'user',
    // Tài khoản đầu tiên là quản trị cấp cao nhất, để hệ thống luôn có ít nhất một.
    superAdmin: d.users.length === 0 ? true : undefined,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  // Kiểm tra lại sau await để tránh hai yêu cầu đăng ký trùng cùng lúc.
  if (d.users.some((x) => x.identifier === identifier)) throw new AuthError(409, 'Tài khoản này đã được đăng ký.');
  applyBootstrap(u, identifier);
  d.users.push(u);
  const token = createSession(u);
  persist();
  return { token, user: publicUser(u) };
}

/** Đăng nhập bằng danh tính app chủ đã xác thực: tạo tài khoản ở lần đầu, cấp phiên của mini-app. */
export function loginWithHost(id: { id: string; name: string; phone?: string }) {
  const identifier = `host:${id.id}`;
  const d = getDb();
  let u = d.users.find((x) => x.identifier === identifier);
  const created = !u;
  if (!u) {
    u = {
      id: crypto.randomUUID(),
      identifier,
      name: id.name || 'Bạn',
      // Không có mật khẩu: verifyPassword luôn sai với chuỗi rỗng.
      passHash: '',
      via: 'host',
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    applyBootstrap(u, identifier, ...(id.phone ? [normalizeIdentifier(id.phone) ?? ''] : []));
    d.users.push(u);
  }
  if (u.locked) throw new AuthError(403, 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
  if (id.phone) u.phone = id.phone;
  u.lastLoginAt = new Date().toISOString();
  const token = createSession(u);
  persist();
  return { token, user: publicUser(u), created };
}

// Băm giả để thời gian phản hồi như nhau khi tài khoản không tồn tại.
let dummyHash: Promise<string> | null = null;

export async function login(body: { identifier?: unknown; password?: unknown }) {
  const identifier = normalizeIdentifier(String(body.identifier ?? ''));
  const password = String(body.password ?? '');
  const u = identifier ? getDb().users.find((x) => x.identifier === identifier) : undefined;
  dummyHash ??= hashPassword('dummy-password-1');
  const ok = await verifyPassword(password, u?.passHash ?? (await dummyHash));
  if (!u || !ok) throw new AuthError(401, 'Sai tài khoản hoặc mật khẩu.');
  if (u.locked) throw new AuthError(403, 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
  applyBootstrap(u, u.identifier);
  u.lastLoginAt = new Date().toISOString();
  const token = createSession(u);
  persist();
  return { token, user: publicUser(u) };
}

export function userFromToken(header: string | undefined): User | null {
  const token = String(header ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const h = sha(token);
  const d = getDb();
  const s = d.sessions.find((x) => x.tokenHash === h);
  if (!s || s.expiresAt < Date.now()) return null;
  const u = d.users.find((x) => x.id === s.userId);
  return u && !u.locked ? u : null;
}

export function logout(header: string | undefined) {
  const token = String(header ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return;
  const d = getDb();
  const h = sha(token);
  d.sessions = d.sessions.filter((s) => s.tokenHash !== h);
  persist();
}

export function revokeSessions(userId: string, exceptHash?: string) {
  const d = getDb();
  d.sessions = d.sessions.filter((s) => s.userId !== userId || s.tokenHash === exceptHash);
}

export async function changePassword(u: User, header: string | undefined, oldPw: string, newPw: string) {
  if (u.via === 'host') throw new AuthError(400, 'Tài khoản đăng nhập qua app chủ không dùng mật khẩu.');
  if (!(await verifyPassword(oldPw, u.passHash))) throw new AuthError(400, 'Mật khẩu hiện tại không đúng.');
  checkPasswordRule(newPw);
  u.passHash = await hashPassword(newPw);
  // Đăng xuất các thiết bị khác, giữ phiên hiện tại.
  revokeSessions(u.id, sha(String(header ?? '').replace(/^Bearer\s+/i, '').trim()));
  persist();
}

export async function setPassword(u: User, newPw: string) {
  checkPasswordRule(newPw);
  u.passHash = await hashPassword(newPw);
  revokeSessions(u.id);
  persist();
}
