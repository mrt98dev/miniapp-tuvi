// Menu quản trị (chỉ tài khoản admin): kết nối AI, prompt, thử prompt, nhật ký, người dùng.
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth, type User } from '../../lib/auth';
import { md } from '../AiChat';
import { loginHref } from '../LoginPage';
import './admin.css';

interface Settings {
  baseUrl: string;
  apiKey: string;
  hasKey: boolean;
  model: string;
  visionModel: string;
  temperature: number;
  maxTokens: number;
  timeoutSec: number;
  rateLimitPerMin: number;
  allowedOrigins: string;
}
interface AdminConfig {
  settings: Settings;
  prompts: { global: string; scopes: Record<string, string> };
  defaults: { global: string; scopes: Record<string, string> };
  updatedAt: string;
}
interface ToolsMeta {
  groups: { id: string; title: string }[];
  tools: { id: string; group: string; title: string }[];
}

type TabId = 'ai' | 'prompt' | 'test' | 'logs' | 'users';
const TABS: [TabId, string][] = [
  ['ai', 'Kết nối AI'],
  ['prompt', 'Prompt'],
  ['test', 'Thử prompt'],
  ['logs', 'Nhật ký'],
  ['users', 'Người dùng'],
];

export default function AdminPage() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState<TabId>('ai');
  const [cfg, setCfg] = useState<AdminConfig | null>(null);
  const [meta, setMeta] = useState<ToolsMeta | null>(null);
  const [error, setError] = useState('');
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([api<AdminConfig>('/api/admin/config'), api<ToolsMeta>('/api/admin/tools')])
      .then(([c, t]) => {
        setCfg(c);
        setMeta(t);
      })
      .catch((e: Error) => setError(e.message));
  }, [isAdmin]);

  if (!ready) return <div className="page"><div className="card muted">Đang tải…</div></div>;
  if (!user)
    return (
      <div className="page">
        <div className="card">
          <p>Vui lòng đăng nhập bằng tài khoản quản trị.</p>
          <a className="btn" href={loginHref()}>Đăng nhập</a>
        </div>
      </div>
    );
  if (!isAdmin) return <div className="page"><div className="card error">Tài khoản của bạn không có quyền quản trị.</div></div>;

  return (
    <div className="page admin">
      <div className="adm-tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={'chip' + (tab === id ? ' on' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {error && <div className="card error">{error}</div>}
      {tab === 'users' ? (
        <UsersTab me={user} />
      ) : tab === 'logs' ? (
        <LogsTab />
      ) : !cfg || !meta ? (
        !error && <div className="card muted">Đang tải cấu hình…</div>
      ) : tab === 'ai' ? (
        <AiTab cfg={cfg} onSaved={setCfg} />
      ) : tab === 'prompt' ? (
        <PromptTab cfg={cfg} meta={meta} onSaved={setCfg} />
      ) : (
        <TestTab meta={meta} />
      )}
    </div>
  );
}

// ---------------- Kết nối AI ----------------
function AiTab({ cfg, onSaved }: { cfg: AdminConfig; onSaved: (c: AdminConfig) => void }) {
  const [s, setS] = useState<Settings>(cfg.settings);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    setBusy(true);
    try {
      const { hasKey: _hasKey, ...settings } = s;
      const c = await api<AdminConfig>('/api/admin/config', { method: 'PUT', body: { settings } });
      onSaved(c);
      setS(c.settings);
      setMsg('Đã lưu cấu hình.');
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={save}>
      <p className="small muted" style={{ margin: 0 }}>
        API kiểu OpenAI (<code>/chat/completions</code>). Key chỉ lưu ở backend, mini-app không bao giờ thấy.
        {s.hasKey ? ' Đã có key.' : ' Chưa có key — AI sẽ báo chưa cấu hình.'}
      </p>
      <Field label="Base URL" hint="vd. https://api.openai.com/v1">
        <input className="input" value={s.baseUrl} onChange={(e) => set('baseUrl', e.target.value)} />
      </Field>
      <Field label="API key" hint="Để nguyên phần bị che nếu không đổi">
        <input className="input" value={s.apiKey} onChange={(e) => set('apiKey', e.target.value)} autoComplete="off" spellCheck={false} />
      </Field>
      <div className="row-2">
        <Field label="Model">
          <input className="input" value={s.model} onChange={(e) => set('model', e.target.value)} />
        </Field>
        <Field label="Model đọc ảnh" hint="Trống = dùng model chính">
          <input className="input" value={s.visionModel} onChange={(e) => set('visionModel', e.target.value)} />
        </Field>
      </div>
      <div className="row-2">
        <Field label="Temperature (0–2)">
          <input className="input" type="number" step="0.1" min={0} max={2} value={s.temperature} onChange={(e) => set('temperature', +e.target.value)} />
        </Field>
        <Field label="Max tokens">
          <input className="input" type="number" min={50} max={32000} value={s.maxTokens} onChange={(e) => set('maxTokens', +e.target.value)} />
        </Field>
      </div>
      <div className="row-2">
        <Field label="Timeout (giây)">
          <input className="input" type="number" min={5} max={600} value={s.timeoutSec} onChange={(e) => set('timeoutSec', +e.target.value)} />
        </Field>
        <Field label="Giới hạn câu hỏi/phút/người">
          <input className="input" type="number" min={1} max={1000} value={s.rateLimitPerMin} onChange={(e) => set('rateLimitPerMin', +e.target.value)} />
        </Field>
      </div>
      <Field label="Origin được gọi API" hint="Cách nhau dấu phẩy; * là mọi nơi">
        <input className="input" value={s.allowedOrigins} onChange={(e) => set('allowedOrigins', e.target.value)} />
      </Field>
      {err && <p className="error small">{err}</p>}
      {msg && <p className="small good-text">{msg}</p>}
      <button className="btn block" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu cấu hình'}</button>
      <p className="small muted" style={{ margin: 0 }}>Cập nhật lần cuối: {new Date(cfg.updatedAt).toLocaleString('vi-VN')}</p>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="small muted">{hint}</span>}
    </label>
  );
}

