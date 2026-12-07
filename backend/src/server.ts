import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { MAX_BODY_BYTES, PORT, TRUST_PROXY } from './config.js';
import { BadRequest, KEY, MAX_CONTEXT, ProviderError, buildProviderBody, callProvider, contentOf, hasImage, parseRequest, type AiRequest, type Msg, type ResolvedAi } from './ai.js';
import { adminActions, AuthError, changePassword, login, loginWithHost, logout, publicUser, register, revokeSessions, setPassword, userFromToken } from './auth.js';
import { HostAuthError, verifyHostToken } from './hostAuth.js';
import { complete as completeOnboard, MAX_TOPICS, OnboardError, prefsContext, preview as onboardPreview, RELATIONSHIPS, TOPICS } from './onboard.js';
import { getDb, persist, userData, type User } from './db.js';
import { addLog, recentLogs, stats } from './logs.js';
import { DEFAULT_GLOBAL, DEFAULT_SCOPES } from './prompts.js';
import { loadConfig, maskKey, saveConfig, type Config, type Settings } from './store.js';
import { profileContext, todayContext } from './lib/aiContext.js';
import { greeting } from './lib/greeting.js';
import { sanitizeProfile, sanitizeProfiles, type Profile } from './lib/profile.js';
import { resolveBirth } from './engine/birth.js';
import { currentLunarYear, type BirthInput } from './engine/chart.js';
import { hasHandler, makeReq, runTool, toolContext, ToolInputError } from './tools/run.js';
import { adminToolsMeta, GROUPS, TOOLS } from './catalog.js';
import { RELATED } from './related.js';
import ICONS from './icons.gen.json' with { type: 'json' };
import { HOME_DEFAULT, homeTools, recordUsage, setFeedback, setHomeTools, todayState, tongKet } from './tongket.js';

// ---------- tiện ích HTTP ----------
class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function send(res: ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.');
    chunks.push(c as Buffer);
  }
  let v: unknown;
  try {
    v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    throw new HttpError(400, 'JSON không hợp lệ.');
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new HttpError(400, 'Dữ liệu không hợp lệ.');
  return v as Record<string, unknown>;
}

const clientIp = (req: IncomingMessage) =>
  (TRUST_PROXY ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() : '') || req.socket.remoteAddress || '?';

// ---------- giới hạn tần suất (cửa sổ trượt) ----------
const hits = new Map<string, number[]>();
export function allow(key: string, perWindow: number, windowMs = 60_000, now = Date.now()): boolean {
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= perWindow) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  return true;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (!v.some((t) => now - t < 15 * 60_000)) hits.delete(k);
}, 60_000).unref();

// ---------- CORS ----------
function corsHeaders(req: IncomingMessage, cfg: Config): Record<string, string> {
  const origin = req.headers.origin;
  if (!origin) return {};
  const list = cfg.settings.allowedOrigins.split(',').map((s) => s.trim()).filter(Boolean);
  if (!list.includes('*') && !list.includes(origin)) return {};
  return {
    'access-control-allow-origin': list.includes('*') ? '*' : origin,
    'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-max-age': '600',
    vary: 'Origin',
  };
}

/** Gọi từ chính domain đang phục vụ API (vd. mini-app sau nginx cùng domain) — không cần CORS. */
function sameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = (TRUST_PROXY && String(req.headers['x-forwarded-host'] ?? '').split(',')[0].trim()) || req.headers.host;
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ---------- người dùng ----------
const currentUser = (req: IncomingMessage) => userFromToken(req.headers.authorization);

function requireUser(req: IncomingMessage): User {
  const u = currentUser(req);
  if (!u) throw new HttpError(401, 'Vui lòng đăng nhập để tiếp tục.');
  return u;
}

function requireAdmin(req: IncomingMessage): User {
  const u = requireUser(req);
  if (u.role !== 'admin') throw new HttpError(403, 'Bạn không có quyền quản trị.');
  return u;
}

