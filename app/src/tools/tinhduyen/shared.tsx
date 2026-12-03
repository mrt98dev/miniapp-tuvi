import { useState, type ReactNode } from 'react';
import type { BirthInput, Gender } from '@be/engine/chart';
import type { Criterion, Tone } from '@be/tools/tinhduyen/engine';
import { CHI, GIO_LABELS } from '../../lib/labels';
import { decodeInput, encodeInput } from '../../lib/params';
import { getActiveProfile, profileToBirthInput } from '../../lib/profiles';
import { useTool } from '../../lib/useTool';
import { Boundary, setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import ProfilePicker from '../../components/ProfilePicker';
import Score from '../../components/Score';
import { findTool } from '../registry';
import './tinhduyen.css';
import ToolIcon from '../../components/ToolIcon';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- Mã hóa hai người vào URL ----------
export function encodePair(a: BirthInput, b?: BirthInput | null, extra?: Record<string, string>): URLSearchParams {
  const q = new URLSearchParams();
  for (const [k, v] of new URLSearchParams(encodeInput(a))) q.set('a' + k, v);
  if (b) for (const [k, v] of new URLSearchParams(encodeInput(b))) q.set('b' + k, v);
  if (extra) for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return q;
}

export function decodeOne(q: URLSearchParams, prefix: 'a' | 'b'): BirthInput | null {
  const sub = new URLSearchParams();
  for (const [k, v] of q) if (k.startsWith(prefix) && k.length > 1) sub.set(k.slice(1), v);
  return decodeInput(sub.toString());
}

export function personLine(i: BirthInput): string {
  const d = `${i.day}/${i.month}${i.leapMonth ? ' nhuận' : ''}/${i.year}${i.calendar === 'lunar' ? ' ÂL' : ''}`;
  const h = i.hour !== undefined ? `, ${String(i.hour).padStart(2, '0')}:${String(i.minute ?? 0).padStart(2, '0')}` : i.hourChi !== undefined && i.hourChi >= 0 ? `, giờ ${CHI[i.hourChi]}` : '';
  return `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${d}${h}`;
}

// ---------- Khối nhập một người ----------
interface Draft {
  name: string;
  gender: Gender;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  year: number;
  leap: boolean;
  hourChi: number;
}

const toDraft = (i: BirthInput | null, gender: Gender): Draft => ({
  name: i?.name ?? '',
  gender: i?.gender ?? gender,
  calendar: i?.calendar ?? 'solar',
  day: i?.day ?? 1,
  month: i?.month ?? 1,
  year: i?.year ?? 1995,
  leap: !!i?.leapMonth,
  // Giờ đồng hồ → chỉ số canh giờ (Tý = 23:00–00:59).
  hourChi: i?.hour !== undefined ? Math.floor((i.hour + 1) / 2) % 12 : i?.hourChi ?? -1,
});

function fromDraft(d: Draft, withHour: boolean): BirthInput {
  const input: BirthInput = { calendar: d.calendar, year: d.year, month: d.month, day: d.day, gender: d.gender };
  if (d.name.trim()) input.name = d.name.trim();
  if (d.calendar === 'lunar' && d.leap) input.leapMonth = true;
  if (withHour && d.hourChi >= 0) input.hourChi = d.hourChi;
  return input;
}

function Seg<T extends string>({ value, set, opts }: { value: T; set: (v: T) => void; opts: [T, string][] }) {
  return (
    <div className="seg" role="radiogroup">
      {opts.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => set(v)}>{l}</button>
      ))}
    </div>
  );
}

