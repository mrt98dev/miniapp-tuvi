// Luồng chào mừng 4 bước (như trang gốc): ngày sinh → giờ sinh → quan tâm → xác nhận.
// Thẻ "Hồ sơ của bạn" (tuổi, mệnh, số chủ đạo, cung phi) do backend tính; hoàn tất thì lưu hồ sơ "Bản thân".
import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import type { preview as previewFn, TOPICS } from '@be/onboard';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { GIO_LABELS } from '../lib/labels';
import { go } from '../lib/nav';
import { pullProfiles, saveProfile, setActiveProfileId, uid } from '../lib/profiles';

type Preview = ReturnType<typeof previewFn>;
type Opt = (typeof TOPICS)[number];
interface Options { topics: Opt[]; relationships: Opt[]; maxTopics: number }

const STEPS = ['Ngày sinh', 'Giờ sinh', 'Quan tâm', 'Xác nhận'];
const LATER_KEY = 'tuvi_onboard_later';
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1929 }, (_, i) => THIS_YEAR - i);

/** "Để sau": chỉ bỏ qua trong phiên này (như trang gốc). */
export const onboardLater = () => {
  try {
    return sessionStorage.getItem(LATER_KEY) === '1';
  } catch {
    return false;
  }
};

interface Form {
  name: string;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  year: number;
  leap: boolean;
  gender: 'nam' | 'nu' | null;
  /** undefined = chưa chọn, null = không nhớ. */
  hourChi: number | null | undefined;
  topics: string[];
  relationship: string | null;
  hasChildren: boolean;
  consent: boolean;
}

