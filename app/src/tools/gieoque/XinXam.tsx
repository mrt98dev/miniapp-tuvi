import { useEffect, useRef, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/gieoque/api';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import { hasSeed, newSeedFromBackend, ToolIntro } from './common';
import './gieoque.css';

type Data = ToolData<typeof handlers, 'xin-xam'>;

/** Nhãn các việc cần hỏi (nhãn tĩnh, khớp với khóa ở backend). */
const VIEC = [
  ['gia-dao', 'Gia đạo'],
  ['cong-danh', 'Công danh'],
  ['tai-loc', 'Tài lộc'],
  ['hon-nhan', 'Hôn nhân'],
  ['benh-tat', 'Bệnh tật'],
  ['kien-tung', 'Kiện tụng'],
  ['xuat-hanh', 'Xuất hành'],
] as const;
type ViecKey = (typeof VIEC)[number][0];

const isViec = (v: string | null): v is ViecKey => !!v && VIEC.some(([k]) => k === v);

export default function XinXam() {
  const q = useHashQuery();
  const question = q.get('q') ?? '';
  const v = q.get('v');
  const viec = isViec(v) ? v : null;

  return (
    <div className="page">
      <ToolIntro id="xin-xam" />
      {!hasSeed(q) ? <Shake initialQ={question} initialV={viec} /> : <Result q={q} question={question} viec={viec} />}
    </div>
  );
}

function Shake({ initialQ, initialV }: { initialQ: string; initialV: ViecKey | null }) {
  const [question, setQuestion] = useState(initialQ);
  const [viec, setViec] = useState<ViecKey | null>(initialV);
  const [shaking, setShaking] = useState(false);
  const [error, setError] = useState('');
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const shake = async () => {
    if (shaking) return;
    setShaking(true);
    setError('');
    try {
      const [seed] = await Promise.all([newSeedFromBackend('xin-xam'), new Promise((r) => window.setTimeout(r, 1500))]);
      if (!alive.current) return;
      const p: Record<string, string> = { s: String(seed) };
      if (question.trim()) p.q = question.trim();
      if (viec) p.v = viec;
      setHashQuery(p);
    } catch (e) {
      if (alive.current) {
        setError((e as Error).message);
        setShaking(false);
      }
    }
  };

  return (
    <section className="card form">
      <p className="small muted" style={{ margin: 0 }}>
        Tĩnh tâm, khấn thầm tên tuổi và điều muốn hỏi, rồi lắc ống xăm cho đến khi một thẻ rơi ra.
      </p>
      <div className="field">
        <label htmlFor="xx-q">Điều bạn muốn hỏi (không bắt buộc)</label>
        <input id="xx-q" className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Năm nay công việc có thuận không?" />
      </div>
      <div className="field">
        <span className="label">Việc cần hỏi</span>
        <div className="chips">
          <button type="button" className={'chip gq-chip' + (viec === null ? ' on' : '')} onClick={() => setViec(null)}>Tổng quát</button>
          {VIEC.map(([k, l]) => (
            <button key={k} type="button" className={'chip gq-chip' + (viec === k ? ' on' : '')} onClick={() => setViec(k)}>{l}</button>
          ))}
        </div>
      </div>
      <button type="button" className={'gq-tube' + (shaking ? ' shaking' : '')} onClick={shake} aria-label="Lắc ống xăm">
        <span className="gq-sticks" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ height: 52 + ((i * 37) % 22) }} />)}
        </span>
        <span className="gq-tube-body" aria-hidden>籤</span>
      </button>
      {error && <p className="error small" role="alert">{error}</p>}
      <button type="button" className="btn gold block" onClick={shake} disabled={shaking}>
        {shaking ? 'Đang lắc…' : 'Lắc ống xăm'}
      </button>
    </section>
  );
}

function Result({ q, question, viec }: { q: URLSearchParams; question: string; viec: ViecKey | null }) {
  const { data, loading, error } = useTool<Data>('xin-xam', q);
  const again = () => {
    const p: Record<string, string> = {};
    if (question) p.q = question;
    if (viec) p.v = viec;
    setHashQuery(p);
  };
  if (!data) return <ToolStatus loading={loading} error={error} />;
  const { lot, focus } = data;

  return (
    <>
      <section className="card gq-lot">
        <div className="gq-stick-pop" aria-hidden>
          <span>{lot.n}</span>
        </div>
        <div className="gq-lot-head">
          <h2 style={{ margin: 0 }}>Xăm số {lot.n}</h2>
          <span className={`pill ${lot.tone}`}>{lot.levelLabel}</span>
        </div>
        <p className="small muted" style={{ margin: '2px 0 0' }}>Điển tích: <strong>{lot.title}</strong></p>
        {data.question && <p className="small" style={{ margin: '6px 0 0' }}>Bạn hỏi: “{data.question}”</p>}
        <blockquote className="gq-poem">
          {lot.poem.map((l) => <div key={l}>{l}</div>)}
        </blockquote>
        <div className="reading">
          <h3>Ý nghĩa</h3>
          <p>{lot.meaning}</p>
        </div>
        {focus && (
          <div className={`gq-focus ${lot.tone}`}>
            <span className="small muted">{focus.label}</span>
            <strong>{focus.answer}</strong>
          </div>
        )}
        <h3>Lời giải từng việc</h3>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              {data.answers.map((a) => (
                <tr key={a.key} className={a.on ? 'gq-row-on' : undefined}><th>{a.label}</th><td>{a.answer}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn ghost block" style={{ marginTop: 12 }} onClick={again}>Xin quẻ khác</button>
      </section>

      <AiReading
        key={q.toString()}
        toolName="Xin xăm Quan Âm"
        toolId="xin-xam"
        query={q.toString()}
        question={question || undefined}
        suggestions={['Quẻ này khuyên tôi nên làm gì?', 'Điển tích này có ý nghĩa gì?', 'Thời điểm nào thuận lợi?']}
      />
      <p className="footer-note">Xin xăm là nét văn hóa tâm linh để tham khảo, chiêm nghiệm. Quyết định vẫn nằm ở chính bạn.</p>
    </>
  );
}