function PersonBlock({ title, draft, setDraft, withHour, pickedId, setPickedId, id }: {
  title: string;
  draft: Draft;
  setDraft: (d: Draft) => void;
  withHour: boolean;
  pickedId?: string;
  setPickedId: (id: string) => void;
  id: string;
}) {
  const up = (p: Partial<Draft>) => setDraft({ ...draft, ...p });
  return (
    <fieldset className="td-person">
      <legend>{title}</legend>
      <ProfilePicker
        selectedId={pickedId}
        onPick={(i, p) => {
          setDraft(toDraft(i, i.gender));
          setPickedId(p.id);
        }}
      />
      <div className="field">
        <label htmlFor={`${id}-name`}>Họ và tên</label>
        <input id={`${id}-name`} className="input" value={draft.name} onChange={(e) => up({ name: e.target.value })} placeholder="Không bắt buộc" />
      </div>
      <Seg value={draft.gender} set={(g) => up({ gender: g })} opts={[['nam', 'Nam'], ['nu', 'Nữ']]} />
      <Seg value={draft.calendar} set={(c) => up({ calendar: c })} opts={[['solar', 'Dương lịch'], ['lunar', 'Âm lịch']]} />
      <div className="row">
        <select className="select" aria-label={`${title} — ngày`} value={draft.day} onChange={(e) => up({ day: +e.target.value })}>
          {range(1, draft.calendar === 'lunar' ? 30 : 31).map((d) => <option key={d} value={d}>Ngày {d}</option>)}
        </select>
        <select className="select" aria-label={`${title} — tháng`} value={draft.month} onChange={(e) => up({ month: +e.target.value })}>
          {range(1, 12).map((m) => <option key={m} value={m}>Tháng {m}</option>)}
        </select>
        <select className="select" aria-label={`${title} — năm`} value={draft.year} onChange={(e) => up({ year: +e.target.value })}>
          {range(1920, 2030).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      {draft.calendar === 'lunar' && (
        <label className="check"><input type="checkbox" checked={draft.leap} onChange={(e) => up({ leap: e.target.checked })} /> Tháng nhuận</label>
      )}
      {withHour && (
        <select className="select" aria-label={`${title} — giờ sinh`} value={draft.hourChi} onChange={(e) => up({ hourChi: +e.target.value })}>
          {GIO_LABELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
          <option value={-1}>Không rõ giờ sinh</option>
        </select>
      )}
    </fieldset>
  );
}

export function TwoPersonForm({ initialA, initialB, withHour = false, optionalB = false, labels = ['Bạn', 'Người ấy'], submitLabel = 'Xem kết quả', onSubmit }: {
  initialA: BirthInput | null;
  initialB: BirthInput | null;
  withHour?: boolean;
  optionalB?: boolean;
  labels?: [string, string];
  submitLabel?: string;
  onSubmit: (a: BirthInput, b: BirthInput | null) => void;
}) {
  const active = getActiveProfile();
  const startA = initialA ?? (active ? profileToBirthInput(active) : null);
  const [a, setA] = useState(() => toDraft(startA, 'nam'));
  const [b, setB] = useState(() => toDraft(initialB, a.gender === 'nam' ? 'nu' : 'nam'));
  const [hasB, setHasB] = useState(!optionalB || !!initialB);
  const [pickA, setPickA] = useState<string | undefined>(!initialA ? active?.id : undefined);
  const [pickB, setPickB] = useState<string>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const ia = fromDraft(a, withHour);
    const ib = hasB ? fromDraft(b, withHour) : null;
    // Ngày không hợp lệ (vd. 31/2) do backend kiểm tra và báo lỗi khi tính.
    onSubmit(ia, ib);
  };

  return (
    <form className="card form td-form" onSubmit={submit}>
      <PersonBlock id="td-a" title={labels[0]} draft={a} setDraft={setA} withHour={withHour} pickedId={pickA} setPickedId={setPickA} />
      {hasB ? (
        <>
          <div className="td-heart" aria-hidden>❤</div>
          <PersonBlock id="td-b" title={labels[1]} draft={b} setDraft={setB} withHour={withHour} pickedId={pickB} setPickedId={setPickB} />
          {optionalB && <button type="button" className="link-btn small" onClick={() => setHasB(false)}>Bỏ người thứ hai</button>}
        </>
      ) : (
        <button type="button" className="btn ghost block" onClick={() => setHasB(true)}>+ Thêm {labels[1].toLowerCase()} (không bắt buộc)</button>
      )}
      {withHour && <p className="hint" style={{ margin: 0 }}>Có giờ sinh thì đủ tứ trụ; không rõ giờ vẫn xem được ba trụ năm – tháng – ngày.</p>}
      <button className="btn block" type="submit">{submitLabel}</button>
    </form>
  );
}

export function ToolIntro({ toolId }: { toolId: string }) {
  const tool = findTool(toolId);
  if (!tool) return null;
  return (
    <div className="tool-intro">
      <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
      <div>
        <strong>{tool.title}</strong>
        <div className="muted small">{tool.desc}</div>
      </div>
    </div>
  );
}

/** Khung chung: form hai người → backend tính → kết quả. Dữ liệu nằm trong URL để chia sẻ được. */
export function PairShell<T>({ toolId, withHour, optionalB, labels, submitLabel, intro, children }: {
  toolId: string;
  withHour?: boolean;
  optionalB?: boolean;
  labels?: [string, string];
  submitLabel?: string;
  intro?: ReactNode;
  children: (data: T, a: BirthInput, b: BirthInput | null) => ReactNode;
}) {
  const q = useHashQuery();
  const a = decodeOne(q, 'a');
  const b = decodeOne(q, 'b');
  const [editing, setEditing] = useState(false);
  const ready = a && (b || optionalB);
  const res = useTool<T>(toolId, q, { skip: !ready || editing });

  if (!ready || editing) {
    return (
      <div className="page">
        <ToolIntro toolId={toolId} />
        {intro}
        <TwoPersonForm
          initialA={a}
          initialB={b}
          withHour={withHour}
          optionalB={optionalB}
          labels={labels}
          submitLabel={submitLabel}
          onSubmit={(na, nb) => {
            setEditing(false);
            setHashQuery(encodePair(na, nb));
          }}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="input-bar td-bar">
        <span className="small">
          {personLine(a)}
          {b && <><br />{personLine(b)}</>}
        </span>
        <button className="btn ghost small" style={{ padding: '4px 12px' }} onClick={() => setEditing(true)}>Sửa</button>
      </div>
      {res.data !== undefined ? (
        <Boundary key={q.toString()}>{children(res.data, a, b)}</Boundary>
      ) : (
        <ToolStatus loading={res.loading} error={res.error} />
      )}
    </div>
  );
}

// ---------- Hiển thị ----------
export function ScoreHero({ score, tone, verdict, title }: { score: number; tone: Tone; verdict: string; title: string }) {
  return (
    <section className="card td-hero">
      <div className={`td-ring ${tone}`} style={{ ['--p' as string]: score }}>
        <span>{score}</span>
        <small>/100</small>
      </div>
      <div>
        <h2 style={{ margin: '0 0 4px' }}>{title}</h2>
        <p style={{ margin: 0 }}>{verdict}</p>
      </div>
    </section>
  );
}

export function CriterionList({ items, heading = 'Chi tiết từng tiêu chí' }: { items: (Criterion & { tone: Tone })[]; heading?: string }) {
  return (
    <section className="card">
      <h2>{heading}</h2>
      <div className="td-crit-list">
        {items.map((c) => (
          <div key={c.key} className={`td-crit ${c.tone}`}>
            <div className="td-crit-head">
              <strong>{c.title}</strong>
              <Score value={c.score} label={`${c.label} · ${c.score}`} />
            </div>
            <p className="small" style={{ margin: '4px 0 0' }}>{c.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
