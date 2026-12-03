// Phần hiển thị dùng chung cho các công cụ dựng trên lá số Tử Vi (dữ liệu đã tính sẵn ở backend).
import type { ReactNode } from 'react';
import type { BirthInput } from '@be/engine/chart';
import type { Json } from '@be/tools/types';
import type { DecadeRow, PalaceBlockData, StarsWhereData } from '@be/tools/tuvi/common';
import { encodeInput } from '../../lib/params';
import { go } from '../../lib/nav';
import Score from '../../components/Score';

/** Khối hiển thị luận giải một cung. */
export function PalaceBlock({ b, extra }: { b: Json<PalaceBlockData>; extra?: ReactNode }) {
  return (
    <section className="card reading">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{b.title}</h2>
        <Score value={b.score} label={`${b.verdict} · ${b.score}`} />
      </div>
      <p className="muted small" style={{ margin: '4px 0 10px' }}>{b.sub}</p>
      <p>{b.intro}</p>
      {b.hoa.map((h) => <p key={h}>{h}</p>)}
      {b.tuanTriet && <p>{b.tuanTriet}</p>}
      {b.notableStars.length > 0 && (
        <>
          <h3>Phụ tinh đáng chú ý</h3>
          {b.notableStars.map((s) => (
            <p key={s.name}>
              <span className={'pill ' + (s.kind === 'cat' ? 'good' : s.kind === 'hung' ? 'bad' : 'mid')}>{s.name}</span> {s.meaning}
            </p>
          ))}
        </>
      )}
      <p className="muted small">{b.tamPhuong}</p>
      {extra}
    </section>
  );
}

export function ChartLink({ input }: { input: BirthInput }) {
  return (
    <button className="btn ghost block" onClick={() => go('#/la-so?' + encodeInput(input))}>
      Xem lá số 12 cung đầy đủ ›
    </button>
  );
}

export function DecadeTable({ rows }: { rows: Json<DecadeRow>[] }) {
  return (
    <div className="timeline">
      {rows.map((d) => (
        <div key={d.index} className={'tl-row' + (d.isCurrent ? ' now' : '')}>
          <span>{d.from}–{d.to}</span>
          <span className="small">
            {d.label} <span className="muted">({d.stars})</span>
          </span>
          <Score value={d.score} label={d.verdict} />
        </div>
      ))}
    </div>
  );
}

/** Bảng vị trí các sao trên lá số kèm ý nghĩa. */
export function StarsWhere({ data }: { data: Json<StarsWhereData> }) {
  return (
    <section className="card">
      <h2>{data.title}</h2>
      <table className="kv">
        <tbody>
          {data.rows.map((x) => (
            <tr key={x.name}>
              <th>{x.name}</th>
              <td>
                Cung <b>{x.palace}</b> ({x.chi})
                <div className="small muted">{x.meaning}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export const TUVI_FORM = { hour: 'chart', viewYear: true, advanced: true } as const;
