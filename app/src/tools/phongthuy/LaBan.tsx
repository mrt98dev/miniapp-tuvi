import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/phongthuy/api';
import { HanhTag } from './common';
import './phongthuy.css';

type Data = ToolData<typeof handlers, 'la-ban'>;
type CompassDir = Data['compass'][number];

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
};

function sector(deg: number, r1: number, r2: number) {
  const [a, b] = [deg - 22.5, deg + 22.5];
  const [x1, y1] = pt(r2, a);
  const [x2, y2] = pt(r2, b);
  const [x3, y3] = pt(r1, b);
  const [x4, y4] = pt(r1, a);
  return `M${x1},${y1} A${r2},${r2} 0 0 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 0 ${x4},${y4} Z`;
}

/** Hướng la bàn (0–359°) → vị trí trong danh sách 8 hướng (mỗi hướng cách nhau 45°, bắt đầu từ Bắc). */
const headingIndex = (deg: number) => Math.round((((deg % 360) + 360) % 360) / 45) % 8;

function Compass({ c, dirs, heading, selected, onSelect }: {
  c: Data['cung'];
  dirs: CompassDir[];
  heading: number | null;
  selected: string | null;
  onSelect: (d: string) => void;
}) {
  return (
    <svg className="pt-compass" viewBox="-150 -158 300 308" role="img" aria-label={`La bàn bát trạch cung ${c.name}`}>
      <g className="rose" style={{ transform: `rotate(${-(heading ?? 0)}deg)` }}>
        <circle r="146" fill="var(--surface)" stroke="var(--line)" />
        {dirs.map((s) => {
          const d = s.dir;
          const [lx, ly] = pt(122, s.angle);
          const [sx, sy] = pt(88, s.angle);
          return (
            <g key={d} onClick={() => onSelect(d)} style={{ cursor: 'pointer' }}>
              <path
                d={sector(s.angle, 58, 142)}
                className={`sec ${s.good ? 'good' : 'bad'}${s.best ? ' best' : ''}`}
                strokeWidth={selected === d ? 3 : 1}
                stroke={selected === d ? 'var(--gold)' : undefined}
              />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className="lbl-dir" fill={s.angle === 0 ? 'var(--bad)' : undefined}>{s.short}</text>
              <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" className="lbl-star">{s.name}</text>
            </g>
          );
        })}
        <circle r="56" fill="var(--bg)" stroke="var(--line)" />
        <text y="-6" textAnchor="middle" style={{ fontSize: 30 }}>{c.quai}</text>
        <text y="22" textAnchor="middle" style={{ fontSize: 13, fontWeight: 700 }}>{c.name}</text>
      </g>
      {heading !== null && <path className="needle" d="M0,-156 L-8,-140 L8,-140 Z" />}
    </svg>
  );
}

type Status = 'idle' | 'on' | 'denied' | 'unsupported' | 'nodata';

function useHeading() {
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const cleanup = useRef<(() => void) | null>(null);

  useEffect(() => () => cleanup.current?.(), []);

  const start = async () => {
    type DOE = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    const D = (window as unknown as { DeviceOrientationEvent?: DOE }).DeviceOrientationEvent;
    if (!D) return setStatus('unsupported');
    if (typeof D.requestPermission === 'function') {
      try {
        if ((await D.requestPermission()) !== 'granted') return setStatus('denied');
      } catch {
        return setStatus('denied');
      }
    }
    const handler = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => {
      const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null);
      if (h !== null && h !== undefined) {
        setHeading(((h % 360) + 360) % 360);
        setStatus('on');
      }
    };
    const evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(evt, handler as EventListener);
    const timer = window.setTimeout(() => setStatus((s) => (s === 'on' ? s : 'nodata')), 3000);
    cleanup.current?.();
    cleanup.current = () => {
      window.removeEventListener(evt, handler as EventListener);
      clearTimeout(timer);
    };
  };

  const stop = () => {
    cleanup.current?.();
    cleanup.current = null;
    setHeading(null);
    setStatus('idle');
  };

  return { heading, status, start, stop };
}

