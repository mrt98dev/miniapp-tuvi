import { useState } from 'react';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/doisong/api';
import { ToolIntro } from '../quaanh/common';
import './doisong.css';

type List = ToolData<typeof handlers, 'van-khan'>;
type VK = ToolData<typeof handlers, 'van-khan.bai'>;

const FONT_KEY = 'tuvi_vankhan_font';
const readFont = () => {
  try {
    const v = Number(localStorage.getItem(FONT_KEY));
    return v >= 14 && v <= 26 ? v : 17;
  } catch {
    return 17;
  }
};

function Reader({ v }: { v: VK }) {
  const [font, setFont] = useState(readFont);
  const [copied, setCopied] = useState(false);

  const changeFont = (d: number) => {
    const f = Math.min(26, Math.max(14, font + d));
    setFont(f);
    try {
      localStorage.setItem(FONT_KEY, String(f));
    } catch { /* bỏ qua */ }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${v.title}\n\n${v.text}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* trình duyệt chặn */ }
  };

  return (
    <div className="page">
      <button type="button" className="link-btn" onClick={() => setHashQuery({})}>‹ Danh sách văn khấn</button>
      <section className="card">
        <h2>{v.title}</h2>
        <table className="kv small">
          <tbody>
            <tr><th>Khi nào</th><td>{v.when}</td></tr>
            <tr><th>Lễ vật</th><td>{v.offerings}</td></tr>
          </tbody>
        </table>
      </section>
      <div className="ds-reader-bar">
        <button type="button" className="btn ghost small" aria-label="Chữ nhỏ hơn" onClick={() => changeFont(-1)} disabled={font <= 14}>A−</button>
        <span className="small muted">{font}px</span>
        <button type="button" className="btn ghost small" aria-label="Chữ lớn hơn" onClick={() => changeFont(1)} disabled={font >= 26}>A+</button>
        <button type="button" className="btn small ds-copy" onClick={copy}>{copied ? 'Đã chép ✓' : 'Sao chép'}</button>
      </div>
      <section className="card ds-khan" style={{ fontSize: font }}>
        {v.text.split('\n').map((line, i) => (line ? <p key={i}>{line}</p> : <br key={i} />))}
      </section>
      <p className="footer-note">Thay các chỗ "……" bằng thông tin của gia đình. Khấn với lòng thành kính là quan trọng nhất; lễ vật tùy tâm, không cần cầu kỳ.</p>
    </div>
  );
}

function Open({ id }: { id: string }) {
  const res = useTool<VK>('van-khan.bai', new URLSearchParams({ bai: id }));
  if (res.data) return <Reader v={res.data} />;
  return (
    <div className="page">
      <button type="button" className="link-btn" onClick={() => setHashQuery({})}>‹ Danh sách văn khấn</button>
      <ToolStatus loading={res.loading} error={res.error} />
    </div>
  );
}

export default function VanKhan() {
  const hq = useHashQuery();
  const bai = hq.get('bai');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | undefined>();
  const lq = new URLSearchParams();
  if (q.trim()) lq.set('tim', q.trim());
  if (cat) lq.set('loai', cat);
  const res = useTool<List>('van-khan', lq, { skip: !!bai });
  // Giữ danh sách cũ trong lúc chờ kết quả tìm mới.
  const [last, setLast] = useState<List | undefined>();
  if (res.data && res.data !== last) setLast(res.data);
  const r = res.data ?? last;

  if (bai) return <Open id={bai} />;

  return (
    <div className="page">
      <ToolIntro id="van-khan" />
      <section className="card">
        <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm: rằm, Thần Tài, nhập trạch…" aria-label="Tìm văn khấn" />
        {r && (
          <div className="chips ds-cats">
            <button type="button" className={'chip' + (!cat ? ' on' : '')} aria-pressed={!cat} onClick={() => setCat(undefined)}>Tất cả</button>
            {r.cats.map(({ id, label }) => (
              <button key={id} type="button" className={'chip' + (cat === id ? ' on' : '')} aria-pressed={cat === id} onClick={() => setCat(cat === id ? undefined : id)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      {!r && <ToolStatus loading={res.loading} error={res.error} />}
      {r && r.total === 0 && <div className="card muted">Không tìm thấy bài văn khấn phù hợp.</div>}
      {r?.groups.map((g) => (
        <section key={g.id} className="card">
          <h2>{g.label}</h2>
          <div className="ds-list">
            {g.items.map((v) => (
              <button key={v.id} type="button" className="ds-row" onClick={() => setHashQuery({ bai: v.id })}>
                <span>
                  <strong>{v.title}</strong>
                  <span className="small muted">{v.when}</span>
                </span>
                <span aria-hidden className="ds-arrow">›</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
