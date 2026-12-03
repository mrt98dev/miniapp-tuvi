import { useState, type ReactNode } from 'react';
import type { BirthInput, Gender } from '@be/engine/chart';
import { decodeInput, encodeInput } from '../../lib/params';
import { getActiveProfile, profileToBirthInput } from '../../lib/profiles';
import { useTool } from '../../lib/useTool';
import ProfilePicker from '../../components/ProfilePicker';
import ToolStatus from '../../components/ToolStatus';
import { Boundary, setHashQuery, useHashQuery } from '../../components/ToolShell';
import { findTool } from '../registry';
import ToolIcon from '../../components/ToolIcon';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

interface Draft { name: string; gender: Gender; calendar: 'solar' | 'lunar'; day: number; month: number; year: number; leap: boolean; pid?: string }

const toDraft = (i: BirthInput | null, gender: Gender, year: number): Draft => ({
  name: i?.name ?? '', gender: i?.gender ?? gender, calendar: i?.calendar ?? 'solar',
  day: i?.day ?? 1, month: i?.month ?? 1, year: i?.year ?? year, leap: !!i?.leapMonth,
});

const toInput = (d: Draft): BirthInput => {
  const i: BirthInput = { calendar: d.calendar, day: d.day, month: d.month, year: d.year, gender: d.gender };
  if (d.name.trim()) i.name = d.name.trim();
  if (d.calendar === 'lunar' && d.leap) i.leapMonth = true;
  return i;
};

function PersonBlock({ label, d, set }: { label: string; d: Draft; set: (d: Draft) => void }) {
  const seg = <T extends string>(value: T, on: (v: T) => void, opts: [T, string][]) => (
    <div className="seg" role="radiogroup">
      {opts.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => on(v)}>{l}</button>
      ))}
    </div>
  );
  return (
    <fieldset className="xt-person">
      <legend>{label}</legend>
      <ProfilePicker
        selectedId={d.pid}
        onPick={(i, p) => set({ ...toDraft(i, d.gender, d.year), pid: p.id })}
      />
      <input className="input" placeholder="Tên (không bắt buộc)" value={d.name} onChange={(e) => set({ ...d, name: e.target.value })} />
      <div className="row-2">
        {seg(d.gender, (g) => set({ ...d, gender: g }), [['nam', 'Nam'], ['nu', 'Nữ']])}
        {seg(d.calendar, (c) => set({ ...d, calendar: c }), [['solar', 'Dương'], ['lunar', 'Âm']])}
      </div>
      <div className="row">
        <select className="select" aria-label={`Ngày sinh ${label}`} value={d.day} onChange={(e) => set({ ...d, day: +e.target.value })}>
          {range(1, d.calendar === 'lunar' ? 30 : 31).map((x) => <option key={x} value={x}>Ngày {x}</option>)}
        </select>
        <select className="select" aria-label={`Tháng sinh ${label}`} value={d.month} onChange={(e) => set({ ...d, month: +e.target.value })}>
          {range(1, 12).map((x) => <option key={x} value={x}>Tháng {x}</option>)}
        </select>
        <select className="select" aria-label={`Năm sinh ${label}`} value={d.year} onChange={(e) => set({ ...d, year: +e.target.value })}>
          {range(1920, 2030).map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      {d.calendar === 'lunar' && (
        <label className="check"><input type="checkbox" checked={d.leap} onChange={(e) => set({ ...d, leap: e.target.checked })} /> Tháng nhuận</label>
      )}
    </fieldset>
  );
}

const pairSummary = (i: BirthInput) => `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${i.day}/${i.month}/${i.year}${i.calendar === 'lunar' ? ' (ÂL)' : ''}`;

/**
 * Khung cho công cụ hai người: form hai khối (mỗi khối chọn nhanh từ hồ sơ),
 * lưu vào hash query `a`/`b`, gửi backend tính rồi render(data, a, b).
 */
export default function PairShell<T>({
  toolId, labels, genders, children,
}: {
  toolId: string;
  labels: [string, string];
  genders: [Gender, Gender];
  children: (data: T, a: BirthInput, b: BirthInput) => ReactNode;
}) {
  const q = useHashQuery();
  const a = q.get('a') ? decodeInput(q.get('a')!) : null;
  const b = q.get('b') ? decodeInput(q.get('b')!) : null;
  const [editing, setEditing] = useState(false);
  const tool = findTool(toolId);

  const active = getActiveProfile();
  const [da, setDa] = useState<Draft>(() => {
    const d = toDraft(a ?? (active ? profileToBirthInput(active) : null), genders[0], 1990);
    return { ...d, pid: !a && active ? active.id : undefined };
  });
  const [db, setDb] = useState<Draft>(() => toDraft(b, genders[1], 1992));
  const res = useTool<T>(toolId, q, { skip: !a || !b || editing });

  if (!a || !b || editing) {
    const submit = (e: React.FormEvent) => {
      e.preventDefault();
      // Ngày không hợp lệ do backend kiểm tra và báo lỗi khi tính.
      const ia = toInput(da);
      const ib = toInput(db);
      setEditing(false);
      setHashQuery({ a: encodeInput(ia), b: encodeInput(ib) });
    };
    return (
      <div className="page">
        {tool && (
          <div className="tool-intro">
            <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
            <div>
              <strong>{tool.title}</strong>
              <div className="muted small">{tool.desc}</div>
            </div>
          </div>
        )}
        <form className="card form" onSubmit={submit}>
          <PersonBlock label={labels[0]} d={da} set={setDa} />
          <PersonBlock label={labels[1]} d={db} set={setDb} />
          <button className="btn block" type="submit">Xem kết quả</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="input-bar">
        <span className="small">
          {labels[0]}: {pairSummary(a)}
          <br />
          {labels[1]}: {pairSummary(b)}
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
