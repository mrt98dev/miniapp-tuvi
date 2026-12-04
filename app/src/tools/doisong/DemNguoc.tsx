import { useEffect, useState } from 'react';
import ToolStatus from '../../components/ToolStatus';
import { go } from '../../lib/nav';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers, CountdownEvent } from '@be/tools/doisong/api';
import { ToolIntro } from '../quaanh/common';
import './doisong.css';
import RelatedTools from '../../components/RelatedTools';

type Data = ToolData<typeof handlers, 'dem-nguoc'>;

/** Sự kiện tự thêm, lưu trên máy (localStorage). Backend tính ngày từ danh sách này. */
interface CustomEvent {
  id: string;
  name: string;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  /** Chỉ dùng cho sự kiện dương lịch một lần; bỏ trống = lặp hằng năm. */
  year?: number;
}

const CUSTOM_KEY = 'tuvi_countdowns';

function loadCustom(): CustomEvent[] {
  try {
    const v = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function saveCustom(list: CustomEvent[]): void {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch { /* bộ nhớ bị chặn */ }
}

const pad = (n: number) => String(n).padStart(2, '0');
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Tách khoảng thời gian còn lại (ms) thành ngày/giờ/phút/giây cho đồng hồ chạy. */
function clock(at: string, now: Date) {
  const s = Math.floor(Math.abs(Date.parse(at) - now.getTime()) / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

function Big({ e, now }: { e: CountdownEvent; now: Date }) {
  const r = clock(e.at, now);
  return (
    <section className="card ds-hero">
      <div className="ds-hero-title">{e.icon} {e.name}</div>
      <div className="small">{e.dateText} · {e.note}</div>
      {e.days === 0 ? (
        <div className="ds-today">Hôm nay! 🎉</div>
      ) : (
        <div className="ds-clock" role="timer" aria-live="off">
          {([[r.days, 'ngày'], [r.hours, 'giờ'], [r.minutes, 'phút'], [r.seconds, 'giây']] as const).map(([v, l]) => (
            <div key={l} className="ds-unit">
              <b>{l === 'ngày' ? v : pad(v)}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Row({ e, now, onDelete }: { e: CountdownEvent; now: Date; onDelete?: () => void }) {
  const n = e.days;
  const r = clock(e.at, now);
  return (
    <div className="ds-count-row">
      <span className="ds-ic" aria-hidden>{e.icon}</span>
      <span className="ds-info">
        <strong>{e.name}</strong>
        <span className="small muted">{e.dateText} · {e.note}</span>
      </span>
      <span className={'ds-left' + (n < 0 ? ' past' : n <= 7 ? ' soon' : '')}>
        {n < 0 ? 'Đã qua' : n === 0 ? 'Hôm nay' : n === 1 ? `${pad(r.hours)}:${pad(r.minutes)}:${pad(r.seconds)}` : <><b>{n}</b> ngày</>}
      </span>
      {onDelete && (
        <button type="button" className="ds-del" aria-label={`Xóa ${e.name}`} onClick={onDelete}>×</button>
      )}
    </div>
  );
}

function AddForm({ onAdd }: { onAdd: (c: CustomEvent) => void }) {
  const [today] = useState(() => new Date());
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'once' | 'yearly' | 'lunar'>('once');
  const [day, setDay] = useState(today.getDate());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  return (
    <form
      className="form"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!name.trim()) return;
        onAdd({
          id: crypto.randomUUID(),
          name: name.trim(),
          calendar: kind === 'lunar' ? 'lunar' : 'solar',
          day,
          month,
          ...(kind === 'once' ? { year } : {}),
        });
        setName('');
      }}
    >
      <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên sự kiện: Ngày cưới, Kỷ niệm, Giỗ bà…" maxLength={60} aria-label="Tên sự kiện" />
      <div className="seg" role="radiogroup">
        {([['once', 'Một lần'], ['yearly', 'Dương hằng năm'], ['lunar', 'Âm hằng năm']] as const).map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={kind === v} className={kind === v ? 'on' : ''} onClick={() => setKind(v)}>{l}</button>
        ))}
      </div>
      <div className={kind === 'once' ? 'row' : 'row-2'}>
        <select className="select" value={day} onChange={(e) => setDay(+e.target.value)} aria-label="Ngày">
          {range(1, kind === 'lunar' ? 30 : 31).map((d) => <option key={d} value={d}>Ngày {d}</option>)}
        </select>
        <select className="select" value={month} onChange={(e) => setMonth(+e.target.value)} aria-label="Tháng">
          {range(1, 12).map((m) => <option key={m} value={m}>Tháng {m}</option>)}
        </select>
        {kind === 'once' && (
          <select className="select" value={year} onChange={(e) => setYear(+e.target.value)} aria-label="Năm">
            {range(today.getFullYear(), today.getFullYear() + 20).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
      </div>
      <button className="btn" type="submit" disabled={!name.trim()}>Thêm sự kiện</button>
    </form>
  );
}

export default function DemNguoc() {
  const [now, setNow] = useState(() => new Date());
  const [custom, setCustom] = useState(loadCustom);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Đổi ngày → gọi lại backend để cập nhật số ngày còn lại.
  const dayKey = `ngay=${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const res = useTool<Data>('dem-nguoc', dayKey, { extra: { custom } });
  const [last, setLast] = useState<Data | undefined>();
  if (res.data && res.data !== last) setLast(res.data);
  const r = res.data ?? last;

  const update = (list: CustomEvent[]) => {
    setCustom(list);
    saveCustom(list);
  };

  if (!r) {
    return (
      <div className="page">
        <ToolIntro id="dem-nguoc" />
        <ToolStatus loading={res.loading} error={res.error} />
      </div>
    );
  }

  return (
    <div className="page">
      <ToolIntro id="dem-nguoc" />
      <Big e={r.tet} now={now} />

      <section className="card">
        <h2>Sinh nhật</h2>
        {r.hasProfile ? (
          r.birthdays.map((e) => <Row key={e.id} e={e} now={now} />)
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            <button type="button" className="link-btn" onClick={() => go('#/ho-so')}>Thêm hồ sơ</button> để đếm ngược tới sinh nhật dương lịch và âm lịch của bạn.
          </p>
        )}
      </section>

      <section className="card">
        <div className="ds-sec-head">
          <h2 style={{ margin: 0 }}>Sự kiện của bạn</h2>
          <button type="button" className="btn ghost small" onClick={() => setAdding((a) => !a)}>{adding ? 'Đóng' : '+ Thêm'}</button>
        </div>
        {adding && (
          <AddForm
            onAdd={(c) => {
              update([...custom, c]);
              setAdding(false);
            }}
          />
        )}
        {r.custom.length === 0 && !adding && <p className="small muted" style={{ margin: '8px 0 0' }}>Chưa có sự kiện. Thêm ngày cưới, ngày giỗ, kỷ niệm… để đếm ngược.</p>}
        {r.custom.map((e) => (
          <Row key={e.id} e={e} now={now} onDelete={() => update(custom.filter((x) => x.id !== e.id))} />
        ))}
      </section>

      <section className="card">
        <h2>Ngày lễ sắp tới</h2>
        {r.holidays.map((e) => <Row key={e.id} e={e} now={now} />)}
      </section>
      <RelatedTools toolId="dem-nguoc" />
    </div>
  );
}
