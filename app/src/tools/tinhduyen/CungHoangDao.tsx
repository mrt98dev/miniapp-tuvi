import { useEffect, useState } from 'react';
import AiReading from '../../components/AiReading';
import ProfilePicker from '../../components/ProfilePicker';
import Score from '../../components/Score';
import { Boundary, setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tinhduyen/api';
import { encodeInput } from '../../lib/params';
import { getActiveProfile, profileToBirthInput } from '../../lib/profiles';
import { fetchTool, useTool } from '../../lib/useTool';
import { ScoreHero, ToolIntro } from './shared';
import './tinhduyen.css';

type Data = ToolData<typeof handlers, 'cung-hoang-dao-hop-nhau'>;
type Signs = ToolData<typeof handlers, 'cung-hoang-dao-hop-nhau.data'>['signs'];
type Sign = Data['a'];

/** Cung Mặt Trời theo ngày sinh (backend đổi âm → dương nếu cần). */
const signFromInput = (i: BirthInput) =>
  fetchTool<{ idx: number }>('cung-hoang-dao-hop-nhau.sign', encodeInput(i)).then((r) => r.idx);

function SignGrid({ signs, value, onChange, label }: { signs: Signs; value: number | null; onChange: (i: number) => void; label: string }) {
  return (
    <div className="td-signs" role="radiogroup" aria-label={label}>
      {signs.map((s) => (
        <button
          key={s.idx}
          type="button"
          role="radio"
          aria-checked={value === s.idx}
          className={'td-sign' + (value === s.idx ? ' on' : '')}
          onClick={() => onChange(s.idx)}
        >
          <span className="sym" aria-hidden>{s.symbol}</span>
          <span>{s.name}</span>
          <small>{s.fromText}–{s.toText}</small>
        </button>
      ))}
    </div>
  );
}

function PickForm({ signs, initA, initB, onSubmit }: { signs: Signs; initA: number | null; initB: number | null; onSubmit: (a: number, b: number) => void }) {
  const [a, setA] = useState<number | null>(initA);
  const [b, setB] = useState<number | null>(initB);
  const [error, setError] = useState('');
  const pick = (set: (i: number) => void) => (i: BirthInput) => {
    setError('');
    signFromInput(i).then(set, (e: Error) => setError(e.message));
  };
  // Chưa chọn cung của bạn: lấy theo hồ sơ đang dùng.
  useEffect(() => {
    if (initA !== null) return;
    const p = getActiveProfile();
    if (p) signFromInput(profileToBirthInput(p)).then((i) => setA((cur) => cur ?? i), () => undefined);
  }, [initA]);
  return (
    <form
      className="card form td-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (a === null || b === null) return setError('Hãy chọn cung hoàng đạo của cả hai người.');
        onSubmit(a, b);
      }}
    >
      <fieldset className="td-person">
        <legend>Cung của bạn</legend>
        <ProfilePicker label="Lấy theo ngày sinh trong hồ sơ" onPick={pick(setA)} />
        <SignGrid signs={signs} value={a} onChange={setA} label="Cung của bạn" />
      </fieldset>
      <fieldset className="td-person">
        <legend>Cung người ấy</legend>
        <ProfilePicker label="Lấy theo ngày sinh trong hồ sơ" onPick={pick(setB)} />
        <SignGrid signs={signs} value={b} onChange={setB} label="Cung người ấy" />
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn block" type="submit">Xem độ hợp</button>
    </form>
  );
}

function SignCard({ s }: { s: Sign }) {
  return (
    <div className="stat">
      <div className="stat-label">{s.symbol} {s.name} ({s.latin})</div>
      <div className="small">{s.fromText} – {s.toText} · Nguyên tố {s.element} · {s.modality}</div>
      <div className="small muted">Tính cách: {s.trait}.</div>
    </div>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <ScoreHero score={r.overall} tone={r.tone} verdict={r.verdict} title={`${r.a.symbol} ${r.a.name} & ${r.b.symbol} ${r.b.name}`} />
      <section className="card">
        <h2>Độ hợp theo khía cạnh</h2>
        <table className="kv">
          <tbody>
            <tr><th>Tình yêu</th><td><Score value={r.love} label={`${r.love}%`} /></td></tr>
            <tr><th>Tình bạn</th><td><Score value={r.friend} label={`${r.friend}%`} /></td></tr>
            <tr><th>Công việc</th><td><Score value={r.work} label={`${r.work}%`} /></td></tr>
          </tbody>
        </table>
      </section>
      <section className="card reading">
        <h2>Phân tích</h2>
        <div className="td-pair" style={{ marginBottom: 10 }}>
          <SignCard s={r.a} />
          <SignCard s={r.b} />
        </div>
        <p><strong>Góc chiếu {r.aspect}:</strong> {r.aspectText}.</p>
        <p><strong>Nguyên tố:</strong> {r.elementText}</p>
        <p><strong>Tính chất:</strong> {r.modalityText}</p>
      </section>
      <AiReading
        toolName="Cung hoàng đạo hợp nhau"
        toolId="cung-hoang-dao-hop-nhau"
        suggestions={['Làm sao để hai cung này hiểu nhau hơn?', 'Điểm dễ cãi nhau nhất là gì?']}
      />
      <p className="footer-note">Chiêm tinh phương Tây tính theo cung Mặt Trời, mang tính tham khảo và giải trí.</p>
    </>
  );
}

const parseSign = (v: string | null) => (v !== null && /^\d+$/.test(v) && +v < 12 ? +v : null);

export default function CungHoangDao() {
  const q = useHashQuery();
  const a = parseSign(q.get('za'));
  const b = parseSign(q.get('zb'));
  const [editing, setEditing] = useState(false);
  const signs = useTool<{ signs: Signs }>('cung-hoang-dao-hop-nhau.data');
  const res = useTool<Data>('cung-hoang-dao-hop-nhau', q, { skip: a === null || b === null || editing });
  const list = signs.data?.signs;

  if (!list) {
    return (
      <div className="page">
        <ToolIntro toolId="cung-hoang-dao-hop-nhau" />
        <ToolStatus loading={signs.loading} error={signs.error} />
      </div>
    );
  }

  if (a === null || b === null || editing) {
    return (
      <div className="page">
        <ToolIntro toolId="cung-hoang-dao-hop-nhau" />
        <PickForm signs={list} initA={a} initB={b} onSubmit={(x, y) => { setEditing(false); setHashQuery({ za: String(x), zb: String(y) }); }} />
      </div>
    );
  }
  return (
    <div className="page">
      <div className="input-bar">
        <span className="small">{list[a].symbol} {list[a].name} ❤ {list[b].symbol} {list[b].name}</span>
        <button className="btn ghost small" style={{ padding: '4px 12px' }} onClick={() => setEditing(true)}>Đổi cung</button>
      </div>
      {res.data !== undefined ? (
        <Boundary key={q.toString()}><Result r={res.data} /></Boundary>
      ) : (
        <ToolStatus loading={res.loading} error={res.error} />
      )}
    </div>
  );
}
