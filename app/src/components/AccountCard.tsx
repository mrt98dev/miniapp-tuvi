import { useState } from 'react';
import { ChevronRight, Settings2 } from 'lucide-react';
import { logout, updateAccount, useAuth } from '../lib/auth';
import { go } from '../lib/nav';
import { loginHref } from './LoginPage';

/** Thẻ tài khoản ở tab Hồ sơ: đăng nhập/đăng ký hoặc thông tin, đổi mật khẩu, đăng xuất. */
export default function AccountCard() {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState<'none' | 'name' | 'pw'>('none');
  const [name, setName] = useState('');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!ready) return null;
  if (!user) {
    return (
      <section className="card account-card">
        <div className="acc-row">
          <span className="acc-avatar" aria-hidden>👤</span>
          <div>
            <strong>Bạn chưa đăng nhập</strong>
            <div className="small muted">Đăng nhập để lưu hồ sơ vào tài khoản và dùng AI luận giải.</div>
          </div>
        </div>
        <div className="acc-actions">
          <a className="btn gold" href={loginHref()}>Đăng nhập</a>
          <a className="btn ghost" href={loginHref('register')}>Đăng ký</a>
        </div>
      </section>
    );
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setBusy(true);
    try {
      if (open === 'name') await updateAccount({ name });
      else await updateAccount({ oldPassword: oldPw, newPassword: newPw });
      setMsg(open === 'name' ? 'Đã đổi tên.' : 'Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất.');
      setOpen('none');
      setOldPw('');
      setNewPw('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card account-card">
      <div className="acc-row">
        <span className="acc-avatar" aria-hidden>{user.name.slice(0, 1).toUpperCase()}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong>{user.name}</strong> {user.role === 'admin' && <span className="badge hot">Quản trị viên</span>}
          <div className="small muted acc-id">{user.via === 'host' ? 'Đăng nhập qua ứng dụng chủ' : user.identifier}</div>
        </div>
      </div>
      {msg && <p className="small good-text">{msg}</p>}
      {user.role === 'admin' && open === 'none' && (
        <button className="menu-row" onClick={() => go('#/quan-tri')}>
          <span className="menu-ic" aria-hidden><Settings2 size={18} /></span>
          <span className="menu-text">
            <strong>Quản trị</strong>
            <span className="small muted">Kết nối AI, prompt, người dùng, nhật ký</span>
          </span>
          <ChevronRight size={18} className="muted" aria-hidden />
        </button>
      )}
      {open !== 'none' ? (
        <form className="form" onSubmit={save}>
          {open === 'name' ? (
            <div className="field">
              <label htmlFor="acc-name">Tên hiển thị</label>
              <input id="acc-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
            </div>
          ) : (
            <>
              <div className="field">
                <label htmlFor="acc-old">Mật khẩu hiện tại</label>
                <input id="acc-old" className="input" type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} autoComplete="current-password" />
              </div>
              <div className="field">
                <label htmlFor="acc-new">Mật khẩu mới</label>
                <input id="acc-new" className="input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" />
                <span className="small muted">Ít nhất 8 ký tự, có cả chữ và số.</span>
              </div>
            </>
          )}
          {error && <p className="error small">{error}</p>}
          <div className="acc-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            <button className="btn ghost" type="button" onClick={() => { setOpen('none'); setError(''); }}>Hủy</button>
          </div>
        </form>
      ) : (
        <div className="acc-actions">
          <button className="btn ghost small" onClick={() => { setName(user.name); setOpen('name'); setMsg(''); }}>Đổi tên</button>
          {user.via !== 'host' && <button className="btn ghost small" onClick={() => { setOpen('pw'); setMsg(''); }}>Đổi mật khẩu</button>}
          <button className="btn ghost small" onClick={() => logout()}>Đăng xuất</button>
        </div>
      )}
    </section>
  );
}
