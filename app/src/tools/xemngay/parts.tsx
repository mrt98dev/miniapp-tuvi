import { useEffect, type ReactNode } from 'react';
import type { Cell, DayDetailData, MonthView } from '@be/tools/xemngay/api';
import Score from '../../components/Score';

const WD_HEAD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** Lưới tháng 7 cột (thứ hai đầu tuần); màu ô do backend tính sẵn. */
export function MonthGrid({
  cells, lead, today, selected, onPick,
}: {
  cells: Cell[];
  lead: number;
  today?: number | null;
  selected?: number | null;
  onPick: (d: number) => void;
}) {
  return (
    <div className="xn-grid" role="grid">
      {WD_HEAD.map((w) => <div key={w} className="xn-wd">{w}</div>)}
      {Array.from({ length: lead }, (_, i) => <div key={'e' + i} />)}
      {cells.map((x) => (
        <button
          key={x.d}
          type="button"
          className={`xn-cell ${x.cls}${x.d === today ? ' today' : ''}${x.d === selected ? ' sel' : ''}`}
          onClick={() => onPick(x.d)}
          aria-label={x.aria}
        >
          <span className="xn-sd">{x.d}</span>
          <span className="xn-ld">{x.lunar}</span>
          {x.dot && <i className="xn-dot" aria-hidden />}
          {x.num !== null && <i className="xn-num">{x.num}</i>}
        </button>
      ))}
    </div>
  );
}

export function MonthNav({ month, onGo }: { month: MonthView; onGo: (ym: string) => void }) {
  return (
    <div className="xn-nav">
      <button type="button" className="btn ghost" onClick={() => onGo(month.prev)} aria-label="Tháng trước">‹</button>
      <strong>{month.title}</strong>
      <button type="button" className="btn ghost" onClick={() => onGo(month.next)} aria-label="Tháng sau">›</button>
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="btn ghost" style={{ padding: '6px 12px' }} onClick={onClose}>Đóng</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Chi tiết một ngày (dùng trong bottom sheet). */
export function DayDetail({ info }: { info: DayDetailData }) {
  return (
    <div className="xn-detail">
      <p className="small muted" style={{ margin: '0 0 8px' }}>{info.sub}</p>
      <Score value={info.score} label={info.scoreLabel} />
      <div className="chips">
        {info.pills.map((p) => <span key={p.label} className={p.tone ? `pill ${p.tone}` : 'pill'}>{p.label}</span>)}
      </div>
      {info.xungNote && <p className="error small">{info.xungNote}</p>}
      <div className="table-wrap">
        <table className="kv">
          <tbody>
            {info.rows.map((r) => <tr key={r.th}><th>{r.th}</th><td>{r.td}</td></tr>)}
          </tbody>
        </table>
      </div>
      <h3>Giờ hoàng đạo</h3>
      <div className="xn-hours">
        {info.hours.map((h) => (
          <span key={h.name} className="xn-hour"><b>{h.name}</b><span>{h.range}</span></span>
        ))}
      </div>
      <div className="row-2" style={{ marginTop: 10 }}>
        <div>
          <h3 style={{ marginTop: 0 }}>Nên làm</h3>
          <ul className="xn-list good">{info.nen.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div>
          <h3 style={{ marginTop: 0 }}>Kiêng</h3>
          <ul className="xn-list bad">{info.kieng.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
      {(info.pros.length > 0 || info.cons.length > 0) && (
        <div className="reading small">
          {info.pros.length > 0 && <p><b>Điểm cộng:</b> {info.pros.join('; ')}.</p>}
          {info.cons.length > 0 && <p><b>Điểm trừ:</b> {info.cons.join('; ')}.</p>}
          {info.flagTexts.map((f) => <p key={f} className="muted">{f}</p>)}
        </div>
      )}
    </div>
  );
}
