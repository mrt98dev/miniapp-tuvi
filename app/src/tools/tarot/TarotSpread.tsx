import { useEffect, useState } from 'react';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { fetchTool, useTool } from '../../lib/useTool';
import { findTool } from '../registry';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tarot/api';
import { CardSheet, CardView, OrientTag } from './parts';
import './tarot.css';
import ToolIcon from '../../components/ToolIcon';

export type TarotTopic = 'tinh-yeu' | 'cong-viec' | 'tai-chinh' | 'ban-than' | 'moi-quan-he' | 'tuan-thang';
type SpreadSize = 1 | 3 | 5;
type Data = ToolData<typeof handlers, 'tarot-tinh-yeu'>;
type Deal = ToolData<typeof handlers, 'tarot.draw'>;

const DECK_SIZE = 12;

export default function TarotSpread({ topic }: { topic: TarotTopic }) {
  const q = useHashQuery();
  const toolId = `tarot-${topic}`;
  const tool = findTool(toolId);
  const res = useTool<Data>(toolId, q);
  const data = res.data;

  return (
    <div className="page">
      {tool && (
        <div className="tool-intro">
          <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
          <div>
            <strong>{tool.title}</strong>
            <div className="muted small">Bộ Rider-Waite 78 lá · trải 1, 3 hoặc 5 lá</div>
          </div>
        </div>
      )}
      {!data ? (
        <ToolStatus loading={res.loading} error={res.error} />
      ) : data.cards ? (
        <Result toolId={toolId} query={q.toString()} r={data} cards={data.cards} />
      ) : (
        <Draw key={q.toString()} r={data} />
      )}
    </div>
  );
}