/** Hồ sơ dùng cho công cụ: lấy từ tài khoản nếu đã đăng nhập, ngược lại từ dữ liệu client gửi. */
function profilesFor(user: User | null, body: Record<string, unknown>): { profile: Profile | null; profiles: Profile[] } {
  if (user) {
    const d = userData(user.id);
    return { profile: d.profiles.find((p) => p.id === d.activeProfileId) ?? null, profiles: d.profiles };
  }
  return { profile: sanitizeProfile(body.profile), profiles: sanitizeProfiles(body.profiles) };
}

const ADMIN_TOOLS = adminToolsMeta();
const TOOL_META = new Map(ADMIN_TOOLS.tools.map((t) => [t.id, t]));

// ---------- AI ----------
function resolveAi(r: AiRequest, user: User): ResolvedAi {
  const meta = TOOL_META.get(r.tool);
  let context = '';
  if (r.tool === 'hoi-ai') {
    const d = userData(user.id);
    const active = d.profiles.find((p) => p.id === d.activeProfileId);
    context = [profileContext(active, r.withFamily ? d.profiles.filter((p) => p.id !== active?.id) : []), prefsContext(d.prefs)].filter(Boolean).join('\n\n');
  } else if (hasHandler(r.key)) {
    const { profile, profiles } = profilesFor(user, {});
    context = `${todayContext()}\n\n${toolContext(r.key, makeReq(r.q, profile, profiles, r.extra))}`;
  }
  return {
    tool: r.tool,
    group: meta?.group || undefined,
    toolName: meta?.title ?? r.tool,
    context: context.slice(0, MAX_CONTEXT),
    messages: r.messages,
    stream: r.stream,
  };
}