export default function Onboarding() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>({
    name: user?.name && user.name !== 'Bạn' ? user.name : '',
    calendar: 'solar', day: 0, month: 0, year: 0, leap: false, gender: null,
    hourChi: undefined, topics: [], relationship: null, hasChildren: false, consent: false,
  });
  const [opts, setOpts] = useState<Options | null>(null);
  const [pv, setPv] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Form>) => {
    setError('');
    setF((x) => ({ ...x, ...p }));
  };
  const name = f.name.trim();

  useEffect(() => {
    api<Options>('/api/onboard/options').then(setOpts).catch(() => undefined);
  }, []);

  // Xem trước hồ sơ khi đủ ngày sinh + giới tính.
  useEffect(() => {
    if (!f.day || !f.month || !f.year || !f.gender) return setPv(null);
    const input = { calendar: f.calendar, day: f.day, month: f.month, year: f.year, leapMonth: f.leap, gender: f.gender };
    const ctl = new AbortController();
    const t = setTimeout(() => {
      api<Preview>('/api/onboard/preview', { body: { input }, signal: ctl.signal }).then(setPv).catch(() => undefined);
    }, 200);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [f.calendar, f.day, f.month, f.year, f.leap, f.gender]);

  const later = () => {
    try {
      sessionStorage.setItem(LATER_KEY, '1');
    } catch { /* bỏ qua */ }
    go('#/');
  };

  const finish = async () => {
    if (!f.consent) return setError('Bạn tick đồng ý lưu ngày giờ sinh để hoàn tất nhé.');
    const profile = {
      name, gender: f.gender!, calendar: f.calendar, day: f.day, month: f.month, year: f.year,
      ...(f.calendar === 'lunar' && f.leap ? { leapMonth: true } : {}),
      ...(typeof f.hourChi === 'number' ? { hourChi: f.hourChi } : {}),
    };
    setBusy(true);
    try {
      if (user) {
        await api('/api/me/onboard', { body: { profile, topics: f.topics, relationship: f.relationship, hasChildren: f.hasChildren, consent: true } });
        await pullProfiles(false);
      } else {
        // Chưa đăng nhập: lưu hồ sơ trên máy.
        const p = { ...profile, id: uid(), relation: 'Bản thân', createdAt: Date.now() };
        saveProfile(p);
        setActiveProfileId(p.id);
      }
      go('#/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 0) {
      if (name.length < 2) return setError('Bạn cho tôi biết tên gọi nhé.');
      if (!f.day || !f.month || !f.year) return setError('Bạn chọn đủ ngày, tháng, năm sinh nhé.');
      if (!f.gender) return setError('Bạn chọn giới tính nhé.');
      if (pv && !pv.ok) return setError(pv.error || 'Ngày sinh này không có thật, bạn xem lại nhé.');
      if (!pv) return setError('Đang kiểm tra ngày sinh, bạn đợi một chút nhé.');
    }
    if (step === 1 && f.hourChi === undefined) return setError('Bạn chọn giờ sinh, hoặc "Tôi không nhớ giờ sinh" nhé.');
    if (step < 3) {
      setError('');
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else finish();
  };

  const ok = pv?.ok ? pv : null;
  const max = opts?.maxTopics ?? 3;
  const topicLabels = (opts?.topics ?? []).filter((t) => f.topics.includes(t.key)).map((t) => t.label);
  const hourLabel = typeof f.hourChi === 'number' ? GIO_LABELS[f.hourChi].split(' ')[0] : '';

  return (
    <div className="page onb">
      <div className="onb-top">
        <span className="small muted">{user ? `Xin chào${user.name && user.name !== 'Bạn' ? ', ' + user.name : ''}` : 'Chưa đăng nhập'}</span>
        <button type="button" className="link-btn" onClick={later}>Để sau</button>
      </div>

      <aside className="onb-card" aria-live="polite">
        <div className="onb-kicker">Hồ sơ của bạn</div>
        <h2>{name || 'Bạn'}</h2>
        <p className="onb-sub">
          {ok ? `Sinh ${ok.solar}${f.calendar === 'lunar' ? ` (âm lịch ${ok.lunar})` : ''}${f.gender ? ` · ${f.gender === 'nam' ? 'Nam' : 'Nữ'}` : ''}` : 'Chọn ngày sinh để xem hồ sơ'}
        </p>
        <div className="onb-facts">
          {([['Tuổi', ok?.canChi], ['Mệnh', ok?.napAm], ['Số chủ đạo', ok?.lifePath], ['Cung phi', ok?.cungPhi]] as const).map(([k, v]) => (
            <div key={k} className={v !== undefined ? 'on' : ''}>
              <small>{k}</small>
              <b>{v ?? '—'}</b>
            </div>
          ))}
        </div>
      </aside>

      <form className="card onb-form" onSubmit={next} noValidate>
        <div className="onb-prog" aria-label={`Bước ${step + 1} trên 4`}>
          {STEPS.map((s, i) => <span key={s} className={i < step ? 'done' : i === step ? 'on' : ''}>{s}</span>)}
        </div>

        {step === 0 && (
          <>
            <h1>{name ? `Chào ${name}, làm quen chút nhé` : 'Làm quen chút nhé'}</h1>
            <p className="onb-lead">Bốn câu hỏi, chưa tới một phút. AI cần chúng để xem cho riêng bạn, và bạn không phải nhập lại ở từng công cụ.</p>
            <div className="field">
              <label htmlFor="onb-name">Tên gọi <span className="req">*</span></label>
              <input id="onb-name" className="input" value={f.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} placeholder="Bạn muốn được gọi là gì?" autoComplete="nickname" />
              <span className="hint">AI sẽ gọi bạn bằng tên này.</span>
            </div>
            <div className="field">
              <span className="label">Ngày sinh <span className="req">*</span></span>
              <div className="seg" role="radiogroup">
                {(['solar', 'lunar'] as const).map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={f.calendar === c} className={f.calendar === c ? 'on' : ''} onClick={() => set({ calendar: c, leap: c === 'lunar' && f.leap })}>
                    {c === 'solar' ? 'Dương lịch' : 'Âm lịch'}
                  </button>
                ))}
              </div>
              <div className="row">
                <select className="select" aria-label="Ngày" value={f.day} onChange={(e) => set({ day: +e.target.value })}>
                  <option value={0}>Ngày</option>
                  {DAYS.slice(0, f.calendar === 'lunar' ? 30 : 31).map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select className="select" aria-label="Tháng" value={f.month} onChange={(e) => set({ month: +e.target.value })}>
                  <option value={0}>Tháng</option>
                  {DAYS.slice(0, 12).map((m) => <option key={m} value={m}>T{m}</option>)}
                </select>
                <select className="select" aria-label="Năm" value={f.year} onChange={(e) => set({ year: +e.target.value })}>
                  <option value={0}>Năm</option>
                  {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              {f.calendar === 'lunar' && (
                <label className="check"><input type="checkbox" checked={f.leap} onChange={(e) => set({ leap: e.target.checked })} /> Tháng nhuận</label>
              )}
            </div>
            <div className="field">
              <span className="label">Giới tính <span className="req">*</span></span>
              <div className="seg" role="radiogroup">
                {(['nam', 'nu'] as const).map((g) => (
                  <button key={g} type="button" role="radio" aria-checked={f.gender === g} className={f.gender === g ? 'on' : ''} onClick={() => set({ gender: g })}>
                    {g === 'nam' ? 'Nam' : 'Nữ'}
                  </button>
                ))}
              </div>
              <span className="hint">Lá số tử vi và cung phi tính khác nhau cho nam và nữ.</span>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1>Bạn sinh vào giờ nào?</h1>
            <p className="onb-lead">Giờ sinh giúp lập lá số tử vi và bát tự đầy đủ. Không nhớ cũng không sao: thần số học, tarot, xem ngày vẫn dùng bình thường.</p>
            <div className="onb-hours">
              {GIO_LABELS.map((l, i) => {
                const chi = l.split(' ')[0];
                return (
                  <button key={l} type="button" className="onb-opt" aria-label={l} aria-pressed={f.hourChi === i} onClick={() => set({ hourChi: i })}>
                    {chi}
                    <small>{(2 * i + 23) % 24}h – {(2 * i + 1) % 24}h</small>
                  </button>
                );
              })}
              <button type="button" className="onb-opt wide" aria-pressed={f.hourChi === null} onClick={() => set({ hourChi: null })}>Tôi không nhớ giờ sinh</button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1>Dạo này bạn bận lòng chuyện gì?</h1>
            <p className="onb-lead">Chọn tối đa {max}. AI sẽ ưu tiên những chủ đề này khi trả lời bạn.</p>
            <div className="onb-topics">
              {opts?.topics.map((t) => {
                const on = f.topics.includes(t.key);
                return (
                  <button key={t.key} type="button" className="onb-opt" aria-pressed={on} disabled={!on && f.topics.length >= max}
                    onClick={() => set({ topics: on ? f.topics.filter((x) => x !== t.key) : [...f.topics, t.key] })}>
                    {t.label}
                  </button>
                );
              })}
            </div>
            <p className="hint">Đã chọn {f.topics.length}/{max}.</p>
            <div className="field" style={{ marginTop: 14 }}>
              <span className="label" id="onb-tt">Tình trạng của bạn (không bắt buộc)</span>
              <div className="onb-topics" role="group" aria-labelledby="onb-tt">
                {opts?.relationships.map((r) => (
                  <button key={r.key} type="button" className="onb-opt" aria-pressed={f.relationship === r.key} onClick={() => set({ relationship: f.relationship === r.key ? null : r.key })}>
                    {r.label}
                  </button>
                ))}
              </div>
              <label className="check"><input type="checkbox" checked={f.hasChildren} onChange={(e) => set({ hasChildren: e.target.checked })} /> Đã có con</label>
              <span className="hint">Để AI gợi câu hỏi đúng hoàn cảnh của bạn.</span>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1>Sẵn sàng rồi!</h1>
            <p className="onb-lead">Kiểm tra lại các mục đã mở khóa. Bạn sửa được hồ sơ bất cứ lúc nào ở tab Hồ sơ.</p>
            <ul className="onb-unlock">
              <Unlock ok={!!ok} title="Thần số học, tử vi con giáp, xem ngày hợp tuổi" note={ok ? `Tuổi ${ok.canChi}` : 'Cần ngày sinh và giới tính'} />
              <Unlock ok={typeof f.hourChi === 'number'} title="Lá số tử vi và bát tự" note={typeof f.hourChi === 'number' ? `Giờ ${hourLabel}` : 'Bổ sung giờ sinh ở tab Hồ sơ khi bạn biết'} />
              <Unlock ok={f.topics.length > 0} title="AI trả lời theo chủ đề của bạn" note={topicLabels.length ? topicLabels.join(', ') : 'Chưa chọn chủ đề'} />
              <Unlock ok title="Vận 7 ngày và Tổng kết tháng theo tuổi" note={user ? 'Lưu vào tài khoản' : 'Lưu trên máy này'} />
            </ul>
            <label className="check onb-consent">
              <input type="checkbox" checked={f.consent} onChange={(e) => set({ consent: e.target.checked })} />
              <span>Tôi đồng ý để ứng dụng lưu ngày giờ sinh nhằm luận giải cho tôi. Tôi xóa được dữ liệu này bất cứ lúc nào ở tab Hồ sơ.</span>
            </label>
          </>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        <div className="onb-nav">
          {step > 0 && (
            <button type="button" className="btn ghost" onClick={() => { setError(''); setStep(step - 1); }}>
              <ChevronLeft size={16} aria-hidden style={{ verticalAlign: -3 }} /> Quay lại
            </button>
          )}
          <button type="submit" className="btn" disabled={busy} style={{ marginLeft: 'auto' }}>
            {step < 3 ? <>Tiếp tục <ChevronRight size={16} aria-hidden style={{ verticalAlign: -3 }} /></> : busy ? 'Đang lưu…' : 'Hoàn tất'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Unlock({ ok, title, note }: { ok: boolean; title: string; note: string }) {
  return (
    <li className={ok ? 'ok' : ''}>
      {ok ? <Check size={18} aria-hidden /> : <Lock size={16} aria-hidden />}
      <span>{title}<small>{note}</small></span>
    </li>
  );
}
