import { useState } from 'react';
import { go } from '../lib/nav';
import { loadHistory, removeHistory } from '../lib/params';
import { GroupGrid, ToolCard } from './Catalog';
import { SAMPLE_QUESTIONS } from './AskAi';
import { TOOLS, findTool } from '../tools/registry';
import ToolIcon from './ToolIcon';

const FEATURED = ['la-so-tu-vi', 'tu-vi-tron-doi', 'bat-tu', 'xem-van-han-nam', 'tu-vi-hang-ngay', 'than-so-hoc'];

export default function Home() {
  const [history, setHistory] = useState(loadHistory);
  const [ask, setAsk] = useState('');

  return (
    <div className="page">
      <section className="hero">
        <h2>Khám phá vận mệnh cùng AI</h2>
        <p>Hỏi bằng lời của bạn — AI đọc hồ sơ, kết hợp tử vi, bát tự, thần số học, xem ngày để trả lời.</p>
        <form
          className="hero-ask"
          onSubmit={(e) => {
            e.preventDefault();
            if (ask.trim()) go('#/hoi-ai?q=' + encodeURIComponent(ask.trim()));
          }}
        >
          <input className="input" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Ví dụ: Năm nay tôi có nên đổi việc?" enterKeyHint="send" />
          <button className="btn gold" type="submit" disabled={!ask.trim()}>Hỏi</button>
        </form>
        <div className="hero-chips">
          {SAMPLE_QUESTIONS.slice(0, 4).map((s) => (
            <button key={s} className="chip" onClick={() => go('#/hoi-ai?q=' + encodeURIComponent(s))}>{s}</button>
          ))}
        </div>
      </section>

      <section className="quick-row">
        <button className="quick" onClick={() => go('#/tu-vi')}><span className="q-icon"><ToolIcon name={findTool('la-so-tu-vi')?.icon ?? ''} size={26} /></span>Lập lá số</button>
        <button className="quick" onClick={() => go('#/cc/xem-ngay')}><span className="q-icon"><ToolIcon name={findTool('xem-ngay')?.icon ?? ''} size={26} /></span>Xem ngày</button>
        <button className="quick" onClick={() => go('#/cc/tarot')}><span className="q-icon"><ToolIcon name={findTool('tarot')?.icon ?? ''} size={26} /></span>Tarot</button>
        <button className="quick" onClick={() => go('#/cc/xin-xam')}><span className="q-icon"><ToolIcon name={findTool('xin-xam')?.icon ?? ''} size={26} /></span>Xin xăm</button>
      </section>

      {history.length > 0 && (
        <section className="card">
          <h2>Lá số đã xem</h2>
          {history.map((h) => (
            <div className="history-item" key={h.qs}>
              <button className="link-btn" onClick={() => go('#/la-so?' + h.qs)}>
                {h.label}
              </button>
              <button
                className="btn ghost small"
                style={{ padding: '4px 10px' }}
                aria-label={`Xóa ${h.label}`}
                onClick={() => {
                  removeHistory(h.qs);
                  setHistory(loadHistory());
                }}
              >
                Xóa
              </button>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2 style={{ fontSize: 18, margin: '4px 0 10px' }}>Nổi bật</h2>
        <div className="feature-grid">
          {FEATURED.map((id) => TOOLS.find((t) => t.id === id)!).map((t) => <ToolCard key={t.id} t={t} />)}
        </div>
      </section>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '4px 0 10px' }}>
          <h2 style={{ fontSize: 18 }}>Tất cả công cụ</h2>
          <button className="link-btn" onClick={() => go('#/cong-cu')}>{TOOLS.length} công cụ ›</button>
        </div>
        <GroupGrid />
      </section>
      <p className="footer-note">Tử Vi là di sản văn hóa để tham khảo, chiêm nghiệm — không thay thế quyết định của chính bạn.</p>
    </div>
  );
}
