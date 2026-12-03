import { useEffect, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/kinhdich/api';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { GIO_LABELS } from '../../lib/labels';
import { useTool } from '../../lib/useTool';
import { HaoList, HexCard, HexFigure, LevelPill, ToolIntro } from './parts';
import './kinhdich.css';

type Data = ToolData<typeof handlers, 'mai-hoa-dich-so'>;
type Gio = ToolData<typeof handlers, 'mai-hoa-dich-so.gio'>;

const pad = (n: number) => String(n).padStart(2, '0');
const localIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function MaiHoa() {
  const q = useHashQuery();
  const mode = q.get('m');
  return (
    <div className="page">
      <ToolIntro id="mai-hoa-dich-so" />
      {mode === 'so' || mode === 'tg' ? <Result q={q} /> : <Form q={q} />}
    </div>
  );
}

function Form({ q }: { q: URLSearchParams }) {
  const [now] = useState(() => new Date());
  const [mode, setMode] = useState<'tg' | 'so'>(q.get('m') === 'so' ? 'so' : 'tg');
  const [question, setQuestion] = useState(q.get('q') ?? '');
  const [time, setTime] = useState(q.get('t') ?? localIso(now));
  const [a, setA] = useState(q.get('a') ?? '');
  const [b, setB] = useState(q.get('b') ?? '');
  const [h, setH] = useState<string | null>(q.get('h'));
  const [error, setError] = useState('');
  // Giờ chi mặc định theo giờ hiện tại trên máy (backend quy đổi).
  const gio = useTool<Gio>('mai-hoa-dich-so.gio', `t=${localIso(now)}`, { skip: h !== null });
  useEffect(() => {
    if (h === null && gio.data?.hourChi != null) setH(String(gio.data.hourChi));
  }, [h, gio.data]);
  const hour = h ?? '0';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const base: Record<string, string> = question.trim() ? { q: question.trim() } : {};
    if (mode === 'tg') {
      if (!time) return setError('Thời gian không hợp lệ.');
      return setHashQuery({ ...base, m: 'tg', t: time });
    }
    const na = Number(a);
    const nb = Number(b);
    if (!(Number.isInteger(na) && na > 0 && Number.isInteger(nb) && nb > 0)) return setError('Hãy nhập hai số nguyên dương.');
    setHashQuery({ ...base, m: 'so', a: String(na), b: String(nb), h: hour });
  };

  return (
    <form className="card form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="mh-q">Việc cần hỏi</label>
        <input id="mh-q" className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Chuyến đi tuần sau có thuận lợi?" maxLength={200} />
      </div>
      <div className="field">
        <span className="label">Cách lập quẻ</span>
        <div className="seg" role="radiogroup">
          {([['tg', 'Theo thời gian'], ['so', 'Theo hai số']] as const).map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={mode === v} className={mode === v ? 'on' : ''} onClick={() => setMode(v)}>{l}</button>
          ))}
        </div>
      </div>
      {mode === 'tg' ? (
        <div className="field">
          <label htmlFor="mh-t">Thời điểm khởi quẻ</label>
          <input id="mh-t" type="datetime-local" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
          <span className="hint">Mặc định là lúc này — thời điểm bạn nảy ra câu hỏi. Năm, tháng, ngày, giờ được đổi sang âm lịch.</span>
        </div>
      ) : (
        <>
          <div className="row-2">
            <div className="field">
              <label htmlFor="mh-a">Số thứ nhất</label>
              <input id="mh-a" className="input" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ''))} placeholder="VD: 15" />
            </div>
            <div className="field">
              <label htmlFor="mh-b">Số thứ hai</label>
              <input id="mh-b" className="input" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ''))} placeholder="VD: 27" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="mh-h">Giờ hiện tại</label>
            <select id="mh-h" className="select" value={hour} onChange={(e) => setH(e.target.value)}>
              {GIO_LABELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
            </select>
            <span className="hint">Nghĩ đến câu hỏi rồi nói ra hai con số đầu tiên bật lên trong đầu.</span>
          </div>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn gold block" type="submit">Lập quẻ</button>
    </form>
  );
}

function Result({ q }: { q: URLSearchParams }) {
  const { data: m, loading, error } = useTool<Data>('mai-hoa-dich-so', q);
  const question = q.get('q') ?? '';
  const again = () => setHashQuery(question ? { q: question } : {});

  if (!m) {
    if (error)
      return (
        <>
          <ToolStatus error={error} />
          <Form q={q} />
        </>
      );
    return <ToolStatus loading={loading} />;
  }

  return (
    <>
      {m.question && <p className="kd-q">“{m.question}”</p>}
      <section className="card">
        <h2>Cách lập quẻ</h2>
        <p className="small muted" style={{ marginTop: 0 }}>{m.source}</p>
        <ol className="kd-steps">{m.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>

      <section className="card">
        <h2>Ba quẻ</h2>
        <div className="kd-trio">
          {m.trio.map((t) => (
            <div key={t.label}>
              <span className="small muted">{t.label}</span>
              <HexFigure bits={t.bits} moving={t.moving} size="sm" />
              <strong>{t.name}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Thể — Dụng</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">Thể (bản thân) — quẻ {m.theSide}</div>
            <div className="stat-value">{m.the.symbol} {m.the.name}</div>
            <div className="small muted">Hành {m.the.hanh} · {m.the.trait}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Dụng (sự việc) — quẻ có hào động</div>
            <div className="stat-value">{m.dung.symbol} {m.dung.name}</div>
            <div className="small muted">Hành {m.dung.hanh} · {m.dung.trait}</div>
          </div>
        </div>
        <h3>{m.relation.label} <LevelPill level={m.relation.level} label={m.relation.levelLabel} /></h3>
        <p className="reading" style={{ margin: 0 }}>{m.relation.text}</p>
        <div className="table-wrap" style={{ marginTop: 10 }}>
          <table className="kv">
            <tbody>
              {m.hoRelations.map((r, i) => (
                <tr key={i}>
                  <th>Hỗ {r.side}: {r.name}</th>
                  <td>{r.hanh} — {r.label}. <span className="muted">Diễn biến giữa chừng.</span></td>
                </tr>
              ))}
              <tr>
                <th>Biến: {m.bien.name}</th>
                <td>{m.bien.hanh} — {m.bien.label}. <span className="muted">{m.bien.text}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <HexCard title="Quẻ chủ" hex={m.main} moving={m.moving} values={m.lines} />
      <section className="card">
        <h2>Hào động</h2>
        <HaoList hex={m.main} moving={m.moving} onlyMoving />
      </section>
      <HexCard title="Biến quẻ — kết cục" hex={m.changed} compact />

      <div className="kd-btns">
        <button className="btn ghost" onClick={again}>Lập quẻ khác</button>
      </div>

      <AiReading
        key={q.toString()}
        toolName="Mai Hoa Dịch Số"
        toolId="mai-hoa-dich-so"
        query={q.toString()}
        question={question || undefined}
        suggestions={['Thể Dụng nói gì về việc của tôi?', 'Thời điểm nào thuận lợi nhất?', 'Tôi nên làm gì để việc thành?']}
      />
      <p className="footer-note">Mai Hoa Dịch Số của Thiệu Khang Tiết lấy con số và thời điểm để khởi quẻ; kết quả mang tính tham khảo.</p>
    </>
  );
}
