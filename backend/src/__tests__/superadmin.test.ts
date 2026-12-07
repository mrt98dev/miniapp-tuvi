// Chuyển dữ liệu cũ (chưa có quản trị cấp cao nhất) và quyền của admin với từng tài khoản.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { adminActions } from '../auth';
import { getDb, resetDb, type User } from '../db';

const mk = (id: string, role: 'user' | 'admin', createdAt: string, extra: Partial<User> = {}): User => ({
  id,
  identifier: `${id}@tuvi.vn`,
  name: id,
  passHash: '',
  role,
  createdAt,
  ...extra,
});

function loadWith(users: User[]) {
  process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-sa-'));
  fs.writeFileSync(path.join(process.env.DATA_DIR, 'db.json'), JSON.stringify({ users, sessions: [], data: {} }));
  resetDb();
  return getDb().users;
}

afterEach(() => resetDb());

describe('migration quản trị cấp cao nhất', () => {
  it('chọn quản trị viên tạo sớm nhất', () => {
    const users = loadWith([
      mk('b', 'admin', '2025-03-01T00:00:00Z'),
      mk('u', 'user', '2024-01-01T00:00:00Z'),
      mk('a', 'admin', '2025-01-01T00:00:00Z'),
    ]);
    expect(users.filter((u) => u.superAdmin).map((u) => u.id)).toEqual(['a']);
  });

  it('giữ nguyên nếu đã có, và quản trị cấp cao nhất luôn là admin', () => {
    const users = loadWith([mk('a', 'admin', '2025-01-01T00:00:00Z'), mk('s', 'user', '2025-05-01T00:00:00Z', { superAdmin: true })]);
    expect(users.find((u) => u.id === 'a')!.superAdmin).toBeUndefined();
    expect(users.find((u) => u.id === 's')).toMatchObject({ superAdmin: true, role: 'admin' });
  });

  it('không có admin thì không tự tạo', () => {
    expect(loadWith([mk('u', 'user', '2025-01-01T00:00:00Z')]).some((u) => u.superAdmin)).toBe(false);
  });
});

describe('adminActions', () => {
  const sa = mk('sa', 'admin', 't', { superAdmin: true });
  const sa2 = mk('sa2', 'admin', 't', { superAdmin: true });
  const ad = mk('ad', 'admin', 't');
  const us = mk('us', 'user', 't');
  const none = { role: false, lock: false, password: false, delete: false };

  it('admin thường', () => {
    expect(adminActions(ad, sa)).toEqual(none);
    expect(adminActions(ad, us)).toEqual({ role: false, lock: true, password: true, delete: true });
    expect(adminActions(ad, ad)).toEqual(none);
  });

  it('quản trị cấp cao nhất', () => {
    expect(adminActions(sa, ad)).toEqual({ role: true, lock: true, password: true, delete: true });
    expect(adminActions(sa, sa2)).toEqual({ ...none, password: true });
    expect(adminActions(sa, sa)).toEqual(none);
  });

  it('người dùng thường không có quyền gì', () => {
    expect(adminActions(us, us)).toEqual(none);
    expect(adminActions(us, ad)).toEqual(none);
  });
});
