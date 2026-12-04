// "Sắp tới" ở trang chủ (như trang gốc): mốc ngày đáng chú ý theo tuổi + việc sắp làm do người dùng thêm.
// Mọi phép tính (chọn mốc, chấm ngày, gợi ý ngày khác) ở backend — công cụ 'sap-toi'.
// Việc tự thêm lưu trên máy (localStorage) và gửi kèm mỗi lần gọi, giống "Đếm ngược".
import { useState } from 'react';
import { CalendarCheck, ChevronRight, Plus, X } from 'lucide-react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemngay/api';
import { go } from '../lib/nav';
import { getActiveProfile } from '../lib/profiles';
import { fetchTool, useTool } from '../lib/useTool';

type Data = ToolData<typeof handlers, 'sap-toi'>;
type Check = NonNullable<Data['check']>;
interface Ev { id: string; title: string; date: string }

const KEY = 'tuvi_upcoming';
function loadEvents(): Ev[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function saveEvents(list: Ev[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(-20)));
  } catch {
    /* bộ nhớ trình duyệt không khả dụng */
  }
}

function AddForm({ min, events, onDone }: { min: string; events: Ev[]; onDone: (list: Ev[] | null) => void }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [check, setCheck] = useState<Check | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const checked = check?.verdict.date === date;

  const look = async (d = date) => {
    if (!d) return setErr('Bạn chọn ngày dự định nhé.');
    setBusy(true);
    setErr('');
    try {
      const r = await fetchTool<Data>('sap-toi', `p=${getActiveProfile()?.id ?? ''}&xem=${d}`, { events });
      setCheck(r.check);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="up-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!checked) return void look();
        if (!title.trim()) return setErr('Bạn ghi tên việc nhé.');
        onDone([...events, { id: Date.now().toString(36), title: title.trim(), date }]);
      }}
    >
      <div className="field">
        <label htmlFor="up-title">Việc gì?</label>
        <input id="up-title" className="input" value={title} maxLength={160} placeholder="Ví dụ: ký hợp đồng thuê nhà" onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="up-date">Ngày dự định</label>
        <input id="up-date" className="input" type="date" min={min} value={date} onChange={(e) => { setDate(e.target.value); setCheck(null); }} />
      </div>
      {check && checked && (
        <div className={'up-verdict ' + check.verdict.verdict} aria-live="polite">
          <b>{check.verdict.label}: {check.verdict.verdictLabel.toLowerCase()}</b>
          <span>
            Ngày {check.verdict.canChi}, {check.verdict.lunar}: {check.verdict.reasons.join('; ')}.
            {check.verdict.verdict !== 'bad' && check.verdict.hours.length > 0 && ` Giờ đẹp: ${check.verdict.hours.map((h) => `${h.chi} (${h.range})`).join(' hoặc ')}.`}
          </span>
          {check.alt ? (
            <button type="button" className="up-alt" onClick={() => { setDate(check.alt!.date); look(check.alt!.date); }}>
              <CalendarCheck size={18} aria-hidden />
              <span>
                <b>Đổi sang {check.alt.label}</b>
                <small>Ngày {check.alt.canChi}, hoàng đạo</small>
              </span>
              <ChevronRight size={18} aria-hidden />
            </button>
          ) : check.verdict.verdict !== 'good' ? (
            <span className="muted"> Trong 5 ngày quanh đó chưa có ngày tốt hơn.</span>
          ) : null}
        </div>
      )}
      {err && <p className="error small" role="alert">{err}</p>}
      <div className="row-2">
        <button type="button" className="btn ghost" onClick={() => onDone(null)}>Huỷ</button>
        <button className="btn" disabled={busy}>{busy ? 'Đang xem…' : checked ? 'Lưu việc này' : 'Xem ngày này'}</button>
      </div>
    </form>
  );
}

export default function SapToi() {
  const [events, setEvents] = useState(loadEvents);
  const [adding, setAdding] = useState(false);
  const res = useTool<Data>('sap-toi', `p=${getActiveProfile()?.id ?? ''}`, { extra: { events } });
  const r = res.data;
  if (!r) return res.error ? null : <section className="card up muted small">Đang tìm ngày sắp tới…</section>;

  const update = (list: Ev[]) => {
    setEvents(list);
    saveEvents(list);
  };

  return (
    <section className="card up">
      <h2 className="up-title">{r.title}</h2>
      <div className="up-list">
        {r.items.map((i) => (
          <div className="up-item" key={i.eventId ? 'e' + i.eventId : 'n' + i.date + i.tone}>
            <i className={'up-date ' + i.tone} aria-hidden>
              <b>{i.day}</b>
              <small>{i.weekday}</small>
            </i>
            <div>
              <b>
                {i.title}
                {i.eventId && <em className="up-mine">Việc của bạn</em>}
              </b>
              <span>{i.note}{i.remind ? ` ${i.remind}` : ''}</span>
            </div>
            {i.eventId && (
              <button type="button" className="up-del" aria-label={`Xoá việc ${i.title}`} onClick={() => update(events.filter((e) => e.id !== i.eventId))}>
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
        ))}
      </div>
      {!r.hasBirth ? (
        <button type="button" className="up-add" onClick={() => go('#/ho-so')}>
          <Plus size={16} aria-hidden /> Thêm ngày sinh để xem ngày theo tuổi
        </button>
      ) : adding ? (
        <AddForm
          min={r.today}
          events={events}
          onDone={(list) => {
            if (list) update(list);
            setAdding(false);
          }}
        />
      ) : (
        <button type="button" className="up-add" onClick={() => setAdding(true)}>
          <Plus size={16} aria-hidden /> Thêm việc sắp làm
        </button>
      )}
    </section>
  );
}
