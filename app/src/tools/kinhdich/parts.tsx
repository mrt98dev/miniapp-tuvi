import type { HexView } from '@be/tools/kinhdich/api';
import { findTool } from '../registry';
import ToolIcon from '../../components/ToolIcon';

type Level = HexView['level'];

export function ToolIntro({ id }: { id: string }) {
  const t = findTool(id);
  if (!t) return null;
  return (
    <div className="tool-intro">
      <span className="f-icon" aria-hidden><ToolIcon name={t.icon} /></span>
      <div>
        <strong>{t.title}</strong>
        <div className="muted small">{t.desc}</div>
      </div>
    </div>
  );
}

export function LevelPill({ level, label }: { level: Level; label: string }) {
  return <span className={`pill ${level === 'cat' ? 'good' : level === 'hung' ? 'bad' : 'mid'}`}>{label}</span>;
}

/** Vẽ quẻ: hào trên cùng ở trên; bits theo thứ tự dưới → trên. */
export function HexFigure({
  bits, moving = [], values, size = 'md',
}: { bits: (number | null)[]; moving?: number[]; values?: (number | null)[]; size?: 'sm' | 'md' }) {
  return (
    <div className={`kd-hex ${size}`} role="img" aria-label="Hình quẻ">
      {[5, 4, 3, 2, 1, 0].map((i) => {
        const b = bits[i];
        const mv = moving.includes(i + 1);
        const v = values?.[i];
        return (
          <div key={i} className={`kd-line${b === null || b === undefined ? ' empty' : b ? ' yang' : ' yin'}${mv ? ' moving' : ''}`}>
            <span className="bar" />
            {b !== null && b !== undefined && <span className="bar" />}
            <span className="mark" aria-hidden>{mv ? (v === 9 || (v === undefined && b) ? '○' : '×') : ''}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Thẻ một quẻ: hình, tên, ý nghĩa, lời khuyên từng mặt. */
export function HexCard({
  title, hex, moving = [], values, compact = false,
}: { title: string; hex: HexView; moving?: number[]; values?: number[]; compact?: boolean }) {
  return (
    <section className="card">
      <div className="kd-head">
        <HexFigure bits={hex.bits} moving={moving} values={values} size={compact ? 'sm' : 'md'} />
        <div className="kd-title">
          <span className="small muted">{title} · Quẻ số {hex.n}</span>
          <strong className="kd-name">{hex.name}</strong>
          <span className="kd-han">{hex.han}</span>
          <div><LevelPill level={hex.level} label={hex.levelLabel} /></div>
        </div>
      </div>
      <span className="small muted">{hex.trigrams}</span>
      <p className="reading" style={{ margin: '8px 0' }}>{hex.meaning}</p>
      {!compact && (
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Công việc</th><td>{hex.cv}</td></tr>
              <tr><th>Tình cảm</th><td>{hex.tc}</td></tr>
              <tr><th>Tài lộc</th><td>{hex.tl}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Danh sách lời hào; hào động được tô sáng. */
export function HaoList({ hex, moving, onlyMoving = false }: { hex: HexView; moving: number[]; onlyMoving?: boolean }) {
  const idx = onlyMoving ? moving.map((m) => m - 1) : [0, 1, 2, 3, 4, 5];
  return (
    <div className="kd-hao">
      {idx.map((i) => (
        <div key={i} className={`kd-hao-item${moving.includes(i + 1) ? ' on' : ''}`}>
          <strong>{hex.hao[i].label}</strong>
          <span>{hex.hao[i].text}</span>
        </div>
      ))}
    </div>
  );
}
