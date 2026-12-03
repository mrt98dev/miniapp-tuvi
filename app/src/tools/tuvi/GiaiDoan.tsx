import ToolShell from '../../components/ToolShell';
import Score from '../../components/Score';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import { ChartLink, TUVI_FORM } from './common';

type Data = ToolData<typeof handlers, 'giai-doan-cuoc-doi'>;
type Row = Data['rows'][number];

function DecadeChart({ rows }: { rows: Row[] }) {
  const W = 340, H = 180, pad = { l: 26, r: 6, t: 10, b: 34 };
  const bw = (W - pad.l - pad.r) / rows.length;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / 100);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Biểu đồ điểm các đại hạn">
      {[25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={0.6} />
          <text x={pad.l - 4} y={y(v) + 3} fontSize={8} textAnchor="end" fill="var(--ink-2)">{v}</text>
        </g>
      ))}
      {rows.map((r, i) => {
        const x = pad.l + i * bw + bw * 0.15;
        const cur = r.inAge;
        return (
          <g key={r.index}>
            <rect x={x} y={y(r.score)} width={bw * 0.7} height={y(0) - y(r.score)} rx={2} fill={`var(--${r.tone})`} opacity={cur ? 1 : 0.75} stroke={cur ? 'var(--ink)' : 'none'} strokeWidth={cur ? 1.2 : 0} />
            <text x={x + bw * 0.35} y={y(r.score) - 3} fontSize={8} textAnchor="middle" fill="var(--ink)">{r.score}</text>
            <text x={x + bw * 0.35} y={H - pad.b + 11} fontSize={8} textAnchor="middle" fill="var(--ink-2)">{r.from}</text>
            <text x={x + bw * 0.35} y={H - pad.b + 22} fontSize={7} textAnchor="middle" fill="var(--ink-2)">{r.shortName}</text>
          </g>
        );
      })}
      <text x={W - pad.r} y={H - 2} fontSize={8} textAnchor="end" fill="var(--ink-2)">tuổi bắt đầu đại hạn · khung viền: hiện tại</text>
    </svg>
  );
}

function Result({ d, input }: { d: Data; input: BirthInput }) {
  return (
    <>
      <section className="card">
        <h2>Đường vận 10 năm một</h2>
        <p className="small muted">
          Mỗi cột là một đại hạn 10 năm (bắt đầu từ {d.cucSo} tuổi theo {d.cucTen}, đi {d.isThuan ? 'thuận' : 'nghịch'} chiều). Điểm xét cung đại hạn
          cùng tam phương tứ chính. Bạn đang {d.age} tuổi (năm {d.viewYear}).
        </p>
        <DecadeChart rows={d.rows} />
      </section>

      {d.phases.map((ph) => (
        <section className="card reading" key={ph.key} style={ph.isNow ? { borderColor: 'var(--gold)' } : undefined}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
            <h2 style={{ margin: 0 }}>{ph.title} <span className="muted small">({ph.from}–{ph.to} tuổi{ph.isNow ? ' · hiện tại' : ''})</span></h2>
            <Score value={ph.score} label={`${ph.verdict} · ${ph.score}`} />
          </div>
          <p className="small muted">Giai đoạn {ph.desc}.</p>
          <p>{ph.summary}</p>
          <p>
            <b>Đỉnh cao:</b> {ph.best.from}–{ph.best.to} tuổi (cung {ph.best.name}, {ph.best.starLine}) — chủ đề “{ph.best.ask}”. Hóa Lộc
            đại hạn vào cung {ph.best.locPalace}, đó là nguồn thuận lợi của giai đoạn.
          </p>
          {ph.worst && (
            <p>
              <b>Cần vững vàng:</b> {ph.worst.from}–{ph.worst.to} tuổi (cung {ph.worst.name}) — Hóa Kỵ đại hạn vào cung{' '}
              {ph.worst.kyPalace}, nên thận trọng với việc thuộc cung này.
            </p>
          )}
        </section>
      ))}

      <section className="card">
        <h2>Chi tiết từng đại hạn</h2>
        <div className="timeline">
          {d.rows.map((r) => (
            <div key={r.index} className={'tl-row' + (r.isCurrent ? ' now' : '')}>
              <span>{r.from}–{r.to}</span>
              <span className="small">{r.name} <span className="muted">({r.starLine})</span></span>
              <Score value={r.score} label={r.verdict} />
            </div>
          ))}
        </div>
      </section>
      <ChartLink input={input} />
      <p className="footer-note">{d.disclaimer}</p>
    </>
  );
}

export default function GiaiDoan() {
  return (
    <ToolShell<Data> toolId="giai-doan-cuoc-doi" options={TUVI_FORM}>
      {(data, input) => <Result d={data} input={input} />}
    </ToolShell>
  );
}
