// Vận 7 ngày (trang chủ): điểm từng ngày do backend chấm (theo tuổi trong hồ sơ nếu có). Ở đây chỉ vẽ.
import { useLayoutEffect, useRef, useState } from 'react';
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
/**
 * Trục dọc chạy từ điểm thấp nhất đến điểm cao nhất của 7 ngày (không phải 0–100), để đường cong
 * lên xuống rõ hơn. 7 ngày bằng điểm nhau thì vẽ đường thẳng giữa khung.
 */
function scaleY(scores: number[]) {
  const lo = Math.min(...scores);
  const hi = Math.max(...scores);
  const y = (score: number) => (hi === lo ? (TOP + BOTTOM) / 2 : BOTTOM - ((score - lo) / (hi - lo)) * (BOTTOM - TOP));
  /** Mốc tham chiếu (Tốt / Cẩn trọng) chỉ vẽ khi nằm trong khoảng điểm. */
  const inRange = (score: number) => hi > lo && score >= lo && score <= hi;
  return { y, inRange };
}

type Pt = [number, number];

/** Các đoạn Bézier của đường cong mượt qua các điểm (Catmull-Rom → Bézier). */
function segments(pts: Pt[]): [Pt, Pt, Pt, Pt][] {
  const out: [Pt, Pt, Pt, Pt][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    out.push([p1, c1, c2, p2]);
  }
  return out;
}

