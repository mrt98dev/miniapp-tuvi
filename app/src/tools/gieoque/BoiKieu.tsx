import { useEffect, useRef, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/gieoque/api';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import { hasSeed, newSeedFromBackend, ToolIntro } from './common';
import './gieoque.css';

type Data = ToolData<typeof handlers, 'boi-kieu'>;
type Couplet = Data['cur'];

export default function BoiKieu() {
  const q = useHashQuery();
  const question = q.get('q') ?? '';
  return (
    <div className="page">
      <ToolIntro id="boi-kieu" />
      {!hasSeed(q) ? <Pray initialQ={question} /> : <Result q={q} question={question} />}
    </div>
  );
}

function Pray({ initialQ }: { initialQ: string }) {
  const [question, setQuestion] = useState(initialQ);
  const [error, setError] = useState('');
  const [flipping, setFlipping] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const go = async () => {
    if (flipping) return;
    if (!question.trim()) return setError('Hãy viết điều bạn muốn hỏi trước khi khấn.');
    setError('');
    setFlipping(true);
    try {
      const [seed] = await Promise.all([newSeedFromBackend('boi-kieu'), new Promise((r) => window.setTimeout(r, 1300))]);
      if (alive.current) setHashQuery({ q: question.trim(), s: String(seed) });
    } catch (e) {
      if (alive.current) {
        setError((e as Error).message);
        setFlipping(false);
      }
    }
  };

  return (
    <section className="card form">
      <div className="field">
        <label htmlFor="bk-q">Điều bạn muốn hỏi</label>
        <textarea id="bk-q" className="input" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Chuyện tình duyên năm nay ra sao?" />
      </div>
      <div className="gq-prayer small">
        <strong>Lời khấn (đọc thầm):</strong>
        <p>
          Kính lạy cụ Nguyễn Du, kính lạy nàng Kiều. Con tên là …, xin hỏi về việc …. Cúi xin cho con một lời
          trong Truyện Kiều để biết điều lành dữ.
        </p>
      </div>
      <div className={'gq-book' + (flipping ? ' flipping' : '')} aria-hidden>
        <span className="gq-page l" />
        <span className="gq-page r" />
        <span className="gq-page flip" />
      </div>
      {error && <p className="error small" role="alert">{error}</p>}
      <button type="button" className="btn gold block" onClick={go} disabled={flipping}>
        {flipping ? 'Đang lật sách…' : 'Khấn và lật sách'}
      </button>
    </section>
  );
}

function Verse({ c, dim }: { c: Couplet; dim?: boolean }) {
  return (
    <div className={'gq-verse' + (dim ? ' dim' : '')}>
      <span className="gq-line-no">{c.line}</span>
      <div>
        <div>{c.luc}</div>
        <div className="gq-bat">{c.bat}</div>
      </div>
    </div>
  );
}

function Result({ q, question }: { q: URLSearchParams; question: string }) {
  const { data, loading, error } = useTool<Data>('boi-kieu', q);
  if (!data) return <ToolStatus loading={loading} error={error} />;
  const { prev, cur, next } = data;
  return (
    <>
      <section className="card">
        <div className="gq-lot-head">
          <h2 style={{ margin: 0 }}>Câu {cur.line}–{cur.line + 1}</h2>
          <span className={`pill ${data.tone}`}>{data.toneLabel}</span>
        </div>
        {question && <p className="small" style={{ margin: '6px 0 0' }}>Bạn hỏi: “{question}”</p>}
        <div className="gq-kieu">
          {prev && <Verse c={prev} dim />}
          <Verse c={cur} />
          {next && <Verse c={next} dim />}
        </div>
        <div className="reading">
          <h3>Gợi ý luận</h3>
          <p>{data.hint}</p>
        </div>
        <p className="hint">Câu được bói in đậm; câu mờ là đoạn liền kề để hiểu ngữ cảnh.</p>
        <button type="button" className="btn ghost block" style={{ marginTop: 8 }} onClick={() => setHashQuery({ q: question })}>
          Hỏi việc khác
        </button>
      </section>
      <AiReading
        key={q.toString()}
        toolName="Bói Kiều"
        toolId="boi-kieu"
        query={q.toString()}
        question={question || undefined}
        suggestions={['Đoạn thơ này nằm trong hoàn cảnh nào của Kiều?', 'Tôi nên làm gì tiếp theo?', 'Có điều gì cần tránh?']}
      />
      <p className="footer-note">Bói Kiều là thú chơi văn hóa dân gian, lấy thơ Nguyễn Du để chiêm nghiệm. Hãy xem như lời gợi ý.</p>
    </>
  );
}