async function handleChat(req: IncomingMessage, res: ServerResponse, cfg: Config, cors: Record<string, string>) {
  const user = requireUser(req);
  if (!allow('chat:' + user.id, cfg.settings.rateLimitPerMin)) throw new HttpError(429, 'Bạn hỏi nhanh quá, vui lòng đợi một chút.');
  let request: ResolvedAi;
  try {
    request = resolveAi(parseRequest(await readJson(req)), user);
  } catch (e) {
    if (e instanceof BadRequest) throw new HttpError(400, e.message);
    throw e;
  }
  const { body, scope, model } = buildProviderBody(cfg, request);
  const started = Date.now();
  const inChars = JSON.stringify(body.messages).length;
  const log = { tool: request.tool, scope, model, inChars, image: hasImage(request.messages), user: user.id };

  const abort = new AbortController();
  res.on('close', () => {
    if (!res.writableFinished) abort.abort();
  });

  let upstream: Response;
  try {
    upstream = await callProvider(cfg, body, abort.signal);
  } catch (e) {
    const status = e instanceof ProviderError ? e.status : 0;
    const detail = e instanceof ProviderError ? e.detail : (e as Error).message;
    addLog({ ...log, at: new Date().toISOString(), ms: Date.now() - started, status: status || 502, outChars: 0, error: detail.slice(0, 300) });
    if (status === 503) throw new HttpError(503, 'Máy chủ AI chưa được cấu hình.');
    if ((e as Error).name === 'TimeoutError') throw new HttpError(504, 'AI phản hồi quá lâu, vui lòng thử lại.');
    throw new HttpError(502, 'Máy chủ AI đang bận, vui lòng thử lại sau.');
  }

  let out = 0;
  try {
    if (request.stream && upstream.headers.get('content-type')?.includes('text/event-stream') && upstream.body) {
      res.writeHead(200, { ...cors, 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache', 'x-accel-buffering': 'no' });
      const decoder = new TextDecoder();
      let buf = '';
      for await (const chunk of upstream.body as unknown as AsyncIterable<Uint8Array>) {
        res.write(chunk);
        buf += decoder.decode(chunk, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop()!;
        for (const l of lines) {
          if (!l.startsWith('data:')) continue;
          try {
            out += (JSON.parse(l.slice(5)).choices?.[0]?.delta?.content ?? '').length;
          } catch { /* [DONE] */ }
        }
      }
      res.end();
    } else {
      const content = contentOf(await upstream.json());
      out = content.length;
      send(res, 200, { choices: [{ message: { role: 'assistant', content } }] }, cors);
    }
    addLog({ ...log, at: new Date().toISOString(), ms: Date.now() - started, status: 200, outChars: out });
  } catch (e) {
    addLog({ ...log, at: new Date().toISOString(), ms: Date.now() - started, status: 499, outChars: out, error: (e as Error).message.slice(0, 200) });
    if (!res.headersSent) throw new HttpError(502, 'Mất kết nối với AI.');
    res.end();
  }
}

// ---------- API công cụ ----------
async function handleTool(req: IncomingMessage, key: string, cors: Record<string, string>, res: ServerResponse) {
  if (!KEY.test(key) || !hasHandler(key)) throw new HttpError(404, 'Công cụ không tồn tại.');
  if (!allow('tool:' + clientIp(req), 240)) throw new HttpError(429, 'Bạn thao tác nhanh quá, vui lòng đợi một chút.');
  const body = await readJson(req);
  const user = currentUser(req);
  const { profile, profiles } = profilesFor(user, body);
  const extra = body.extra && typeof body.extra === 'object' && !Array.isArray(body.extra) ? (body.extra as Record<string, unknown>) : {};
  if (JSON.stringify(extra).length > MAX_CONTEXT) throw new HttpError(400, 'Dữ liệu kèm theo quá lớn.');
  try {
    const data = runTool(key, makeReq(String(body.q ?? '').slice(0, 4000), profile, profiles, extra));
    return send(res, 200, { data }, cors);
  } catch (e) {
    if (e instanceof ToolInputError) throw new HttpError(400, e.message);
    // Lỗi tính toán của engine (ngày không tồn tại…) báo lại cho người dùng.
    if (e instanceof RangeError || e instanceof TypeError) throw e;
    throw new HttpError(422, (e as Error).message || 'Không tính được với dữ liệu này.');
  }
}

function checkBirth(body: Record<string, unknown>) {
  const input = body.input as BirthInput | undefined;
  if (!input || typeof input !== 'object') throw new HttpError(400, 'Thiếu thông tin ngày sinh.');
  try {
    const b = resolveBirth(input);
    return { ok: true, solar: b.solar, lunar: b.lunar };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

function todayInfo() {
  const now = new Date();
  return { lunarYear: currentLunarYear(), date: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`, text: todayContext(now), greeting: greeting(now) };
}

// ---------- tài khoản ----------
async function handleAuth(req: IncomingMessage, res: ServerResponse, route: string, cors: Record<string, string>) {
  const ip = clientIp(req);
  if (route === 'POST /api/auth/register') {
    if (!allow('reg:' + ip, 10, 15 * 60_000)) throw new HttpError(429, 'Đăng ký quá nhiều lần, vui lòng thử lại sau.');
    return send(res, 201, await register(await readJson(req)), cors);
  }
  if (route === 'POST /api/auth/login') {
    const body = await readJson(req);
    // Giới hạn theo (IP, tài khoản) để chống dò mật khẩu, và theo IP để chống dò hàng loạt.
    const who = String(body.identifier ?? '').trim().toLowerCase().slice(0, 120);
    if (!allow(`login:${ip}:${who}`, 10, 15 * 60_000) || !allow('login:' + ip, 60, 15 * 60_000))
      throw new HttpError(429, 'Đăng nhập quá nhiều lần, vui lòng đợi 15 phút.');
    const r = await login(body);
    return send(res, 200, r, cors);
  }
  if (route === 'POST /api/auth/host') {
    if (!allow('host:' + ip, 30, 15 * 60_000)) throw new HttpError(429, 'Thử đăng nhập quá nhiều lần, vui lòng đợi ít phút.');
    const body = await readJson(req);
    try {
      const identity = await verifyHostToken(String(body.token ?? '').trim());
      const r = loginWithHost(identity);
      const d = userData(r.user.id);
      return send(res, 200, { token: r.token, user: r.user, needOnboard: d.profiles.length === 0 }, cors);
    } catch (e) {
      if (e instanceof HostAuthError) throw new HttpError(e.status, e.message);
      throw e;
    }
  }
  if (route === 'POST /api/auth/logout') {
    logout(req.headers.authorization);
    return send(res, 200, { ok: true }, cors);
  }
  const user = requireUser(req);
  if (route === 'GET /api/auth/me') return send(res, 200, { user: publicUser(user) }, cors);
  if (route === 'PATCH /api/auth/me') {
    const b = await readJson(req);
    if (b.name !== undefined) {
      const name = String(b.name).trim().slice(0, 60);
      if (!name) throw new HttpError(400, 'Tên không được để trống.');
      user.name = name;
    }
    if (b.newPassword !== undefined) {
      if (!allow('pw:' + user.id, 5, 15 * 60_000)) throw new HttpError(429, 'Thử quá nhiều lần, vui lòng đợi.');
      await changePassword(user, req.headers.authorization, String(b.oldPassword ?? ''), String(b.newPassword));
    }
    persist();
    return send(res, 200, { user: publicUser(user) }, cors);
  }
  throw new HttpError(404, 'Không tìm thấy.');
}

async function handleMe(req: IncomingMessage, res: ServerResponse, route: string, cors: Record<string, string>) {
  const user = requireUser(req);
  const d = userData(user.id);
  if (route === 'GET /api/me/profiles') return send(res, 200, { profiles: d.profiles, activeId: d.activeProfileId }, cors);
  if (route === 'PUT /api/me/profiles') {
    const b = await readJson(req);
    d.profiles = sanitizeProfiles(b.profiles);
    const active = typeof b.activeId === 'string' ? b.activeId : null;
    d.activeProfileId = d.profiles.some((p) => p.id === active) ? active : null;
    d.updatedAt = new Date().toISOString();
    persist();
    return send(res, 200, { profiles: d.profiles, activeId: d.activeProfileId }, cors);
  }
  const save = () => {
    d.updatedAt = new Date().toISOString();
    persist();
  };
  if (route === 'POST /api/me/onboard') {
    const b = await readJson(req);
    try {
      completeOnboard(d, b);
    } catch (e) {
      if (e instanceof OnboardError) throw new HttpError(400, e.message);
      throw e;
    }
    save();
    return send(res, 200, { profiles: d.profiles, activeId: d.activeProfileId }, cors);
  }
  if (route === 'GET /api/me/home') return send(res, 200, { ...homeTools(d), today: todayState(d) }, cors);
  if (route === 'PUT /api/me/home-tools') {
    const b = await readJson(req);
    try {
      setHomeTools(d, b.tools ?? null);
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    save();
    return send(res, 200, homeTools(d), cors);
  }
  if (route === 'POST /api/me/usage') {
    const b = await readJson(req);
    if (!allow('usage:' + user.id, 120)) return send(res, 200, { ok: false }, cors);
    const ok = recordUsage(d, b.tool);
    if (ok) save();
    return send(res, 200, { ok }, cors);
  }
  if (route === 'PUT /api/me/feedback') {
    const b = await readJson(req);
    try {
      setFeedback(d, b.date, b.answer ?? null);
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    save();
    return send(res, 200, { ok: true, today: todayState(d) }, cors);
  }
  if (route === 'GET /api/me/tong-ket') {
    const m = new URL(req.url ?? '/', 'http://x').searchParams.get('m');
    return send(res, 200, tongKet(d, d.profiles.find((p) => p.id === d.activeProfileId) ?? null, m), cors);
  }
  if (route === 'GET /api/me/chat') return send(res, 200, { messages: d.chat }, cors);
  if (route === 'PUT /api/me/chat') {
    const b = await readJson(req);
    const msgs = Array.isArray(b.messages) ? b.messages : [];
    d.chat = msgs
      .slice(-40)
      .filter((m): m is Msg => !!m && typeof m === 'object' && ((m as Msg).role === 'user' || (m as Msg).role === 'assistant'))
      .map((m) => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content.slice(0, 20000) : m.content.filter((p) => p?.type === 'text').map((p) => ({ type: 'text' as const, text: String((p as { text: unknown }).text).slice(0, 20000) })),
      }));
    d.updatedAt = new Date().toISOString();
    persist();
    return send(res, 200, { ok: true }, cors);
  }
  throw new HttpError(404, 'Không tìm thấy.');
}

// ---------- quản trị ----------
function publicConfig(cfg: Config) {
  const { apiKey, ...rest } = cfg.settings;
  return {
    settings: { ...rest, apiKey: maskKey(apiKey), hasKey: !!apiKey },
    prompts: cfg.prompts,
    defaults: { global: DEFAULT_GLOBAL, scopes: DEFAULT_SCOPES },
    updatedAt: cfg.updatedAt,
  };
}

const num = (v: unknown, min: number, max: number, name: string) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new HttpError(400, `${name} phải trong khoảng ${min}–${max}.`);
  return n;
};

export function mergeSettings(cur: Settings, patch: Partial<Settings>): Settings {
  const next = { ...cur };
  if (patch.baseUrl !== undefined) {
    const u = String(patch.baseUrl).trim();
    if (!/^https?:\/\/[^\s]+$/.test(u)) throw new HttpError(400, 'URL API không hợp lệ.');
    next.baseUrl = u;
  }
  // Key bị che (hoặc để trống) nghĩa là giữ key cũ.
  if (typeof patch.apiKey === 'string' && patch.apiKey.trim() && patch.apiKey !== maskKey(cur.apiKey)) next.apiKey = patch.apiKey.trim();
  if (patch.model !== undefined) next.model = String(patch.model).trim().slice(0, 100) || cur.model;
  if (patch.visionModel !== undefined) next.visionModel = String(patch.visionModel).trim().slice(0, 100);
  if (patch.temperature !== undefined) next.temperature = num(patch.temperature, 0, 2, 'Temperature');
  if (patch.maxTokens !== undefined) next.maxTokens = Math.round(num(patch.maxTokens, 50, 32000, 'Max tokens'));
  if (patch.timeoutSec !== undefined) next.timeoutSec = Math.round(num(patch.timeoutSec, 5, 600, 'Timeout'));
  if (patch.rateLimitPerMin !== undefined) next.rateLimitPerMin = Math.round(num(patch.rateLimitPerMin, 1, 1000, 'Giới hạn/phút'));
  if (patch.allowedOrigins !== undefined) next.allowedOrigins = String(patch.allowedOrigins).trim() || '*';
  return next;
}

async function handleAdmin(req: IncomingMessage, res: ServerResponse, url: URL, cors: Record<string, string>) {
  const admin = requireAdmin(req);
  const route = `${req.method} ${url.pathname}`;
  const cfg = loadConfig();
  if (route === 'GET /api/admin/config') return send(res, 200, publicConfig(cfg), cors);
  if (route === 'PUT /api/admin/config') {
    const b = (await readJson(req)) as { settings?: Partial<Settings>; prompts?: { global?: string; scopes?: Record<string, string> } };
    const next: Config = { ...cfg, settings: b.settings ? mergeSettings(cfg.settings, b.settings) : cfg.settings, prompts: { ...cfg.prompts } };
    if (b.prompts?.global !== undefined) next.prompts.global = String(b.prompts.global).slice(0, 20000);
    if (b.prompts?.scopes) {
      const scopes: Record<string, string> = {};
      for (const [k, v] of Object.entries(b.prompts.scopes)) {
        if (!/^(default|group:[a-z0-9-]+|tool:[a-z0-9-]+)$/.test(k)) throw new HttpError(400, `Phạm vi không hợp lệ: ${k}`);
        if (typeof v === 'string' && v.trim()) scopes[k] = v.slice(0, 20000);
      }
      if (!scopes.default) scopes.default = DEFAULT_SCOPES.default;
      next.prompts.scopes = scopes;
    }
    return send(res, 200, publicConfig(saveConfig(next)), cors);
  }
  if (route === 'POST /api/admin/test') {
    const b = await readJson(req);
    const tool = String(b.tool ?? 'hoi-ai');
    const meta = TOOL_META.get(tool);
    const request: ResolvedAi = {
      tool: /^[a-z0-9-]{1,60}$/.test(tool) ? tool : 'hoi-ai',
      group: meta?.group || undefined,
      toolName: meta?.title ?? tool,
      context: String(b.context ?? '').slice(0, MAX_CONTEXT),
      messages: [{ role: 'user', content: String(b.question || 'Hãy luận giải chi tiết kết quả trên cho tôi.').slice(0, 4000) }],
      stream: false,
    };
    const { body, scope, model } = buildProviderBody(cfg, request);
    const started = Date.now();
    try {
      const upstream = await callProvider(cfg, body, new AbortController().signal);
      const reply = contentOf(await upstream.json());
      return send(res, 200, { scope, model, system: body.messages[0].content, reply, ms: Date.now() - started }, cors);
    } catch (e) {
      const detail = e instanceof ProviderError ? `HTTP ${e.status}: ${e.detail}` : (e as Error).message;
      return send(res, 200, { scope, model, system: body.messages[0].content, error: detail, ms: Date.now() - started }, cors);
    }
  }
  if (route === 'GET /api/admin/logs') return send(res, 200, { logs: recentLogs(), stats: stats() }, cors);
  if (route === 'GET /api/admin/tools') return send(res, 200, ADMIN_TOOLS, cors);

  // Người dùng
  const db = getDb();
  if (route === 'GET /api/admin/users') {
    const term = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const list = db.users
      .filter((u) => !term || u.identifier.includes(term) || u.name.toLowerCase().includes(term))
      .map((u) => ({ ...publicUser(u), profiles: db.data[u.id]?.profiles.length ?? 0, actions: adminActions(admin, u) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return send(res, 200, { users: list.slice(0, 500), total: db.users.length, admins: db.users.filter((u) => u.role === 'admin').length }, cors);
  }
  const m = url.pathname.match(/^\/api\/admin\/users\/([0-9a-f-]{36})$/);
  if (m) {
    const u = db.users.find((x) => x.id === m[1]);
    if (!u) throw new HttpError(404, 'Không tìm thấy người dùng.');
    const self = u.id === admin.id;
    const can = adminActions(admin, u);
    // Admin thường không được tác động gì lên quản trị cấp cao nhất.
    if (u.superAdmin && !admin.superAdmin) throw new HttpError(403, 'Không thể tác động đến tài khoản quản trị cấp cao nhất.');
    const SUPER_FIXED = 'Tài khoản quản trị cấp cao nhất không thể bị hạ quyền, khóa hay xóa.';
    if (req.method === 'PATCH') {
      const b = await readJson(req);
      if (b.superAdmin !== undefined) throw new HttpError(403, 'Không thể cấp hoặc thu quyền quản trị cấp cao nhất.');
      if (b.role !== undefined) {
        if (b.role !== 'admin' && b.role !== 'user') throw new HttpError(400, 'Vai trò không hợp lệ.');
        if (self && b.role !== 'admin') throw new HttpError(400, 'Không thể tự bỏ quyền quản trị của mình.');
        if (b.role !== u.role) {
          if (!admin.superAdmin) throw new HttpError(403, 'Chỉ quản trị cấp cao nhất mới được cấp hoặc thu quyền quản trị.');
          if (!can.role) throw new HttpError(400, SUPER_FIXED);
        }
      }
      if (b.locked !== undefined) {
        if (self) throw new HttpError(400, 'Không thể tự khóa tài khoản của mình.');
        if (!can.lock) throw new HttpError(400, SUPER_FIXED);
      }
      if (b.password !== undefined && !self && !can.password) throw new HttpError(403, 'Bạn không được đặt lại mật khẩu tài khoản này.');
      // Kiểm tra xong mới ghi, để yêu cầu bị chặn không đổi gì.
      if (b.role !== undefined) u.role = b.role as 'admin' | 'user';
      if (b.locked !== undefined) {
        u.locked = b.locked === true;
        if (u.locked) revokeSessions(u.id);
      }
      if (b.password !== undefined) {
        try {
          await setPassword(u, String(b.password));
        } catch (e) {
          if (e instanceof AuthError) throw new HttpError(e.status, e.message);
          throw e;
        }
      }
      persist();
      return send(res, 200, { user: publicUser(u) }, cors);
    }
    if (req.method === 'DELETE') {
      if (self) throw new HttpError(400, 'Không thể tự xóa tài khoản của mình.');
      if (!can.delete) throw new HttpError(400, SUPER_FIXED);
      db.users = db.users.filter((x) => x.id !== u.id);
      delete db.data[u.id];
      revokeSessions(u.id);
      persist();
      return send(res, 200, { ok: true }, cors);
    }
  }
  throw new HttpError(404, 'Không tìm thấy.');
}

// ---------- máy chủ ----------
export function createApp() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const cfg = loadConfig();
    const cors = corsHeaders(req, cfg);
    const route = `${req.method} ${url.pathname}`;
    try {
      if (!url.pathname.startsWith('/api/')) throw new HttpError(404, 'Không tìm thấy.');
      if (req.method === 'OPTIONS') {
        res.writeHead(204, cors);
        return res.end();
      }
      if (!cors['access-control-allow-origin'] && !sameOrigin(req)) throw new HttpError(403, 'Nguồn gọi không được phép.');

      if (route === 'GET /api/health') return send(res, 200, { ok: true, configured: !!cfg.settings.apiKey }, cors);
      if (route === 'GET /api/today') return send(res, 200, todayInfo(), cors);
      if (route === 'GET /api/catalog') return send(res, 200, { groups: GROUPS, tools: TOOLS, homeDefault: HOME_DEFAULT, related: RELATED }, cors);
      const im = url.pathname.match(/^\/api\/icon\/([a-z0-9-]+)\.svg$/);
      if (im && req.method === 'GET') {
        const svg = (ICONS as Record<string, string>)[im[1]];
        if (!svg) throw new HttpError(404, 'Không có icon này.');
        res.writeHead(200, { ...cors, 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=604800', 'x-content-type-options': 'nosniff' });
        return res.end(svg);
      }
      if (route === 'POST /api/birth/check') return send(res, 200, checkBirth(await readJson(req)), cors);
      if (route === 'GET /api/onboard/options') return send(res, 200, { topics: TOPICS, relationships: RELATIONSHIPS, maxTopics: MAX_TOPICS }, cors);
      if (route === 'POST /api/onboard/preview') return send(res, 200, onboardPreview((await readJson(req)).input), cors);
      if (route === 'POST /api/ai/chat') return await handleChat(req, res, cfg, cors);
      const tm = url.pathname.match(/^\/api\/tool\/([a-z0-9.-]+)$/);
      if (tm && req.method === 'POST') return await handleTool(req, tm[1], cors, res);
      if (url.pathname.startsWith('/api/auth/')) return await handleAuth(req, res, route, cors);
      if (url.pathname.startsWith('/api/me/')) return await handleMe(req, res, route, cors);
      if (url.pathname.startsWith('/api/admin/')) return await handleAdmin(req, res, url, cors);
      throw new HttpError(404, 'Không tìm thấy.');
    } catch (e) {
      const status = e instanceof HttpError || e instanceof AuthError ? e.status : 500;
      if (status === 500) console.error(e);
      if (res.headersSent) return res.end();
      send(res, status, { error: status === 500 ? 'Lỗi máy chủ.' : (e as Error).message }, cors);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => {
    const users = getDb().users.length;
    console.log(`Tử Vi backend: http://localhost:${PORT}  (${users} tài khoản${users ? '' : ' — tài khoản đăng ký đầu tiên sẽ là quản trị viên'})`);
  });
}
