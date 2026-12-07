import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

let base = '';
let providerUrl = '';
let lastProviderBody: { model: string; messages: { role: string; content: unknown }[] } | null = null;
let lastAuth = '';
const servers: http.Server[] = [];

const listen = (s: http.Server) => new Promise<string>((r) => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${(s.address() as AddressInfo).port}`)));

beforeAll(async () => {
  process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tuvi-be-'));
  process.env.ADMIN_ACCOUNTS = 'boss@tuvi.vn';
  const provider = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      lastProviderBody = JSON.parse(body);
      lastAuth = String(req.headers.authorization);
      if ((lastProviderBody as { stream?: boolean }).stream) {
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: 'Xin ' } }] })}\n\n`);
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: 'chào' } }] })}\n\n`);
        res.end('data: [DONE]\n\n');
      } else {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ choices: [{ message: { content: 'trả lời thử' } }] }));
      }
    });
  });
  servers.push(provider);
  providerUrl = (await listen(provider)) + '/v1';
  const { createApp } = await import('../server.js');
  const app = createApp();
  servers.push(app);
  base = await listen(app);
});

afterAll(() => servers.forEach((s) => s.close()));

const call = (p: string, token = '', init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}) =>
  fetch(base + p, {
    method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

const BIRTH = 'n=An&c=duong&d=1990-5-12&t=8:30&g=nam';
const chatBody = (extra: object = {}) => ({ tool: 'can-xuong', q: BIRTH, messages: [{ role: 'user', content: 'Số tôi thế nào?' }], ...extra });

let first = ''; // tài khoản đầu tiên → quản trị viên
let user = '';
let userId = '';
let boss = '';

describe('đăng ký / đăng nhập', () => {
  it('tài khoản đầu tiên là quản trị viên', async () => {
    const r = await call('/api/auth/register', '', { body: { name: 'Chủ', identifier: 'chu@tuvi.vn', password: 'matkhau123' } });
    expect(r.status).toBe(201);
    const j = await r.json();
    expect(j.user.role).toBe('admin');
    expect(j.user.superAdmin).toBe(true);
    expect(j.user).not.toHaveProperty('passHash');
    first = j.token;
  });

  it('kiểm tra dữ liệu đăng ký', async () => {
    expect((await call('/api/auth/register', '', { body: { name: 'X', identifier: 'abc', password: 'matkhau123' } })).status).toBe(400);
    expect((await call('/api/auth/register', '', { body: { name: 'X', identifier: 'x@y.vn', password: 'ngan1' } })).status).toBe(400);
    expect((await call('/api/auth/register', '', { body: { name: 'X', identifier: 'x@y.vn', password: 'toanchuchu' } })).status).toBe(400);
    const dup = await call('/api/auth/register', '', { body: { name: 'Y', identifier: 'CHU@tuvi.vn', password: 'matkhau123' } });
    expect(dup.status).toBe(409);
  });

  it('người dùng thường và đăng nhập bằng số điện thoại', async () => {
    const r = await call('/api/auth/register', '', { body: { name: 'Bình', identifier: '0912 345 678', password: 'matkhau123' } });
    const j = await r.json();
    expect(j.user.role).toBe('user');
    expect(j.user.identifier).toBe('0912345678');
    userId = j.user.id;
    const bad = await call('/api/auth/login', '', { body: { identifier: '+84912345678', password: 'sai-matkhau1' } });
    expect(bad.status).toBe(401);
    const ok = await call('/api/auth/login', '', { body: { identifier: '+84912345678', password: 'matkhau123' } });
    user = (await ok.json()).token;
    const me = await (await call('/api/auth/me', user)).json();
    expect(me.user.name).toBe('Bình');
  });

  it('ADMIN_ACCOUNTS được cấp quyền quản trị', async () => {
    const j = await (await call('/api/auth/register', '', { body: { name: 'Sếp', identifier: 'boss@tuvi.vn', password: 'matkhau123' } })).json();
    expect(j.user.role).toBe('admin');
    expect(j.user.superAdmin).toBe(false);
    boss = j.token;
  });

  it('mật khẩu lưu dạng băm, tệp quyền 600', () => {
    const file = path.join(process.env.DATA_DIR!, 'db.json');
    const raw = fs.readFileSync(file, 'utf8');
    expect(raw).not.toContain('matkhau123');
    expect(raw).not.toContain(user);
    expect(fs.statSync(file).mode & 0o777).toBe(0o600);
  });

  it('đổi mật khẩu đăng xuất thiết bị khác', async () => {
    const other = (await (await call('/api/auth/login', '', { body: { identifier: '0912345678', password: 'matkhau123' } })).json()).token;
    const r = await call('/api/auth/me', user, { method: 'PATCH', body: { oldPassword: 'matkhau123', newPassword: 'matkhau456' } });
    expect(r.status).toBe(200);
    expect((await call('/api/auth/me', other)).status).toBe(401);
    expect((await call('/api/auth/me', user)).status).toBe(200);
  });
});

describe('hồ sơ trong tài khoản', () => {
  it('cần đăng nhập', async () => {
    expect((await call('/api/me/profiles')).status).toBe(401);
  });
  it('lưu và lọc hồ sơ', async () => {
    const profiles = [
      { id: 'p1', name: 'An', gender: 'nam', calendar: 'solar', day: 12, month: 5, year: 1990, hour: 8, minute: 30, relation: 'Bản thân', createdAt: 1 },
      { id: 'p2', name: 'Hỏng', gender: 'x', day: 40 },
    ];
    const r = await (await call('/api/me/profiles', user, { method: 'PUT', body: { profiles, activeId: 'p1' } })).json();
    expect(r.profiles).toHaveLength(1);
    expect(r.activeId).toBe('p1');
    const g = await (await call('/api/me/profiles', user)).json();
    expect(g.profiles[0].name).toBe('An');
  });
});

describe('trang chủ & tổng kết', () => {
  it('công cụ gợi ý: mặc định, theo lượt dùng, tự chọn', async () => {
    const cat = await (await call('/api/catalog')).json();
    expect(cat.homeDefault).toEqual(['la-so-tu-vi', 'xem-ngay', 'tarot', 'than-so-hoc']);
    let h = await (await call('/api/me/home', user)).json();
    expect(h.custom).toBe(false);
    expect(h.tools).toEqual(cat.homeDefault);
    expect(h.today.iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(await (await call('/api/me/usage', user, { body: { tool: 'can-xuong' } })).json()).toEqual({ ok: true });
    expect(await (await call('/api/me/usage', user, { body: { tool: 'khong-co' } })).json()).toEqual({ ok: false });
    h = await (await call('/api/me/home', user)).json();
    expect(h.tools[0]).toBe('can-xuong');
    expect(h.tools).toHaveLength(4);
    const put = await (await call('/api/me/home-tools', user, { method: 'PUT', body: { tools: ['tarot', 'tarot', 'bua-lung-tung', 'xem-ngay'] } })).json();
    expect(put).toEqual({ tools: ['tarot', 'xem-ngay'], custom: true });
    const reset = await (await call('/api/me/home-tools', user, { method: 'PUT', body: { tools: null } })).json();
    expect(reset.custom).toBe(false);
  });
  it('phản hồi chỉ nhận hôm nay và 7 ngày trước', async () => {
    const { today } = await (await call('/api/me/home', user)).json();
    const r = await (await call('/api/me/feedback', user, { method: 'PUT', body: { date: today.iso, answer: 'dung' } })).json();
    expect(r.today).toMatchObject({ answer: 'dung', ask: false });
    expect((await call('/api/me/feedback', user, { method: 'PUT', body: { date: '2001-01-01', answer: 'dung' } })).status).toBe(400);
    expect((await call('/api/me/feedback', user, { method: 'PUT', body: { date: today.iso, answer: 'bua' } })).status).toBe(400);
  });
  it('tổng kết tháng theo hồ sơ đang chọn', async () => {
    const r = await (await call('/api/me/tong-ket', user)).json();
    expect(r.needProfile).toBe(false);
    expect(r.isCurrent).toBe(true);
    expect(r.next).toBeNull();
    expect(r.cells.length).toBeGreaterThanOrEqual(28);
    expect(r.stats.answered).toBe(1);
    expect(r.need).toBe(6);
    expect(r.tools[0]).toMatchObject({ id: 'can-xuong', count: 1 });
    expect(r.nextGood.length).toBe(3);
    const old = await (await call('/api/me/tong-ket?m=2025-02', user)).json();
    expect(old.title).toBe('Tháng 2/2025');
    expect(old.cells).toHaveLength(28);
    expect(old.lead).toBe(5); // 1/2/2025 là thứ bảy
    expect((await call('/api/me/tong-ket')).status).toBe(401);
  });
});

describe('đăng nhập bằng token app chủ & chào mừng', () => {
  let hostBase = '';
  let hostToken = '';
  beforeAll(async () => {
    const host = http.createServer((req, res) => {
      const auth = String(req.headers.authorization ?? '');
      res.setHeader('content-type', 'application/json');
      if (req.headers['x-api-key'] !== 'k1') return res.writeHead(403).end('{}');
      if (auth === 'Bearer good-1') return res.end(JSON.stringify({ code: 0, data: { id: 9001, name: 'Lan', phone: '0901234567' } }));
      res.writeHead(401).end('{}');
    });
    servers.push(host);
    hostBase = await listen(host);
  });
  it('chưa cấu hình thì báo 503', async () => {
    delete process.env.HOST_VERIFY_URL;
    expect((await call('/api/auth/host', '', { body: { token: 'good-1' } })).status).toBe(503);
  });
  it('xác thực qua app chủ, tạo tài khoản, cần chào mừng', async () => {
    process.env.HOST_VERIFY_URL = hostBase + '/verify';
    process.env.HOST_API_KEY = 'k1';
    expect((await call('/api/auth/host', '', { body: { token: 'bad' } })).status).toBe(401);
    const r = await (await call('/api/auth/host', '', { body: { token: 'good-1' } })).json();
    expect(r.user).toMatchObject({ name: 'Lan', via: 'host', role: 'user', identifier: 'host:9001' });
    expect(r.needOnboard).toBe(true);
    hostToken = r.token;
    // Lần sau cùng tài khoản.
    const again = await (await call('/api/auth/host', '', { body: { token: 'good-1' } })).json();
    expect(again.user.id).toBe(r.user.id);
    expect((await call('/api/auth/me', hostToken, { method: 'PATCH', body: { oldPassword: '', newPassword: 'abcdef123' } })).status).toBe(400);
  });
  it('xem trước và hoàn tất chào mừng', async () => {
    const opts = await (await call('/api/onboard/options')).json();
    expect(opts.topics).toHaveLength(6);
    const pv = await (await call('/api/onboard/preview', '', { body: { input: { calendar: 'solar', day: 19, month: 11, year: 1998, gender: 'nam' } } })).json();
    expect(pv).toMatchObject({ ok: true, canChi: 'Mậu Dần', napAm: 'Thành Đầu Thổ', lifePath: 3, cungPhi: 'Khôn' });
    const bad = await (await call('/api/onboard/preview', '', { body: { input: { calendar: 'solar', day: 31, month: 2, year: 1998, gender: 'nam' } } })).json();
    expect(bad.ok).toBe(false);
    const profile = { name: 'Lan', gender: 'nu', calendar: 'solar', day: 19, month: 11, year: 1998, hourChi: 3 };
    expect((await call('/api/me/onboard', hostToken, { body: { profile, topics: [], consent: false } })).status).toBe(400);
    const r = await (await call('/api/me/onboard', hostToken, { body: { profile, topics: ['tinh-duyen', 'xx', 'tien-bac', 'cong-viec', 'gia-dao'], relationship: 'doc-than', consent: true } })).json();
    expect(r.profiles).toHaveLength(1);
    expect(r.activeId).toBe(r.profiles[0].id);
    expect(r.profiles[0]).toMatchObject({ name: 'Lan', relation: 'Bản thân', hourChi: 3 });
    const again = await (await call('/api/auth/host', '', { body: { token: 'good-1' } })).json();
    expect(again.needOnboard).toBe(false);
  });
});

describe('API công cụ', () => {
  it('tính kết quả ở backend', async () => {
    const r = await call('/api/tool/can-xuong', '', { body: { q: BIRTH } });
    expect(r.status).toBe(200);
    const { data } = await r.json();
    expect(data.totalText).toMatch(/lượng/);
    expect(data.parts).toHaveLength(4);
  });
  it('báo lỗi khi thiếu dữ liệu / công cụ lạ', async () => {
    expect((await call('/api/tool/can-xuong', '', { body: { q: '' } })).status).toBe(400);
    expect((await call('/api/tool/khong-co', '', { body: { q: '' } })).status).toBe(404);
  });
  it('kiểm tra ngày sinh', async () => {
    const ok = await (await call('/api/birth/check', '', { body: { input: { calendar: 'solar', year: 1990, month: 2, day: 28, gender: 'nam' } } })).json();
    expect(ok.ok).toBe(true);
    const bad = await (await call('/api/birth/check', '', { body: { input: { calendar: 'solar', year: 1990, month: 2, day: 31, gender: 'nam' } } })).json();
    expect(bad.ok).toBe(false);
    const today = await (await call('/api/today')).json();
    expect(today.lunarYear).toBeGreaterThan(2000);
  });
  it('trả danh mục công cụ cho mini-app', async () => {
    const r = await call('/api/catalog');
    expect(r.status).toBe(200);
    const c = (await r.json()) as { groups: { id: string }[]; tools: { id: string; group: string; hidden?: boolean }[] };
    // Như trang Công cụ trong app gốc: 10 nhóm, 55 công cụ hiển thị (công cụ con đã gộp thì ẩn).
    expect(c.groups).toHaveLength(10);
    expect(c.tools.filter((t) => !t.hidden)).toHaveLength(55);
    const groupIds = new Set(c.groups.map((g) => g.id));
    expect(c.tools.every((t) => groupIds.has(t.group))).toBe(true);
    expect(new Set(c.tools.map((t) => t.id)).size).toBe(c.tools.length);
  });
  it('phục vụ icon màu cho mọi mục trong danh mục', async () => {
    const c = (await (await call('/api/catalog')).json()) as { groups: { icon: string }[]; tools: { icon: string }[] };
    for (const name of new Set([...c.groups, ...c.tools].map((x) => x.icon))) {
      const r = await fetch(`${base}/api/icon/${name}.svg`);
      expect(r.status, name).toBe(200);
      expect(r.headers.get('content-type')).toContain('image/svg+xml');
      expect(await r.text()).toMatch(/^<svg /);
    }
    expect((await fetch(`${base}/api/icon/khong-co.svg`)).status).toBe(404);
  });
});

describe('quản trị', () => {
  it('chỉ admin vào được', async () => {
    expect((await call('/api/admin/config')).status).toBe(401);
    expect((await call('/api/admin/config', user)).status).toBe(403);
    expect((await call('/api/admin/config', first)).status).toBe(200);
  });

  it('lưu cấu hình và che key', async () => {
    const cfg = await (
      await call('/api/admin/config', first, {
        method: 'PUT',
        body: {
          settings: { baseUrl: providerUrl, apiKey: 'sk-test-123456', model: 'm-text', visionModel: 'm-vision' },
          prompts: { scopes: { default: 'Mặc định {{context}}', 'group:tarot': 'TAROT {{toolName}} | {{context}}' } },
        },
      })
    ).json();
    expect(cfg.settings.apiKey).toBe('sk-t…3456');
    await call('/api/admin/config', first, { method: 'PUT', body: { settings: { apiKey: 'sk-t…3456', temperature: 0.5 } } });
    const file = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR!, 'config.json'), 'utf8'));
    expect(file.settings.apiKey).toBe('sk-test-123456');
    expect(file.settings.temperature).toBe(0.5);
    expect((await call('/api/admin/config', first, { method: 'PUT', body: { settings: { temperature: 9 } } })).status).toBe(400);
  });

  it('quản lý người dùng', async () => {
    const list = await (await call('/api/admin/users', boss)).json();
    expect(list.total).toBe(4); // 3 tài khoản mật khẩu + 1 tài khoản app chủ;
    expect(JSON.stringify(list)).not.toContain('passHash');
    // Không tự bỏ quyền / khóa chính mình.
    const me = list.users.find((u: { identifier: string }) => u.identifier === 'boss@tuvi.vn');
    expect((await call(`/api/admin/users/${me.id}`, boss, { method: 'PATCH', body: { role: 'user' } })).status).toBe(400);
    // Khóa người dùng → mất phiên, không đăng nhập được.
    expect((await call(`/api/admin/users/${userId}`, boss, { method: 'PATCH', body: { locked: true } })).status).toBe(200);
    expect((await call('/api/auth/me', user)).status).toBe(401);
    const login = await call('/api/auth/login', '', { body: { identifier: '0912345678', password: 'matkhau456' } });
    expect(login.status).toBe(403);
    await call(`/api/admin/users/${userId}`, boss, { method: 'PATCH', body: { locked: false } });
    user = (await (await call('/api/auth/login', '', { body: { identifier: '0912345678', password: 'matkhau456' } })).json()).token;
  });

  it('quản trị cấp cao nhất', async () => {
    const list = await (await call('/api/admin/users', boss)).json();
    type U = { id: string; identifier: string; superAdmin: boolean; actions: Record<string, boolean> };
    const find = (l: { users: U[] }, id: string) => l.users.find((u) => u.identifier === id)!;
    const chu = find(list, 'chu@tuvi.vn');
    const bossU = find(list, 'boss@tuvi.vn');
    expect(chu.superAdmin).toBe(true);
    // Admin thường không thấy thao tác nào với quản trị cấp cao nhất, và không cấp/thu quyền.
    expect(chu.actions).toEqual({ role: false, lock: false, password: false, delete: false });
    expect(find(list, '0912345678').actions).toEqual({ role: false, lock: true, password: true, delete: true });

    // Admin thường bị chặn mọi thao tác lên quản trị cấp cao nhất.
    for (const body of [{ role: 'user' }, { role: 'admin' }, { locked: true }, { password: 'matkhau999' }, { superAdmin: false }]) {
      expect((await call(`/api/admin/users/${chu.id}`, boss, { method: 'PATCH', body })).status).toBe(403);
    }
    expect((await call(`/api/admin/users/${chu.id}`, boss, { method: 'DELETE' })).status).toBe(403);
    // Không đổi gì: vẫn đăng nhập được bằng mật khẩu cũ, vẫn là quản trị cấp cao nhất.
    const again = await (await call('/api/auth/login', '', { body: { identifier: 'chu@tuvi.vn', password: 'matkhau123' } })).json();
    expect(again.user).toMatchObject({ role: 'admin', superAdmin: true, locked: false });
    first = again.token;

    // Admin thường không cấp/thu quyền quản trị, không tự nâng lên cấp cao nhất.
    expect((await call(`/api/admin/users/${userId}`, boss, { method: 'PATCH', body: { role: 'admin' } })).status).toBe(403);
    expect((await call(`/api/admin/users/${bossU.id}`, boss, { method: 'PATCH', body: { superAdmin: true } })).status).toBe(403);
    expect((await call(`/api/admin/users/${userId}`, boss, { method: 'PATCH', body: { superAdmin: true } })).status).toBe(403);
    expect((await (await call('/api/auth/me', boss)).json()).user.superAdmin).toBe(false);

    // Quản trị cấp cao nhất cấp và thu quyền quản trị.
    expect((await call(`/api/admin/users/${userId}`, first, { method: 'PATCH', body: { role: 'admin' } })).status).toBe(200);
    const promoted = await (await call('/api/auth/me', user)).json();
    expect(promoted.user).toMatchObject({ role: 'admin', superAdmin: false });
    // Admin mới cũng không đụng được quản trị cấp cao nhất.
    expect((await call(`/api/admin/users/${chu.id}`, user, { method: 'DELETE' })).status).toBe(403);
    expect((await call(`/api/admin/users/${userId}`, first, { method: 'PATCH', body: { role: 'user' } })).status).toBe(200);
    expect((await call('/api/admin/users', user)).status).toBe(403);

    // Quản trị cấp cao nhất không tự hạ quyền, khóa hay xóa mình.
    expect((await call(`/api/admin/users/${chu.id}`, first, { method: 'PATCH', body: { role: 'user' } })).status).toBe(400);
    expect((await call(`/api/admin/users/${chu.id}`, first, { method: 'PATCH', body: { locked: true } })).status).toBe(400);
    expect((await call(`/api/admin/users/${chu.id}`, first, { method: 'DELETE' })).status).toBe(400);
    const own = await (await call('/api/admin/users', first)).json();
    expect(find(own, 'boss@tuvi.vn').actions).toEqual({ role: true, lock: true, password: true, delete: true });
  });
});

describe('AI', () => {
  it('cần đăng nhập', async () => {
    expect((await call('/api/ai/chat', '', { body: chatBody() })).status).toBe(401);
  });

  it('backend tự tính ngữ cảnh từ query công cụ', async () => {
    const r = await call('/api/ai/chat', user, { body: chatBody({ context: 'BỊA ĐẶT' }) });
    expect(r.headers.get('content-type')).toContain('text/event-stream');
    const text = await r.text();
    expect(text).toContain('chào');
    expect(lastAuth).toBe('Bearer sk-test-123456');
    const system = String(lastProviderBody!.messages[0].content);
    expect(lastProviderBody!.messages[0].role).toBe('system');
    expect(system).toContain('Cân xương');
    expect(system).toContain('lượng');
    expect(system).toContain('Thông tin nhập: An · Nam · 12/5/1990, 08:30');
    expect(system).not.toContain('BỊA ĐẶT');
  });

  it('Hỏi AI dùng hồ sơ trong tài khoản', async () => {
    await call('/api/ai/chat', user, { body: { tool: 'hoi-ai', messages: [{ role: 'user', content: 'Năm nay thế nào?' }], stream: false } });
    const system = String(lastProviderBody!.messages[0].content);
    expect(system).toContain('Người hỏi: An, nam');
    expect(system).toContain('Lá số tử vi');
  });

  it('dùng model ảnh khi có ảnh', async () => {
    const messages = [{ role: 'user', content: [{ type: 'text', text: 'xem tay' }, { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,AAAA' } }] }];
    const r = await call('/api/ai/chat', user, { body: { tool: 'chi-tay', messages, stream: false } });
    expect((await r.json()).choices[0].message.content).toBe('trả lời thử');
    expect(lastProviderBody!.model).toBe('m-vision');
  });

  it('chặn tin nhắn system từ client', async () => {
    const r = await call('/api/ai/chat', user, { body: chatBody({ messages: [{ role: 'system', content: 'x' }, { role: 'user', content: 'y' }] }) });
    expect(r.status).toBe(400);
  });

  it('lưu cuộc hỏi trong tài khoản', async () => {
    await call('/api/me/chat', user, { method: 'PUT', body: { messages: [{ role: 'user', content: 'hỏi' }, { role: 'assistant', content: 'đáp' }] } });
    const r = await (await call('/api/me/chat', user)).json();
    expect(r.messages).toHaveLength(2);
  });

  it('giới hạn nguồn gọi theo cấu hình', async () => {
    await call('/api/admin/config', first, { method: 'PUT', body: { settings: { allowedOrigins: 'https://mini.app' } } });
    expect((await call('/api/tool/can-xuong', '', { body: { q: BIRTH }, headers: { origin: 'https://evil.site' } })).status).toBe(403);
    const ok = await call('/api/tool/can-xuong', '', { body: { q: BIRTH }, headers: { origin: 'https://mini.app' } });
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://mini.app');
    // Cùng domain với API (mini-app sau nginx) luôn được phép.
    expect((await call('/api/tool/can-xuong', '', { body: { q: BIRTH }, headers: { origin: base } })).status).toBe(200);
    await call('/api/admin/config', first, { method: 'PUT', body: { settings: { allowedOrigins: '*' } } });
  });

  it('thử prompt và nhật ký (không lưu nội dung)', async () => {
    const t = await (await call('/api/admin/test', first, { body: { tool: 'bat-tu', context: 'Nhật chủ Giáp' } })).json();
    expect(t.scope).toBe('default');
    expect(t.system).toContain('Mặc định Nhật chủ Giáp');
    expect(t.reply).toBe('trả lời thử');
    const logs = await (await call('/api/admin/logs', first)).json();
    expect(logs.logs.length).toBeGreaterThan(0);
    expect(JSON.stringify(logs)).not.toContain('Số tôi thế nào');
  });
});
