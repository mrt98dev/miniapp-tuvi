import { useEffect, useRef, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/kinhdich/api';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { fetchTool, useTool } from '../../lib/useTool';
import { HaoList, HexCard, HexFigure, ToolIntro } from './parts';
import './kinhdich.css';

type Data = ToolData<typeof handlers, 'kinh-dich'>;
type Toss = ToolData<typeof handlers, 'kinh-dich.toss'>['tosses'][number];

const SUGGEST = [
  'Công việc sắp tới của tôi thế nào?',
  'Chuyện tình cảm có tiến triển không?',
  'Có nên thay đổi, đầu tư lúc này?',
  'Việc tôi đang lo sẽ ra sao?',
];

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

export default function KinhDich() {
  const q = useHashQuery();
  const hasLines = !!q.get('l');
  const question = q.get('q') ?? '';
  return (
    <div className="page">
      <ToolIntro id="kinh-dich" />
      {hasLines ? <Result q={q} question={question} /> : <CastForm initialQuestion={question} />}
    </div>
  );
}

function CastForm({ initialQuestion }: { initialQuestion: string }) {
  const [question, setQuestion] = useState(initialQuestion);
  const [cast, setCast] = useState<Toss[]>([]);
  const [flipping, setFlipping] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  const finish = (values: number[]) => setHashQuery(question.trim() ? { q: question.trim(), l: values.join('') } : { l: values.join('') });

  const toss = async () => {
    if (flipping || cast.length >= 6) return;
    setFlipping(true);
    setError('');
    try {
      const [r] = await Promise.all([fetchTool<{ tosses: Toss[] }>('kinh-dich.toss', 'n=1'), wait(600)]);
      if (!alive.current) return;
      const next = [...cast, ...r.tosses].slice(0, 6);
      setCast(next);
      if (next.length === 6) timer.current = window.setTimeout(() => finish(next.map((c) => c.value)), 700);
    } catch (e) {
      if (alive.current) setError((e as Error).message);
    } finally {
      if (alive.current) setFlipping(false);
    }
  };

  const quick = async () => {
    window.clearTimeout(timer.current);
    const all = [...cast];
    if (all.length < 6) {
      try {
        const r = await fetchTool<{ tosses: Toss[] }>('kinh-dich.toss', `n=${6 - all.length}`);
        all.push(...r.tosses);
      } catch (e) {
        return setError((e as Error).message);
      }
    }
    finish(all.slice(0, 6).map((c) => c.value));
  };

  const last = cast[cast.length - 1];
  const bits = Array.from({ length: 6 }, (_, i) => (cast[i] ? (cast[i].yang ? 1 : 0) : null));
  const moving = cast.flatMap((c, i) => (c.moving ? [i + 1] : []));

  return (
    <>
      <section className="card form">
        <div className="field">
          <label htmlFor="kd-q">Điều bạn muốn hỏi</label>
          <textarea
            id="kd-q"
            className="input kd-textarea"
            placeholder="Tĩnh tâm, nghĩ rõ về một việc cụ thể rồi viết ra…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={300}
          />
        </div>
        <div className="chips">
          {SUGGEST.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => setQuestion(s)}>{s}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Gieo 3 đồng xu × 6 lần</h2>
        <div className="kd-cast">
          <div className="kd-coins" aria-live="polite">
            {[0, 1, 2].map((i) => {
              const up = last?.coins[i];
              const cls = flipping ? 'flip' : last ? (up ? 'up' : 'down') : 'idle';
              return (
                <span key={`${cast.length}-${i}-${flipping}`} className={`kd-coin ${cls}`}>
                  {flipping ? '' : last ? (up ? 'Ngửa' : 'Sấp') : '?'}
                </span>
              );
            })}
          </div>
          <HexFigure bits={bits} moving={moving} values={cast.map((c) => c.value)} />
          <span className="kd-progress">
            {cast.length < 6 ? `Lần ${cast.length + 1}/6 — hào ${cast.length + 1} (tính từ dưới lên)` : 'Đã đủ 6 hào, đang lập quẻ…'}
          </span>
          <div className="kd-btns">
            <button className="btn gold" onClick={toss} disabled={flipping || cast.length >= 6}>Gieo đồng xu</button>
            <button className="btn ghost" onClick={quick} disabled={cast.length >= 6}>Gieo nhanh</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <p className="hint" style={{ margin: 0 }}>
            Ngửa tính 3, sấp tính 2. Tổng 9 là lão dương (động ○), 6 là lão âm (động ×), 7 thiếu dương, 8 thiếu âm.
          </p>
        </div>
      </section>
    </>
  );
}

function Result({ q, question }: { q: URLSearchParams; question: string }) {
  const { data: c, loading, error } = useTool<Data>('kinh-dich', q);
  const again = () => setHashQuery(question ? { q: question } : {});

  if (!c)
    return (
      <>
        <ToolStatus loading={loading} error={error} />
        {error && (
          <div className="kd-btns">
            <button className="btn ghost" onClick={again}>Gieo quẻ khác</button>
          </div>
        )}
      </>
    );

  return (
    <>
      {c.question && <p className="kd-q">“{c.question}”</p>}
      <HexCard title="Quẻ chính" hex={c.main} moving={c.moving} values={c.lines} />

      <section className="card">
        <h2>{c.moving.length ? `Hào động (${c.moving.length})` : 'Không có hào động'}</h2>
        <p className="small muted" style={{ marginTop: 0 }}>{c.rule}</p>
        {c.moving.length > 0 && <HaoList hex={c.main} moving={c.moving} onlyMoving />}
        <details className="acc">
          <summary><span className="t">Lời 6 hào của quẻ chính</span><span className="s">Xem tất cả</span></summary>
          <div className="body"><HaoList hex={c.main} moving={c.moving} /></div>
        </details>
      </section>

      <HexCard title="Hỗ quẻ — diễn biến bên trong" hex={c.nuclear} compact />
      {c.changed && <HexCard title="Biến quẻ — kết quả về sau" hex={c.changed} />}

      <div className="kd-btns">
        <button className="btn ghost" onClick={again}>Gieo quẻ khác</button>
      </div>

      <AiReading
        key={q.toString()}
        toolName="Kinh Dịch"
        toolId="kinh-dich"
        query={q.toString()}
        question={question || undefined}
        suggestions={['Tôi nên hành động hay chờ đợi?', 'Hào động muốn nhắc tôi điều gì?', 'Kết quả cuối cùng sẽ ra sao?']}
      />
      <p className="footer-note">Kinh Dịch là sách triết lý cổ, giúp suy ngẫm về thời thế và cách ứng xử; kết quả gieo quẻ chỉ để tham khảo.</p>
    </>
  );
}
