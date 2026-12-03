import { useState } from 'react';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { go } from '../../lib/nav';
import { useTool } from '../../lib/useTool';
import { findTool } from '../registry';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tarot/api';
import { CardSheet, CardView, OrientTag } from './parts';
import './tarot.css';
import ToolIcon from '../../components/ToolIcon';

type Data = ToolData<typeof handlers, 'tarot'>;

export default function TarotDaily() {
  const res = useTool<Data>('tarot', '');
  const tool = findTool('tarot');
  return (
    <div className="page">
      {res.data ? <Daily r={res.data} /> : (
        <>
          {tool && (
            <div className="tool-intro">
              <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
              <div>
                <strong>{tool.title}</strong>
                <div className="muted small">{tool.desc}</div>
              </div>
            </div>
          )}
          <ToolStatus loading={res.loading} error={res.error} />
        </>
      )}
    </div>
  );
}

function Daily({ r }: { r: Data }) {
  const d = r.drawn;
  const c = d.card;
  const [flipped, setFlipped] = useState(false);
  const [sheet, setSheet] = useState(false);
  const tool = findTool('tarot');

  return (
    <>
      {tool && (
        <div className="tool-intro">
          <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
          <div>
            <strong>{tool.title}</strong>
            <div className="muted small">Một lá cho ngày {r.date}{r.profileName ? ` · dành cho ${r.profileName}` : ''}</div>
          </div>
        </div>
      )}

      <section className="card tr-daily">
        <CardView
          d={d}
          size="lg"
          flipped={flipped}
          onClick={() => (flipped ? setSheet(true) : setFlipped(true))}
          label={flipped ? undefined : 'Chạm để lật lá bài hôm nay'}
        />
        {!flipped ? (
          <>
            <h2>Lá bài hôm nay của bạn</h2>
            <p className="small muted" style={{ margin: 0 }}>Hít một hơi, nghĩ về ngày hôm nay rồi chạm để lật bài.</p>
            <button className="btn gold" onClick={() => setFlipped(true)}>Lật bài</button>
          </>
        ) : (
          <>
            <h2>{c.vi} <OrientTag reversed={d.reversed} /></h2>
            <div className="small muted">{c.en} · {c.suitLine}</div>
          </>
        )}
      </section>

      {flipped && (
        <>
          <section className="card reading">
            <h2>Thông điệp hôm nay</h2>
            <p>{r.meaning}</p>
            <div className="table-wrap">
              <table className="kv">
                <tbody>
                  <tr><th>Từ khóa</th><td>{r.keywords}</td></tr>
                  <tr><th>Cần lưu ý</th><td>{r.caution}</td></tr>
                  <tr><th>Tình cảm</th><td>{c.love}</td></tr>
                  <tr><th>Công việc</th><td>{c.work}</td></tr>
                  <tr><th>Tài chính</th><td>{c.money}</td></tr>
                </tbody>
              </table>
            </div>
            <p className="tr-advice" style={{ marginTop: 10 }}>“{c.advice}”</p>
            <p className="hint" style={{ margin: 0 }}>Lá bài cố định trong ngày — quay lại vào ngày mai để nhận lá mới.</p>
          </section>

          <AiReading
            key={r.date + c.id}
            toolName="Tarot hôm nay"
            toolId="tarot"
            query=""
            ctaLabel="Bói bằng AI"
            suggestions={['Hôm nay tôi nên tránh điều gì?', 'Lá này nói gì về tình cảm của tôi?', 'Việc nên làm nhất hôm nay?']}
          />
        </>
      )}

      <section className="card">
        <h2>Trải bài theo chủ đề</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Đặt câu hỏi, chọn 1, 3 hoặc 5 lá và tự tay rút bài.</p>
        <div className="tr-topics">
          {r.topics.map((t) => {
            const tt = findTool(t.toolId);
            return (
              <button key={t.key} type="button" onClick={() => go(`#/cc/${t.toolId}`)}>
                <strong>{tt && <ToolIcon name={tt.icon} size={16} />} {tt?.title ?? t.title}</strong>
                <span>{tt?.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      <p className="footer-note">Tarot là công cụ chiêm nghiệm để tham khảo, không thay thế quyết định của chính bạn.</p>

      {sheet && <CardSheet d={d} onClose={() => setSheet(false)} />}
    </>
  );
}