function Draw({ r }: { r: Data }) {
  const t = r;
  const [question, setQuestion] = useState(r.question);
  const [size, setSize] = useState<SpreadSize>(r.size as SpreadSize);
  const [taken, setTaken] = useState<number[]>([]);
  const [shuffleKey, setShuffleKey] = useState(0);
  // Bộ lá được backend rút sẵn cho mỗi lần xào; chạm lá úp nào thì lật lần lượt các lá này.
  const [deal, setDeal] = useState<Deal | null>(null);
  const [dealError, setDealError] = useState('');
  const positions = r.positionsBySize[size];
  const picks = deal ? deal.cards.slice(0, taken.length) : [];
  const full = !!deal && picks.length === size;

  useEffect(() => {
    let live = true;
    setDeal(null);
    setDealError('');
    fetchTool<Deal>('tarot.draw', `n=${size}`)
      .then((d) => live && setDeal(d))
      .catch((e: Error) => live && setDealError(e.message));
    return () => {
      live = false;
    };
  }, [size, shuffleKey]);

  useEffect(() => {
    if (!full || !deal) return;
    const id = setTimeout(() => {
      const p: Record<string, string> = { n: String(size), c: deal.c };
      if (question.trim()) p.q = question.trim();
      setHashQuery(p);
    }, 900);
    return () => clearTimeout(id);
  }, [full, deal, size, question]);

  const reshuffle = () => {
    setTaken([]);
    setShuffleKey((k) => k + 1);
  };

  const pick = (slot: number) => {
    if (!deal || full || taken.includes(slot)) return;
    setTaken((ts) => [...ts, slot]);
  };

  return (
    <>
      <section className="card">
        <div className="tr-step"><b>1</b><h2>Câu hỏi của bạn</h2></div>
        <textarea
          className="input tr-q"
          placeholder={`Hỏi về ${t.title.toLowerCase()}… (không bắt buộc)`}
          value={question}
          maxLength={300}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="tr-sugg">
          {t.suggestions.map((s) => (
            <button key={s} type="button" className={question === s ? 'on' : ''} onClick={() => setQuestion(s)}>{s}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="tr-step"><b>2</b><h2>Chọn số lá</h2></div>
        <div className="seg" role="radiogroup">
          {([1, 3, 5] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={size === n}
              className={size === n ? 'on' : ''}
              onClick={() => {
                setSize(n);
                reshuffle();
              }}
            >
              {n} lá
            </button>
          ))}
        </div>
        <p className="hint" style={{ margin: '8px 0 0' }}>{positions.join(' · ')}</p>
      </section>

      <section className="card">
        <div className="tr-step"><b>3</b><h2>Tập trung vào câu hỏi và chạm {size} lá</h2></div>
        <div key={shuffleKey} className={'tr-deck' + (shuffleKey ? ' shuffle' : '')}>
          {Array.from({ length: DECK_SIZE }, (_, i) => (
            <CardView
              key={i}
              size="sm"
              flipped={false}
              className={taken.includes(i) ? 'taken' : ''}
              disabled={!deal || full || taken.includes(i)}
              onClick={() => pick(i)}
              label={`Lá úp số ${i + 1}`}
            />
          ))}
        </div>
        <div className="tr-slots">
          {positions.map((p, i) => (
            <div key={p} className="tr-slot">
              {picks[i] ? <CardView d={picks[i]} size="md" /> : <div className="tr-ph" />}
              <span>{p}</span>
            </div>
          ))}
        </div>
        <p className="tr-progress" aria-live="polite">
          {full ? 'Đang lật bài…' : `Đã rút ${picks.length}/${size} lá`}
        </p>
        {dealError && <ToolStatus error={dealError} onRetry={reshuffle} />}
        <button type="button" className="btn ghost block" style={{ marginTop: 10 }} onClick={reshuffle}>
          Xào lại bộ bài
        </button>
      </section>
    </>
  );
}

function Result({ toolId, query, r, cards }: { toolId: string; query: string; r: Data; cards: NonNullable<Data['cards']> }) {
  const question = r.question;
  const [open, setOpen] = useState<number | null>(null);
  const redo = (keepQuestion: boolean) => {
    const p: Record<string, string> = { n: String(cards.length) };
    if (keepQuestion && question) p.q = question;
    setHashQuery(p);
  };

  return (
    <>
      <section className="card">
        {question && <p className="tr-question">“{question}”</p>}
        <div className="tr-spread">
          {cards.map((x, i) => (
            <div key={x.drawn.card.id} className="tr-slot">
              <CardView d={x.drawn} size="md" onClick={() => setOpen(i)} />
              <span>{x.position}</span>
            </div>
          ))}
        </div>
        <p className="hint" style={{ textAlign: 'center', margin: '8px 0 0' }}>Chạm vào lá bài để xem đầy đủ ý nghĩa.</p>
      </section>

      <section className="card">
        <h2>Ý nghĩa từng lá</h2>
        {cards.map((x, i) => {
          const d = x.drawn;
          const c = d.card;
          return (
            <div key={c.id} className="tr-pos">
              <CardView d={d} size="sm" onClick={() => setOpen(i)} />
              <div>
                <div className="tr-label">{x.position}</div>
                <h3>{c.vi} <OrientTag reversed={d.reversed} /></h3>
                <div className="chips">
                  {x.keywords.map((k) => <span key={k} className="chip">{k}</span>)}
                </div>
                <p>{x.meaning}</p>
                {x.focus && <p><b>{r.focusLabel}:</b> {x.focus}</p>}
                <p className="tr-advice">“{c.advice}”</p>
              </div>
            </div>
          );
        })}
      </section>

      <div className="tr-actions">
        <button className="btn ghost" onClick={() => redo(true)}>Rút lại</button>
        <button className="btn ghost" onClick={() => redo(false)}>Hỏi câu khác</button>
      </div>

      <AiReading
        key={query}
        toolName={'Tarot ' + r.title.toLowerCase()}
        toolId={toolId}
        query={query}
        question={question || undefined}
        ctaLabel="Bói bằng AI"
        suggestions={['Lá nào quan trọng nhất?', 'Tôi nên làm gì tiếp theo?', 'Kết quả này có thể thay đổi không?']}
      />

      <p className="footer-note">Tarot là công cụ chiêm nghiệm, giúp bạn nhìn vấn đề từ nhiều góc — quyết định cuối cùng vẫn là của bạn.</p>

      {open !== null && <CardSheet d={cards[open].drawn} position={cards[open].position} onClose={() => setOpen(null)} />}
    </>
  );
}