function Result({ r }: { r: Data }) {
  const c = r.cung;
  const { heading, status, start, stop } = useHeading();
  const [sel, setSel] = useState<string | null>(null);
  const facingDir = heading !== null ? r.compass[headingIndex(heading)] : null;
  const facing = facingDir?.dir ?? null;
  const shown = sel ?? facing;
  const shownDir = shown ? r.compass.find((x) => x.dir === shown) ?? null : null;

  return (
    <>
      <section className="card">
        <h2>Cung phi: {c.quai} {c.name}</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">Nhóm</div>
            <div className="stat-value" style={{ fontSize: 17 }}>{c.group}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Hành của cung · hướng gốc</div>
            <div className="stat-value" style={{ fontSize: 17 }}><HanhTag h={c.hanh} /> {c.dir}</div>
          </div>
        </div>
        <p className="small muted" style={{ marginBottom: 0 }}>{r.explain}</p>
      </section>

      <section className="card">
        <h2>La bàn bát trạch</h2>
        <div className="pt-compass-wrap">
          <Compass c={c} dirs={r.compass} heading={heading} selected={shown} onSelect={setSel} />
          {status === 'on' && facingDir && (
            <p className="pt-heading" style={{ margin: 0 }}>
              Điện thoại đang hướng về <strong>{facingDir.dir}</strong> ({Math.round(heading!)}°) — <strong>{facingDir.name}</strong>
            </p>
          )}
          {status !== 'on' ? (
            <button className="btn ghost small" onClick={start}>🧭 Bật la bàn trên điện thoại</button>
          ) : (
            <button className="btn ghost small" onClick={stop}>Tắt la bàn</button>
          )}
          {status === 'denied' && <p className="error small" style={{ margin: 0 }}>Bạn chưa cho phép truy cập cảm biến hướng.</p>}
          {(status === 'unsupported' || status === 'nodata') && (
            <p className="hint" style={{ margin: 0 }}>Thiết bị không cung cấp hướng la bàn. Hãy chạm vào từng hướng trên vòng tròn để xem.</p>
          )}
          <p className="hint" style={{ margin: 0 }}>Chạm vào một hướng để xem cát hung. Muốn đo hướng nhà: đứng trong nhà, quay mặt ra cửa chính.</p>
        </div>
        {shownDir && (
          <div className={`pattern ${shownDir.good ? 'good' : 'bad'}`} style={{ marginTop: 10 }}>
            <strong>Hướng {shownDir.dir}: {shownDir.name} ({shownDir.good ? 'tốt' : 'xấu'})</strong>
            <div className="small">{shownDir.meaning}</div>
          </div>
        )}
      </section>

      <section className="card">
        <h2>8 hướng của bạn</h2>
        <div className="pt-dir-list">
          {r.directions.map((s) => (
            <div key={s.name} className={`pt-dir ${s.good ? 'good' : 'bad'}`}>
              <strong>{s.dir}</strong>
              <span>{s.name} · {s.good ? 'Tốt' : 'Xấu'}</span>
            </div>
          ))}
        </div>
        {r.directions.map((s) => (
          <details key={s.name} className="acc">
            <summary>
              <span className="t">{s.name}</span>
              <span className="s">{s.dir}</span>
            </summary>
            <div className="body small">{s.meaning}</div>
          </details>
        ))}
      </section>

      <section className="card">
        <h2>Bố trí nhà theo tuổi</h2>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              {r.advice.map((a) => (
                <tr key={a.item}><th>{a.item}</th><td>{a.text}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="footer-note">
        Bát trạch là một trường phái phong thủy dân gian, mang tính tham khảo. Với nhà nhiều người, thường lấy tuổi người trụ cột để xét hướng.
      </p>
    </>
  );
}

export default function LaBan() {
  return (
    <ToolShell<Data>
      toolId="la-ban"
      options={{ hour: 'none', gender: true, name: false }}
      aiSuggest={['Nhà tôi hướng Đông Nam có hợp không?', 'Nên kê giường thế nào?', 'Bàn thờ đặt hướng nào tốt nhất?']}
    >
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
