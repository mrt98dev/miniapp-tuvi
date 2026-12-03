import { useState } from 'react';
import { login, register, useAuth } from '../lib/auth';
import { go } from '../lib/nav';
import { useHashQuery } from './ToolShell';

/** Link tới trang đăng nhập, quay lại trang hiện tại sau khi xong. */
export function loginHref(mode: 'login' | 'register' = 'login'): string {
  const next = window.location.hash || '#/';
  const p = new URLSearchParams({ next });
  if (mode === 'register') p.set('m', 'dk');
  return `#/dang-nhap?${p}`;
}

/** Chỉ cho quay lại trang trong app (chống chuyển hướng ra ngoài). */
function safeNext(n: string | null): string {
  return n && /^#\/[^\s]*$/.test(n) && !n.startsWith('#/dang-nhap') ? n : '#/ho-so';
}

export default function LoginPage() {
  const q = useHashQuery();
  const { user } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(q.get('m') === 'dk' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = safeNext(q.get('next'));

  if (user) {
    return (
      <div className="page">
        <section className="card">
          <p>Bạn đang đăng nhập với tài khoản <strong>{user.name}</strong> ({user.identifier}).</p>
          <button className="btn block" onClick={() => go(next)}>Tiếp tục</button>
        </section>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      if (!name.trim()) return setError('Vui lòng nhập tên hiển thị.');
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) return setError('Mật khẩu cần ít nhất 8 ký tự, có cả chữ và số.');
      if (password !== password2) return setError('Mật khẩu nhập lại không khớp.');
    }
    setBusy(true);
    try {
      if (mode === 'login') await login(identifier, password);
      else await register(name.trim(), identifier, password);
      go(next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const switchTo = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
  };

  return (
    <div className="page auth-page">
      <div className="auth-hero">
        <div className="ask-orb" aria-hidden>☯</div>
        <h2>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
        <p className="small muted">Lưu hồ sơ của bạn và người thân, dùng AI luận giải trên mọi thiết bị.</p>
      </div>

      <div className="seg auth-seg" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => switchTo('login')}>Đăng nhập</button>
        <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => switchTo('register')}>Đăng ký</button>
      </div>

      <form className="card form" onSubmit={submit} noValidate>
        {mode === 'register' && (
          <div className="field">
            <label htmlFor="au-name">Tên hiển thị</label>
            <input id="au-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} />
          </div>
        )}
        <div className="field">
          <label htmlFor="au-id">Email hoặc số điện thoại</label>
          <input
            id="au-id"
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            inputMode="email"
            placeholder="ban@email.com hoặc 09xxxxxxxx"
          />
        </div>
        <div className="field">
          <label htmlFor="au-pw">Mật khẩu</label>
          <div className="pw-row">
            <input
              id="au-pw"
              className="input"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            <button type="button" className="btn ghost small" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
              {show ? 'Ẩn' : 'Hiện'}
            </button>
          </div>
          {mode === 'register' && <span className="small muted">Ít nhất 8 ký tự, có cả chữ và số.</span>}
        </div>
        {mode === 'register' && (
          <div className="field">
            <label htmlFor="au-pw2">Nhập lại mật khẩu</label>
            <input id="au-pw2" className="input" type={show ? 'text' : 'password'} value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" />
          </div>
        )}
        {error && <p className="error small" role="alert">{error}</p>}
        <button className="btn gold block" type="submit" disabled={busy}>
          {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
        </button>
        <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>
          {mode === 'login' ? (
            <>Chưa có tài khoản? <button type="button" className="link-btn small" onClick={() => switchTo('register')}>Đăng ký</button></>
          ) : (
            <>Đã có tài khoản? <button type="button" className="link-btn small" onClick={() => switchTo('login')}>Đăng nhập</button></>
          )}
        </p>
      </form>
      <p className="footer-note">Hồ sơ đã lưu trên máy sẽ được chuyển vào tài khoản ở lần đăng nhập đầu tiên.</p>
    </div>
  );
}