const pathOf = (segs: [Pt, Pt, Pt, Pt][]) =>
  `M${segs[0][0][0]},${segs[0][0][1]}` + segs.map(([, c1, c2, p]) => ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p[0]},${p[1]}`).join('');

/** Lấy mẫu dày trên đường cong để biết chỗ nào trống mà đặt nhãn. */
function sample(segs: [Pt, Pt, Pt, Pt][]): Pt[] {
  const out: Pt[] = [];
  for (const [a, b, c, d] of segs)
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
      ]);
    }
  return out;
}

type Box = { x0: number; y0: number; x1: number; y1: number };
/**
 * Kích thước tính bằng px trên màn hình, không phóng theo bề ngang biểu đồ: chữ nhãn mốc (nhích nhẹ từ 10 lên 11px
 * khi biểu đồ rộng) và bán kính chấm điểm (thường / đang chọn).
 */
const labelPx = (chartPx: number) => Math.min(11, Math.max(10, chartPx / 40));
const DOT_PX = 4.5;
const DOT_ON_PX = 6.5;
const labelWidth = (t: string, font: number) => t.length * font * 0.78 + 4 * (font / 9);
const dist = (p: Pt, b: Box) => Math.hypot(Math.max(b.x0 - p[0], 0, p[0] - b.x1), Math.max(b.y0 - p[1], 0, p[1] - b.y1));
const overlap = (a: Box, b: Box) => a.x0 < b.x1 + 4 && b.x0 < a.x1 + 4 && a.y0 < b.y1 + 2 && b.y0 < a.y1 + 2;

/**
 * Chọn chỗ đặt nhãn mốc (sát trên hoặc dưới đường kẻ mốc) sao cho xa đường cong và các điểm nhất.
 * Ưu tiên hai đầu khung; giữa khung chỉ dùng khi hai đầu bị đường cong che.
 */
function placeLabel(text: string, ry: number, curve: Pt[], dots: Pt[], taken: Box[], preferBelow: boolean, font: number, dotR: number): Box {
  const w = labelWidth(text, font);
  const h = font + 1;
  const xs = [PX, W - PX - w];
  for (let v = PX + 4; v < W - PX - w; v += 4) xs.push(v);
  // Sát đường mốc trước; nếu không còn chỗ thì lùi xa thêm một chút.
  const near = preferBelow ? [ry + 2, ry - 2 - h] : [ry - 2 - h, ry + 2];
  const ys = [...near, ...[6, 10, 14, 20, 26, 32, 40, 48].flatMap((o) => (preferBelow ? [ry + o, ry - o - h] : [ry - o - h, ry + o]))];
  let best: Box | null = null;
  let bestScore = -Infinity;
  xs.forEach((x0, xi) => {
    ys.forEach((y0, yi) => {
      const b = { x0, y0: Math.max(0, Math.min(H - h, y0)), x1: x0 + w, y1: Math.max(0, Math.min(H - h, y0)) + h };
      if (taken.some((t) => overlap(t, b))) return;
      const clear = Math.min(...curve.map((p) => dist(p, b)), ...dots.map((p) => dist(p, b) - dotR));
      // Đủ thoáng (≥ 3) thì xét ưu tiên: hai đầu trước, rồi phía ưu tiên trên/dưới.
      const score = Math.min(clear, 3) * 100 - (xi < 2 ? 0 : 20) - yi * 4 + clear * 0.01;
      if (score > bestScore) {
        bestScore = score;
        best = b;
      }
    });
  });
  return best ?? { x0: W - PX - w, y0: ry - 2 - h, x1: W - PX, y1: ry - 2 };
}

function Chart({ r, sel, onSel, y, inRange }: { r: Data; sel: number; onSel: (i: number) => void } & ReturnType<typeof scaleY>) {
  // Biểu đồ co giãn theo bề ngang (viewBox), nên đổi cỡ chữ px cố định sang đơn vị của viewBox.
  const ref = useRef<SVGSVGElement>(null);
  const [unit, setUnit] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => el.clientWidth && setUnit(W / el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const font = labelPx(W / unit) * unit;
  const pts = r.days.map((d, i) => [x(i), y(d.score)] as Pt);
  const segs = segments(pts);
  const line = pathOf(segs);
  const curve = sample(segs);
  const labels: { cls: string; text: string; b: Box }[] = [];
  const marks = [
    { cls: 'good', text: 'Tốt', v: r.goodAt, below: false },
    { cls: 'bad', text: 'Cẩn trọng', v: r.carefulAt, below: true },
  ];
  for (const m of marks)
    if (inRange(m.v)) labels.push({ cls: m.cls, text: m.text, b: placeLabel(m.text.toUpperCase(), y(m.v), curve, pts, labels.map((l) => l.b), m.below, font, DOT_ON_PX * unit) });
  return (
    <svg ref={ref} className="v7-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={r.aria}>
      <defs>
        <linearGradient id="v7-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0.34" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {inRange(r.goodAt) && <line className="v7-ref good" x1={PX} x2={W - PX} y1={y(r.goodAt)} y2={y(r.goodAt)} />}
      {inRange(r.carefulAt) && <line className="v7-ref bad" x1={PX} x2={W - PX} y1={y(r.carefulAt)} y2={y(r.carefulAt)} />}
      <path d={`${line} L${x(6)},${BOTTOM + 8} L${x(0)},${BOTTOM + 8} Z`} fill="url(#v7-fill)" />
      <path d={line} className="v7-line" />
      <line className="v7-cursor" x1={x(sel)} x2={x(sel)} y1={y(r.days[sel].score)} y2={BOTTOM + 8} />
      {/* Nhãn mốc vẽ sau đường cong, có viền nền để không bao giờ bị đường đè lên chữ. */}
      {labels.map((l) => (
        <text key={l.cls} className={'v7-label ' + l.cls} x={l.b.x0} y={l.b.y1 - 1.5 * unit} fontSize={font} strokeWidth={3 * unit} aria-hidden>
          {l.text}
        </text>
      ))}
      {r.days.map((d, i) => (
        <circle
          key={d.iso}
          cx={x(i)}
          cy={y(d.score)}
          r={(i === sel ? DOT_ON_PX : DOT_PX) * unit}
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
  const sc = scaleY(r.days.map((x) => x.score));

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
        <Chart r={r} sel={sel} onSel={setSel} {...sc} />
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
