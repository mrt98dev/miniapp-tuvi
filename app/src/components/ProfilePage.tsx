import { useState } from 'react';
import {
  listProfiles, saveProfile, deleteProfile, getActiveProfileId,
  setActiveProfileId, uid, type Profile,
} from '../lib/profiles';
import { CHI, GIO_LABELS } from '../lib/labels';
import { api } from '../lib/api';
import { profileToBirthInput } from '../lib/profiles';
import AccountCard from './AccountCard';

const RELATIONS = ['Bản thân', 'Vợ/Chồng', 'Con', 'Bố', 'Mẹ', 'Anh/Chị/Em', 'Bạn bè', 'Khác'];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function ProfileForm({ initial, onSave, onCancel }: {
  initial?: Profile;
  onSave: (p: Profile) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [gender, setGender] = useState<'nam' | 'nu'>(initial?.gender ?? 'nam');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>(initial?.calendar ?? 'solar');
  const [day, setDay] = useState(initial?.day ?? 1);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [year, setYear] = useState(initial?.year ?? 1995);
  const [leap, setLeap] = useState(initial?.leapMonth ?? false);
  // Chỉ chọn theo 12 canh giờ; hồ sơ cũ có giờ đồng hồ được đổi sang canh giờ tương ứng. -1 = không rõ.
  const [hourChi, setHourChi] = useState(
    initial?.hourChi ?? (initial?.hour !== undefined ? Math.floor((initial.hour + 1) / 2) % 12 : -1),
  );
  const [relation, setRelation] = useState(initial?.relation ?? 'Bản thân');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Vui lòng nhập họ tên.');
    const p: Profile = {
      id: initial?.id ?? uid(),
      name: name.trim(),
      gender, calendar, day, month, year,
      leapMonth: calendar === 'lunar' && leap ? true : undefined,
      relation,
      createdAt: initial?.createdAt ?? Date.now(),
    };
    if (hourChi >= 0) p.hourChi = hourChi;
    setBusy(true);
    try {
      const r = await api<{ ok: boolean; error?: string }>('/api/birth/check', { body: { input: profileToBirthInput(p) } });
      if (!r.ok) return setError(r.error ?? 'Ngày sinh không hợp lệ.');
    } catch (err) {
      return setError((err as Error).message);
    } finally {
      setBusy(false);
    }
    onSave(p);
  };

  const seg = <T extends string>(value: T, set: (v: T) => void, opts: [T, string][]) => (
    <div className="seg" role="radiogroup">
      {opts.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => set(v)}>{l}</button>
      ))}
    </div>
  );

  return (
    <form className="card form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="prf-name">Họ và tên</label>
        <input id="prf-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Văn A" autoComplete="name" required />
      </div>
      <div className="field">
        <span className="label">Quan hệ</span>
        <select className="select" value={relation} onChange={(e) => setRelation(e.target.value)}>
          {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div className="field">
        <span className="label">Giới tính</span>
        {seg(gender, setGender, [['nam', 'Nam'], ['nu', 'Nữ']])}
      </div>
      <div className="field">
        <span className="label">Ngày sinh</span>
        {seg(calendar, setCalendar, [['solar', 'Dương lịch'], ['lunar', 'Âm lịch']])}
        <div className="row">
          <select className="select" value={day} onChange={(e) => setDay(+e.target.value)}>
            {range(1, calendar === 'lunar' ? 30 : 31).map((d) => <option key={d} value={d}>Ngày {d}</option>)}
          </select>
          <select className="select" value={month} onChange={(e) => setMonth(+e.target.value)}>
            {range(1, 12).map((m) => <option key={m} value={m}>Tháng {m}</option>)}
          </select>
          <select className="select" value={year} onChange={(e) => setYear(+e.target.value)}>
            {range(1900, 2100).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        {calendar === 'lunar' && (
          <label className="check"><input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> Tháng nhuận</label>
        )}
      </div>
      <div className="field">
        <span className="label">Giờ sinh</span>
        <select className="select" aria-label="Giờ sinh" value={hourChi} onChange={(e) => setHourChi(+e.target.value)}>
          {GIO_LABELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
          <option value={-1}>Không rõ giờ sinh</option>
        </select>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn block" type="submit" disabled={busy}>{initial ? 'Cập nhật' : 'Thêm'}</button>
        <button className="btn ghost block" type="button" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const [profiles, setProfiles] = useState(listProfiles);
  const [activeId, setActiveId] = useState(getActiveProfileId);
  const [editing, setEditing] = useState<Profile | 'new' | null>(null);
  const [, forceUpdate] = useState(0);

  const refresh = () => {
    setProfiles(listProfiles());
    setActiveId(getActiveProfileId());
    forceUpdate((n) => n + 1);
  };

  const handleSave = (p: Profile) => {
    saveProfile(p);
    if (!activeId || profiles.length === 0) setActiveProfileId(p.id);
    setEditing(null);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteProfile(id);
    refresh();
  };

  const handleActivate = (id: string) => {
    setActiveProfileId(id);
    setActiveId(id);
  };

  const self = profiles.filter((p) => p.relation === 'Bản thân');
  const others = profiles.filter((p) => p.relation !== 'Bản thân');

  return (
    <div className="page">
      {!editing && <AccountCard />}
      {editing ? (
        <ProfileForm
          initial={editing === 'new' ? undefined : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <>
          {profiles.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
              <p>Thêm hồ sơ để sử dụng nhanh ở mọi công cụ.</p>
              <button className="btn gold" onClick={() => setEditing('new')}>Thêm hồ sơ đầu tiên</button>
            </div>
          )}

          {self.length > 0 && (
            <>
              <h2 style={{ fontSize: 16, margin: 0 }}>Bản thân</h2>
              <div className="profile-list">
                {self.map((p) => (
                  <ProfileCard
                    key={p.id}
                    profile={p}
                    active={p.id === activeId}
                    onActivate={() => handleActivate(p.id)}
                    onEdit={() => setEditing(p)}
                    onDelete={() => handleDelete(p.id)}
                  />
                ))}
              </div>
            </>
          )}

          {others.length > 0 && (
            <>
              <h2 style={{ fontSize: 16, margin: 0 }}>Người thân</h2>
              <div className="profile-list">
                {others.map((p) => (
                  <ProfileCard
                    key={p.id}
                    profile={p}
                    active={p.id === activeId}
                    onActivate={() => handleActivate(p.id)}
                    onEdit={() => setEditing(p)}
                    onDelete={() => handleDelete(p.id)}
                  />
                ))}
              </div>
            </>
          )}

          {profiles.length > 0 && (
            <button className="btn ghost block" onClick={() => setEditing('new')}>+ Thêm người thân</button>
          )}
        </>
      )}
    </div>
  );
}

function ProfileCard({ profile: p, active, onActivate, onEdit, onDelete }: {
  profile: Profile;
  active: boolean;
  onActivate: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const dateStr = `${p.day}/${p.month}/${p.year}${p.calendar === 'lunar' ? ' (ÂL)' : ''}`;
  const hourStr = p.hour !== undefined
    ? `, ${String(p.hour).padStart(2, '0')}:${String(p.minute ?? 0).padStart(2, '0')}`
    : p.hourChi !== undefined ? `, giờ ${CHI[p.hourChi]}` : '';

  return (
    <div className={`profile-card${active ? ' active' : ''}`} onClick={onActivate} role="button" tabIndex={0}>
      <div className="p-info">
        <div className="p-name">{p.name}</div>
        <div className="p-detail">{p.gender === 'nam' ? 'Nam' : 'Nữ'} · {dateStr}{hourStr}</div>
      </div>
      {p.relation && p.relation !== 'Bản thân' && <span className="p-rel">{p.relation}</span>}
      {active && <span className="badge hot">Đang dùng</span>}
      <div className="profile-actions">
        <button className="btn ghost small" style={{ padding: '4px 10px' }} onClick={(e) => { e.stopPropagation(); onEdit(); }}>Sửa</button>
        <button className="btn ghost small" style={{ padding: '4px 10px', color: 'var(--bad)' }} onClick={(e) => { e.stopPropagation(); onDelete(); }}>Xóa</button>
      </div>
    </div>
  );
}
