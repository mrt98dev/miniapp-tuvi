import { useState } from 'react';
import AiReading from '../../components/AiReading';
import ProfilePicker from '../../components/ProfilePicker';
import { Boundary, setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { getActiveProfile } from '../../lib/profiles';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tinhduyen/api';
import { ScoreHero, ToolIntro } from './shared';
import './tinhduyen.css';

type Data = ToolData<typeof handlers, 'boi-tinh-yeu-theo-ten'>;

function NameForm({ initA, initB, onSubmit }: { initA: string; initB: string; onSubmit: (a: string, b: string) => void }) {
  const [a, setA] = useState(initA || getActiveProfile()?.name || '');
  const [b, setB] = useState(initB);
  const [error, setError] = useState('');
  return (
    <form
      className="card form td-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!a.trim() || !b.trim()) return setError('Vui lòng nhập tên của cả hai người.');
        onSubmit(a.trim(), b.trim());
      }}
    >
      <fieldset className="td-person">
        <legend>Tên của bạn</legend>
        <ProfilePicker onPick={(_, p) => setA(p.name)} />
        <input className="input" aria-label="Tên của bạn" value={a} onChange={(e) => setA(e.target.value)} placeholder="Nguyễn Văn An" />
      </fieldset>
      <div className="td-heart" aria-hidden>❤</div>
      <fieldset className="td-person">
        <legend>Tên người ấy</legend>
        <ProfilePicker onPick={(_, p) => setB(p.name)} />
        <input className="input" aria-label="Tên người ấy" value={b} onChange={(e) => setB(e.target.value)} placeholder="Trần Thị Bình" />
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn block" type="submit">Bói tình yêu</button>
    </form>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <ScoreHero score={r.score} tone={r.tone} verdict={r.verdict} title={`${r.a.name} ❤ ${r.b.name}`} />
      <section className="card">
        <h2>Thần số học của tên</h2>
        <div className="td-pair">
          {[r.a, r.b].map((p) => (
            <div key={p.name} className="stat">
              <div className="stat-label">{p.name}</div>
              <div className="small">Biểu đạt <strong>{p.expression}</strong> · Linh hồn <strong>{p.soul}</strong></div>
            </div>
          ))}
        </div>
        <div className="reading" style={{ marginTop: 10 }}>
          <p><strong>Linh hồn ({r.soul.label}):</strong> {r.soul.text}</p>
          <p><strong>Biểu đạt ({r.expr.label}):</strong> {r.expr.text}</p>
        </div>
      </section>
      <section className="card">
        <h2>Trò chơi gạch tên</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Gạch các chữ cái trùng nhau giữa hai tên, đếm chữ còn lại rồi đếm vòng qua {r.flamesList.join(' – ')}.</p>
        <div className="td-letters">
          <code>{r.cancel.restA || '∅'}</code> + <code>{r.cancel.restB || '∅'}</code> = <strong>{r.cancel.count} chữ</strong>
        </div>
        <p style={{ margin: '8px 0 0' }}>
          <span className="pill good">{r.flames}</span> {r.flamesText}
        </p>
        <h3>Trò LOVES</h3>
        <div className="td-loves">
          {r.loves.steps.map((s, i) => <div key={i} className="small">{s.join('  ')}</div>)}
        </div>
        <p className="small" style={{ margin: '6px 0 0' }}>Đếm số chữ L, O, V, E, S trong hai tên rồi cộng dồn từng cặp → <strong>{r.loves.percent}%</strong></p>
      </section>
      <AiReading
        toolName="Bói tình yêu theo tên"
        toolId="boi-tinh-yeu-theo-ten"
        suggestions={['Tính cách hai người hợp nhau ở điểm nào?', 'Chúng tôi dễ bất đồng chuyện gì?']}
      />
      <p className="footer-note">Bói tình yêu theo tên mang tính giải trí — hãy để trái tim và sự thấu hiểu quyết định.</p>
    </>
  );
}

export default function BoiTinhYeuTheoTen() {
  const q = useHashQuery();
  const a = q.get('na') ?? '';
  const b = q.get('nb') ?? '';
  const [editing, setEditing] = useState(false);
  const res = useTool<Data>('boi-tinh-yeu-theo-ten', q, { skip: !a || !b || editing });

  if (!a || !b || editing) {
    return (
      <div className="page">
        <ToolIntro toolId="boi-tinh-yeu-theo-ten" />
        <NameForm initA={a} initB={b} onSubmit={(x, y) => { setEditing(false); setHashQuery({ na: x, nb: y }); }} />
      </div>
    );
  }
  return (
    <div className="page">
      <div className="input-bar">
        <span className="small">{a} ❤ {b}</span>
        <button className="btn ghost small" style={{ padding: '4px 12px' }} onClick={() => setEditing(true)}>Sửa</button>
      </div>
      {res.data !== undefined ? (
        <Boundary key={q.toString()}><Result r={res.data} /></Boundary>
      ) : (
        <ToolStatus loading={res.loading} error={res.error} />
      )}
    </div>
  );
}
