import { useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/gieoque/api';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import { hasSeed, newSeedFromBackend, ToolIntro } from './common';
import './gieoque.css';

type Data = ToolData<typeof handlers, 'boi-bai-tay'>;
type Card = NonNullable<Data['spread']>['cards'][number]['card'];

/** Nhãn tĩnh 3 vị trí trải bài. */
const POS = ['Quá khứ', 'Hiện tại', 'Tương lai'];
const DECK_SIZE = 52;

/** Đọc vị trí các lá đã chọn từ URL (?p=3,17,40): tối đa 3, không trùng. */
function readPicks(p: string | null): number[] {
  const out: number[] = [];
  for (const x of (p ?? '').split(',')) {
    if (!/^\d+$/.test(x)) continue;
    const n = Number(x);
    if (n < DECK_SIZE && !out.includes(n)) out.push(n);
    if (out.length === 3) break;
  }
  return out;
}

export default function BoiBaiTay() {
  const q = useHashQuery();
  const question = q.get('q') ?? '';

  return (
    <div className="page">
      <ToolIntro id="boi-bai-tay" />
      {!hasSeed(q) ? <Start initialQ={question} /> : <Table q={q} question={question} />}
    </div>
  );
}

function Start({ initialQ }: { initialQ: string }) {
  const [question, setQuestion] = useState(initialQ);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const shuffle = async () => {
    setBusy(true);
    setError('');
    try {
      const s = String(await newSeedFromBackend('boi-bai-tay'));
      setHashQuery(question.trim() ? { q: question.trim(), s } : { s });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section className="card form">
      <p className="small muted" style={{ margin: 0 }}>
        Nghĩ về điều bạn muốn biết, xào bài rồi chọn 3 lá úp: Quá khứ – Hiện tại – Tương lai.
      </p>
      <div className="field">
        <label htmlFor="bt-q">Điều bạn muốn hỏi (không bắt buộc)</label>
        <input id="bt-q" className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Chuyện tình cảm sắp tới thế nào?" />
      </div>
      <div className="gq-deck-stack" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="gq-back" style={{ transform: `translate(${i * 3}px, ${-i * 2}px) rotate(${(i - 2) * 3}deg)` }} />)}
      </div>
      {error && <p className="error small" role="alert">{error}</p>}
      <button type="button" className="btn gold block" onClick={shuffle} disabled={busy}>
        Xào bài
      </button>
    </section>
  );
}

function CardFace({ c, big }: { c: Card; big?: boolean }) {
  return (
    <div className={'gq-face' + (c.red ? ' red' : '') + (big ? ' big' : '')} aria-label={c.name}>
      <span className="gq-corner">{c.rank}<br />{c.symbol}</span>
      <span className="gq-pip">{c.symbol}</span>
    </div>
  );
}

function Table({ q, question }: { q: URLSearchParams; question: string }) {
  const seed = q.get('s')!;
  const picks = readPicks(q.get('p'));
  const done = picks.length === 3;

  const update = (next: number[] | null, newS?: number) => {
    const p: Record<string, string> = { s: newS !== undefined ? String(newS) : seed };
    if (question) p.q = question;
    if (next && next.length) p.p = next.join(',');
    setHashQuery(p);
  };
  const reshuffle = () => newSeedFromBackend('boi-bai-tay').then((s) => update(null, s), () => undefined);
  const tap = (i: number) => {
    if (done || picks.includes(i)) return;
    update([...picks, i]);
  };

  return (
    <>
      {!done && (
        <section className="card">
          <div className="gq-lot-head">
            <h2 style={{ margin: 0 }}>Chọn lá thứ {picks.length + 1}</h2>
            <span className="pill mid">{POS[picks.length]}</span>
          </div>
          {question && <p className="small" style={{ margin: '6px 0 0' }}>Bạn hỏi: “{question}”</p>}
          <div className="gq-grid" role="list">
            {Array.from({ length: DECK_SIZE }, (_, i) => {
              const k = picks.indexOf(i);
              return (
                <button
                  key={i}
                  type="button"
                  role="listitem"
                  className={'gq-back' + (k >= 0 ? ' picked' : '')}
                  onClick={() => tap(i)}
                  aria-label={k >= 0 ? `Đã chọn: ${POS[k]}` : `Lá úp số ${i + 1}`}
                >
                  {k >= 0 ? k + 1 : ''}
                </button>
              );
            })}
          </div>
          <div className="row-2" style={{ marginTop: 12 }}>
            <button type="button" className="btn ghost" onClick={reshuffle}>Xào lại</button>
            <button type="button" className="btn ghost" disabled={!picks.length} onClick={() => update(picks.slice(0, -1))}>Bỏ lá vừa chọn</button>
          </div>
        </section>
      )}
      {done && <Spread q={q} question={question} onAgain={reshuffle} />}
    </>
  );
}

function Spread({ q, question, onAgain }: { q: URLSearchParams; question: string; onAgain: () => void }) {
  const { data, loading, error } = useTool<Data>('boi-bai-tay', q);
  const r = data?.spread;
  if (!r) return <ToolStatus loading={loading} error={error} />;
  return (
    <>
      <section className="card">
        <div className="gq-lot-head">
          <h2 style={{ margin: 0 }}>Trải bài 3 lá</h2>
          <span className={`pill ${r.tone}`}>{r.verdict}</span>
        </div>
        {question && <p className="small" style={{ margin: '6px 0 0' }}>Bạn hỏi: “{question}”</p>}
        <div className="gq-spread">
          {r.cards.map(({ pos, card }) => (
            <div key={pos} className="gq-slot">
              <span className="small muted">{pos}</span>
              <CardFace c={card} big />
              <strong className="small">{card.name}</strong>
            </div>
          ))}
        </div>
        <div className="reading">
          {r.cards.map(({ pos, card }) => (
            <p key={pos}>
              <strong>{pos} – {card.name}:</strong> {card.meaning}
            </p>
          ))}
          <h3>Tổng quan</h3>
          {r.notes.map((n) => <p key={n}>{n}</p>)}
        </div>
        <button type="button" className="btn ghost block" style={{ marginTop: 8 }} onClick={onAgain}>Xào bài, bói lại</button>
      </section>
      <AiReading
        key={q.toString()}
        toolName="Bói bài tây"
        toolId="boi-bai-tay"
        query={q.toString()}
        question={question || undefined}
        suggestions={['Lá tương lai khuyên tôi điều gì?', 'Chuyện tình cảm thì sao?', 'Tôi nên chú ý điều gì nhất?']}
      />
      <p className="footer-note">Bói bài tây mang tính giải trí và chiêm nghiệm, không thay thế quyết định của bạn.</p>
    </>
  );
}
