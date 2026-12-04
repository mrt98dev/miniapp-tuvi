// Vận 7 ngày (trang chủ): điểm từng ngày do backend chấm (theo tuổi trong hồ sơ nếu có). Ở đây chỉ vẽ.
import { useState } from 'react';
import { Sparkles, Star } from 'lucide-react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemngay/api';
import { go } from '../lib/nav';
import { getActiveProfile } from '../lib/profiles';
import { useTool } from '../lib/useTool';

type Data = ToolData<typeof handlers, 'van-7-ngay'>;
type Day = Data['days'][number];

const W = 320;
const H = 118;
const PX = 14;
const TOP = 14;
const BOTTOM = 104;
const x = (i: number) => PX + (i * (W - 2 * PX)) / 6;
const y = (score: number) => BOTTOM - (Math.max(0, Math.min(100, score)) / 100) * (BOTTOM - TOP);

/** Đường cong mượt qua các điểm (Catmull-Rom → Bézier). */
function smooth(pts: [number, number][]): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function Chart({ r, sel, onSel }: { r: Data; sel: number; onSel: (i: number) => void }) {
  const pts = r.days.map((d, i) => [x(i), y(d.score)] as [number, number]);
  const line = smooth(pts);
  return (
    <svg className="v7-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={r.aria}>
      <defs>
        <linearGradient id="v7-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0.34" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line className="v7-ref good" x1={PX} x2={W - PX} y1={y(r.goodAt)} y2={y(r.goodAt)} />
      <line className="v7-ref bad" x1={PX} x2={W - PX} y1={y(r.carefulAt)} y2={y(r.carefulAt)} />
      <path d={`${line} L${x(6)},${BOTTOM + 8} L${x(0)},${BOTTOM + 8} Z`} fill="url(#v7-fill)" />
      <path d={line} className="v7-line" />
      <line className="v7-cursor" x1={x(sel)} x2={x(sel)} y1={y(r.days[sel].score)} y2={BOTTOM + 8} />
      {r.days.map((d, i) => (
        <circle
          key={d.iso}
          cx={x(i)}
          cy={y(d.score)}
          r={i === sel ? 6 : 4}
          className={`v7-dot ${d.level}${i === sel ? ' on' : ''}`}
          onClick={() => onSel(i)}
        />
      ))}
    </svg>
  );
}

function ScoreRing({ d }: { d: Day }) {
  const c = 2 * Math.PI * 26;
  return (
    <svg className={`v7-ring ${d.level}`} viewBox="0 0 64 64" role="img" aria-label={`${d.score} trên 100 điểm`}>
      <circle cx="32" cy="32" r="26" className="track" />
      <circle cx="32" cy="32" r="26" className="bar" strokeDasharray={`${(d.score / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
      <text x="32" y="33" textAnchor="middle" dominantBaseline="middle">{d.score}</text>
    </svg>
  );
}

export default function Van7Ngay() {
  // Thêm id hồ sơ vào query để đổi hồ sơ thì tính lại (backend bỏ qua tham số này).
  const res = useTool<Data>('van-7-ngay', `p=${getActiveProfile()?.id ?? ''}`);
  const [sel, setSel] = useState(0);
  const r = res.data;
  if (!r) return <section className="card v7 muted small">{res.error || 'Đang tính vận 7 ngày…'}</section>;
  const d = r.days[sel];

  return (
    <section className="card v7">
      <div className="v7-head">
        <div>
          <div className="v7-kicker">Vận 7 ngày</div>
          {r.tuoi && <div className="small muted">{r.tuoi}</div>}
        </div>
        <button type="button" className="v7-best" onClick={() => setSel(r.best)}>
          <Star size={13} fill="currentColor" aria-hidden /> {r.bestLabel}
        </button>
      </div>

      <div className="v7-plot">
        <span className="v7-tag good" style={{ top: `${(y(r.goodAt) / H) * 100}%` }}>Tốt</span>
        <span className="v7-tag bad" style={{ top: `${(y(r.carefulAt) / H) * 100}%` }}>Cẩn trọng</span>
        <Chart r={r} sel={sel} onSel={setSel} />
      </div>

      <div className="v7-days" role="tablist" aria-label="Chọn ngày">
        {r.days.map((x, i) => (
          <button key={x.iso} type="button" role="tab" aria-selected={i === sel} className={i === sel ? 'on' : ''} onClick={() => setSel(i)}>
            <span>{x.short}</span>
            <strong>{x.d}</strong>
          </button>
        ))}
      </div>

      <div className="v7-detail">
        <div className="v7-title">
          <div>
            <strong>{d.title}</strong>
            <div className="small muted">{d.lunar}</div>
          </div>
          <ScoreRing d={d} />
        </div>
        <p className="v7-verdict">{d.verdict}</p>
        <div className="v7-pills">
          <span className={'pill ' + (d.than.startsWith('Hoàng') ? 'good' : 'bad')}>{d.than}</span>
          {d.rel && <span className={'pill ' + d.rel.tone}>{d.rel.label}</span>}
        </div>
        <dl className="v7-rows">
          <dt className="gio">Giờ tốt</dt>
          <dd>{d.hours}</dd>
          <dt className="nen">Nên</dt>
          <dd>{d.nen.join(', ')}</dd>
          <dt className="tranh">Tránh</dt>
          <dd>{d.kieng.join(', ')}</dd>
        </dl>
        {!r.personal && (
          <p className="small muted" style={{ margin: 0 }}>
            Đang chấm theo ngày chung. <button type="button" className="link-btn" onClick={() => go('#/ho-so')}>Thêm hồ sơ</button> để xem theo tuổi của bạn.
          </p>
        )}
        <button
          type="button"
          className="btn block"
          onClick={() => go('#/hoi-ai?q=' + encodeURIComponent(`${sel === 0 ? 'Hôm nay' : d.title} (${d.lunar}) tôi nên làm gì và tránh gì?`))}
        >
          <Sparkles size={16} aria-hidden style={{ verticalAlign: -3 }} /> Hỏi AI về {sel === 0 ? 'hôm nay' : `ngày ${d.dm}`}
        </button>
      </div>
    </section>
  );
}
