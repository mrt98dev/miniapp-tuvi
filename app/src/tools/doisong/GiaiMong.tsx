import { useEffect, useState } from 'react';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/doisong/api';
import { ToolIntro } from '../quaanh/common';
import './doisong.css';

type Search = ToolData<typeof handlers, 'giai-mong'>;
type Story = ToolData<typeof handlers, 'giai-mong.mo'>;
type Dream = Search['items'][number];

function DreamItem({ d }: { d: Dream }) {
  return (
    <div className="ds-dream">
      <div className="ds-dream-head">
        <strong>{d.title}</strong>
        <span className="ds-nums">{d.numbers.map((n) => <span key={n} className="pill">{n}</span>)}</span>
      </div>
      <p className="small" style={{ margin: '4px 0 0' }}>{d.meaning}</p>
    </div>
  );
}

/** Giữ giá trị sau một khoảng ngắn, tránh gọi backend mỗi lần gõ phím. */
function useDebounced<T>(v: T, ms: number): T {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

/** Giữ dữ liệu lần trước trong lúc chờ kết quả mới (khỏi nháy trang). */
function useLast<T>(v: T | undefined): T | undefined {
  const [last, setLast] = useState(v);
  if (v !== undefined && v !== last) setLast(v);
  return v ?? last;
}

function StoryResult({ story }: { story: string }) {
  const query = new URLSearchParams({ mo: story }).toString();
  const res = useTool<Story>('giai-mong.mo', query);
  if (!res.data) return <ToolStatus loading={res.loading} error={res.error} />;
  const matched = res.data.matched;
  return (
    <>
      {matched.length > 0 && (
        <section className="card">
          <h2>Hình ảnh trong giấc mơ</h2>
          {matched.map((d) => <DreamItem key={d.key} d={d} />)}
        </section>
      )}
      <AiReading
        key={story}
        toolName="Giải mộng"
        toolId="giai-mong"
        dataKey="giai-mong.mo"
        query={query}
        question={story}
        ctaLabel="Nhờ AI giải giấc mơ"
        suggestions={['Giấc mơ này là điềm tốt hay xấu?', 'Tôi nên làm gì sau giấc mơ này?', 'Vì sao tôi hay mơ như vậy?']}
      />
    </>
  );
}

export default function GiaiMong() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | undefined>();
  const [limit, setLimit] = useState(30);
  const [draft, setDraft] = useState('');
  const [story, setStory] = useState('');

  const tim = useDebounced(q.trim(), 250);
  const sq = new URLSearchParams();
  if (tim) sq.set('tim', tim);
  if (cat) sq.set('loai', cat);
  if (limit !== 30) sq.set('n', String(limit));
  const res = useTool<Search>('giai-mong', sq.toString());
  const r = useLast(res.data);

  return (
    <div className="page">
      <ToolIntro id="giai-mong" />

      <section className="card form">
        <h2 style={{ margin: 0 }}>Kể giấc mơ của bạn</h2>
        <textarea
          className="input ds-textarea"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="VD: Tôi mơ thấy mình đi trên cầu, có con rắn vàng bò theo rồi trời đổ mưa…"
          maxLength={1500}
        />
        <button type="button" className="btn gold" disabled={draft.trim().length < 5} onClick={() => setStory(draft.trim())}>
          Giải mộng
        </button>
      </section>

      {story && <StoryResult key={story} story={story} />}

      <section className="card">
        <h2>Từ điển giải mộng</h2>
        <input
          className="input"
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setLimit(30);
          }}
          placeholder="Tìm: rắn, răng, nước, người chết…"
          aria-label="Tìm giấc mơ"
        />
        {r ? (
          <>
            <div className="chips ds-cats">
              <button type="button" className={'chip' + (!cat ? ' on' : '')} aria-pressed={!cat} onClick={() => { setCat(undefined); setLimit(30); }}>Tất cả</button>
              {r.cats.map(({ id, label }) => (
                <button key={id} type="button" className={'chip' + (cat === id ? ' on' : '')} aria-pressed={cat === id} onClick={() => { setCat(cat === id ? undefined : id); setLimit(30); }}>
                  {label}
                </button>
              ))}
            </div>
            <p className="hint" style={{ margin: '4px 0 8px' }}>{r.total} giấc mơ · con số theo sổ mơ dân gian, chỉ để tham khảo vui.</p>
            {r.total === 0 && <p className="muted">Không tìm thấy — hãy kể giấc mơ ở trên để AI giải giúp bạn.</p>}
            {r.items.map((d) => <DreamItem key={d.key} d={d} />)}
            {r.more > 0 && (
              <button type="button" className="btn ghost block" onClick={() => setLimit((l) => l + 30)}>
                Xem thêm ({r.more})
              </button>
            )}
          </>
        ) : (
          <ToolStatus loading={res.loading} error={res.error} />
        )}
      </section>

      <p className="footer-note">Giải mộng là quan niệm dân gian để tham khảo. Giấc mơ thường phản ánh cảm xúc và suy nghĩ hằng ngày của bạn.</p>
    </div>
  );
}