// ---------------- Prompt ----------------
function PromptTab({ cfg, meta, onSaved }: { cfg: AdminConfig; meta: ToolsMeta; onSaved: (c: AdminConfig) => void }) {
  const [global, setGlobal] = useState(cfg.prompts.global);
  const [scopes, setScopes] = useState<Record<string, string>>(cfg.prompts.scopes);
  const [sel, setSel] = useState('default');
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const items = useMemo(() => {
    const list: { key: string; label: string; sub: string }[] = [
      { key: 'global', label: 'Prompt chung (mọi câu hỏi)', sub: '' },
      { key: 'default', label: 'Mặc định cho công cụ', sub: '' },
    ];
    for (const g of meta.groups) list.push({ key: `group:${g.id}`, label: `Nhóm: ${g.title}`, sub: g.id });
    for (const t of meta.tools) list.push({ key: `tool:${t.id}`, label: t.title, sub: t.id });
    const f = filter.trim().toLowerCase();
    return f ? list.filter((i) => i.label.toLowerCase().includes(f) || i.sub.includes(f)) : list;
  }, [meta, filter]);

  // Phạm vi đang dùng khi công cụ/nhóm chưa có prompt riêng.
  const inherited = (key: string): string => {
    if (key.startsWith('tool:')) {
      const t = meta.tools.find((x) => `tool:${x.id}` === key);
      if (t?.group && scopes[`group:${t.group}`]) return `group:${t.group}`;
    }
    return 'default';
  };

  const value = sel === 'global' ? global : scopes[sel] ?? '';
  const setValue = (v: string) => {
    if (sel === 'global') setGlobal(v);
    else setScopes((s) => ({ ...s, [sel]: v }));
  };
  const custom = sel !== 'global' && sel !== 'default' && !!scopes[sel]?.trim();
  const isDefault = sel === 'global' ? global === cfg.defaults.global : scopes[sel] === cfg.defaults.scopes[sel];

  const save = async () => {
    setMsg('');
    setErr('');
    setBusy(true);
    try {
      const c = await api<AdminConfig>('/api/admin/config', { method: 'PUT', body: { prompts: { global, scopes } } });
      onSaved(c);
      setScopes(c.prompts.scopes);
      setMsg('Đã lưu prompt.');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const resetDefault = () => {
    if (sel === 'global') setGlobal(cfg.defaults.global);
    else if (cfg.defaults.scopes[sel]) setScopes((s) => ({ ...s, [sel]: cfg.defaults.scopes[sel] }));
    else
      setScopes((s) => {
        const n = { ...s };
        delete n[sel];
        return n;
      });
  };

  return (
    <div className="adm-prompt">
      <section className="card">
        <input className="input" placeholder="Tìm công cụ / nhóm…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <div className="adm-scope-list">
          {items.map((i) => (
            <button key={i.key} className={'adm-scope' + (sel === i.key ? ' on' : '')} onClick={() => setSel(i.key)}>
              <span>{i.label}</span>
              {i.key !== 'global' && scopes[i.key]?.trim() && i.key !== 'default' && <span className="badge ai">riêng</span>}
            </button>
          ))}
        </div>
      </section>
      <section className="card form">
        <strong>{items.find((i) => i.key === sel)?.label ?? sel}</strong>
        {sel !== 'global' && sel !== 'default' && !custom && (
          <p className="small muted" style={{ margin: 0 }}>
            Chưa có prompt riêng — đang dùng <code>{inherited(sel)}</code>. Nhập nội dung để ghi đè.
          </p>
        )}
        <p className="small muted" style={{ margin: 0 }}>
          Biến: <code>{'{{toolName}}'}</code> <code>{'{{context}}'}</code> (kết quả backend tính) <code>{'{{today}}'}</code>
        </p>
        <textarea className="input adm-textarea" value={value} onChange={(e) => setValue(e.target.value)} placeholder={sel === 'global' ? '' : scopes[inherited(sel)]} />
        {err && <p className="error small">{err}</p>}
        {msg && <p className="small good-text">{msg}</p>}
        <div className="acc-actions">
          <button className="btn" onClick={save} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu tất cả prompt'}</button>
          {!isDefault && <button className="btn ghost" onClick={resetDefault}>{cfg.defaults.scopes[sel] || sel === 'global' ? 'Về mặc định' : 'Xóa prompt riêng'}</button>}
        </div>
      </section>
    </div>
  );
}

// ---------------- Thử prompt ----------------
function TestTab({ meta }: { meta: ToolsMeta }) {
  const [tool, setTool] = useState('hoi-ai');
  const [context, setContext] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ scope: string; model: string; system: string; reply?: string; error?: string; ms: number } | null>(null);
  const [err, setErr] = useState('');

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setRes(null);
    try {
      setRes(await api('/api/admin/test', { body: { tool, context, question } }));
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form className="card form" onSubmit={run}>
        <Field label="Công cụ">
          <select className="input" value={tool} onChange={(e) => setTool(e.target.value)}>
            {meta.tools.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </Field>
        <Field label="Ngữ cảnh mẫu ({{context}})" hint="Khi chạy thật, backend tự tính kết quả công cụ để điền vào đây">
          <textarea className="input" rows={5} value={context} onChange={(e) => setContext(e.target.value)} placeholder="vd. Nhật chủ Giáp Mộc, thân vượng…" />
        </Field>
        <Field label="Câu hỏi">
          <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Hãy luận giải chi tiết kết quả trên cho tôi." />
        </Field>
        {err && <p className="error small">{err}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Đang hỏi AI…' : 'Chạy thử'}</button>
      </form>
      {res && (
        <section className="card">
          <p className="small muted" style={{ marginTop: 0 }}>
            Phạm vi: <code>{res.scope}</code> · Model: <code>{res.model}</code> · {res.ms} ms
          </p>
          <details>
            <summary className="small">System prompt đã gửi</summary>
            <pre className="adm-pre">{res.system}</pre>
          </details>
          {res.error ? <p className="error small">{res.error}</p> : <div className="ai-md" dangerouslySetInnerHTML={{ __html: md(res.reply ?? '') }} />}
        </section>
      )}
    </>
  );
}

// ---------------- Nhật ký ----------------
interface LogEntry {
  at: string;
  tool: string;
  scope: string;
  model: string;
  ms: number;
  status: number;
  inChars: number;
  outChars: number;
  image: boolean;
  error?: string;
  user?: string;
}

function LogsTab() {
  const [data, setData] = useState<{ logs: LogEntry[]; stats: { today: number; errors: number; byTool: Record<string, number> } } | null>(null);
  const [err, setErr] = useState('');
  const load = () => api<typeof data>('/api/admin/logs').then(setData).catch((e: Error) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);

  if (err) return <div className="card error">{err}</div>;
  if (!data) return <div className="card muted">Đang tải…</div>;
  const top = Object.entries(data.stats.byTool).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <>
      <section className="card">
        <div className="adm-stats">
          <div><div className="stat-value">{data.stats.today}</div><span className="small muted">lượt hỏi hôm nay</span></div>
          <div><div className="stat-value">{data.stats.errors}</div><span className="small muted">lỗi hôm nay</span></div>
        </div>
        {top.length > 0 && <p className="small muted">Nhiều nhất: {top.map(([t, n]) => `${t} (${n})`).join(', ')}</p>}
        <button className="link-btn small" onClick={load}>Tải lại</button>
      </section>
      <section className="card">
        <p className="small muted" style={{ marginTop: 0 }}>Chỉ lưu số liệu, không lưu nội dung câu hỏi hay ảnh.</p>
        <div className="table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th>Lúc</th><th>Công cụ</th><th>Phạm vi</th><th>Model</th><th>ms</th><th>TT</th><th>Vào/ra</th></tr>
            </thead>
            <tbody>
              {data.logs.map((l, i) => (
                <tr key={i} className={l.status >= 400 ? 'bad' : ''} title={l.error}>
                  <td>{new Date(l.at).toLocaleString('vi-VN', { hour12: false })}</td>
                  <td>{l.tool}{l.image ? ' 🖼' : ''}</td>
                  <td>{l.scope}</td>
                  <td>{l.model}</td>
                  <td>{l.ms}</td>
                  <td>{l.status}</td>
                  <td>{l.inChars}/{l.outChars}</td>
                </tr>
              ))}
              {data.logs.length === 0 && (
                <tr><td colSpan={7} className="muted">Chưa có lượt hỏi nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

// ---------------- Người dùng ----------------
interface AdminUser extends User {
  profiles: number;
  /** Backend quyết định người đang xem được làm gì với tài khoản này. */
  actions: { role: boolean; lock: boolean; password: boolean; delete: boolean };
}

function UsersTab({ me }: { me: User }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState<{ users: AdminUser[]; total: number; admins: number } | null>(null);
  const [err, setErr] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = (term = q) =>
    api<NonNullable<typeof data>>(`/api/admin/users${term ? `?q=${encodeURIComponent(term)}` : ''}`)
      .then(setData)
      .catch((e: Error) => setErr(e.message));
  useEffect(() => {
    load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (u: AdminUser, body: Record<string, unknown> | null, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setErr('');
    setBusyId(u.id);
    try {
      if (body) await api(`/api/admin/users/${u.id}`, { method: 'PATCH', body });
      else await api(`/api/admin/users/${u.id}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusyId('');
    }
  };

  const resetPw = (u: AdminUser) => {
    const pw = window.prompt(`Mật khẩu mới cho ${u.identifier} (≥ 8 ký tự, có chữ và số):`);
    if (pw) act(u, { password: pw });
  };

  return (
    <>
      <form
        className="card adm-search"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <input className="input" placeholder="Tìm theo tên, email, số điện thoại…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn">Tìm</button>
      </form>
      {err && <div className="card error">{err}</div>}
      {data && (
        <p className="small muted" style={{ margin: '0 4px' }}>
          {data.total} tài khoản · {data.admins} quản trị viên
        </p>
      )}
      <div className="adm-users">
        {data?.users.map((u) => (
          <section key={u.id} className={'card adm-user' + (u.locked ? ' locked' : '')}>
            <div className="acc-row">
              <span className="acc-avatar" aria-hidden>{u.name.slice(0, 1).toUpperCase()}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{u.name}</strong>{' '}
                {u.superAdmin ? <span className="badge hot">Quản trị cấp cao nhất</span> : u.role === 'admin' && <span className="badge hot">Quản trị</span>}{' '}
                {u.locked && <span className="badge">Đã khóa</span>}
                <div className="small muted acc-id">{u.identifier}</div>
                <div className="small muted">
                  Tạo {new Date(u.createdAt).toLocaleDateString('vi-VN')} · {u.profiles} hồ sơ
                  {u.lastLoginAt && ` · vào lần cuối ${new Date(u.lastLoginAt).toLocaleString('vi-VN', { hour12: false })}`}
                </div>
              </div>
            </div>
            {u.id === me.id ? (
              <p className="small muted" style={{ margin: 0 }}>Đây là tài khoản của bạn.</p>
            ) : Object.values(u.actions).some(Boolean) ? (
              <div className="acc-actions">
                {u.actions.role && (
                  <button className="btn ghost small" disabled={busyId === u.id} onClick={() => act(u, { role: u.role === 'admin' ? 'user' : 'admin' }, u.role === 'admin' ? `Bỏ quyền quản trị của ${u.name}?` : `Cấp quyền quản trị cho ${u.name}?`)}>
                    {u.role === 'admin' ? 'Bỏ quyền QT' : 'Cấp quyền QT'}
                  </button>
                )}
                {u.actions.lock && (
                  <button className="btn ghost small" disabled={busyId === u.id} onClick={() => act(u, { locked: !u.locked }, u.locked ? undefined : `Khóa tài khoản ${u.name}? Người này sẽ bị đăng xuất.`)}>
                    {u.locked ? 'Mở khóa' : 'Khóa'}
                  </button>
                )}
                {u.actions.password && <button className="btn ghost small" disabled={busyId === u.id} onClick={() => resetPw(u)}>Đặt lại mật khẩu</button>}
                {u.actions.delete && (
                  <button className="btn ghost small danger" disabled={busyId === u.id} onClick={() => act(u, null, `Xóa vĩnh viễn tài khoản ${u.name} cùng toàn bộ hồ sơ? Không thể hoàn tác.`)}>
                    Xóa
                  </button>
                )}
              </div>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>
                {u.superAdmin ? 'Chỉ quản trị cấp cao nhất mới quản lý được tài khoản này.' : 'Bạn không có quyền thao tác với tài khoản này.'}
              </p>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
