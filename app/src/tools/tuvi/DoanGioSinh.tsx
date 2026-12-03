import { useEffect, useState } from 'react';
import ToolShell from '../../components/ToolShell';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import { encodeInput } from '../../lib/params';
import { go } from '../../lib/nav';
import { useTool } from '../../lib/useTool';

type Data = ToolData<typeof handlers, 'doan-gio-sinh'>;

function Result({ base, input }: { base: Data; input: BirthInput }) {
  const [answers, setAnswers] = useState<(number | null)[]>(base.answers);
  const [win, setWin] = useState(base.win);
  const touched = win !== base.win || answers.some((a, i) => a !== base.answers[i]);

  // Câu trả lời và khoảng giờ gửi lên backend để chấm điểm 12 canh giờ.
  const params = new URLSearchParams(encodeInput(input));
  params.set('ans', answers.map((a) => (a === null ? '' : String(a))).join(','));
  params.set('win', String(win));
  const res = useTool<Data>('doan-gio-sinh', params, { skip: !touched });

  // Giữ kết quả cũ trong lúc chờ để không nhấp nháy.
  const [d, setD] = useState<Data>(base);
  useEffect(() => {
    if (!touched) setD(base);
    else if (res.data) setD(res.data);
  }, [touched, res.data, base]);

  const answered = d.answered;
  const ready = answered >= d.minAnswers;

  return (
    <>
      <section className="card">
        <h2>Bạn nhớ khoảng thời gian nào?</h2>
        <div className="chips">
          {d.windows.map((l, i) => (
            <button key={l} className={'chip' + (win === i ? ' cat' : '')} style={win === i ? { fontWeight: 700 } : undefined} onClick={() => setWin(i)} aria-pressed={win === i}>{l}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Trả lời vài câu hỏi về bản thân</h2>
        <p className="small muted">Mỗi giờ sinh cho một cung Mệnh khác nhau. Câu trả lời càng thật, gợi ý càng sát. Trả lời ít nhất {d.minAnswers} câu.</p>
        {d.questions.map((q, i) => (
          <div key={q.q} className="field" style={{ marginTop: 10 }}>
            <span className="label">{i + 1}. {q.q}</span>
            <div className="seg" role="radiogroup" style={{ flexWrap: 'wrap' }}>
              {q.opts.map((l, k) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={answers[i] === k}
                  className={answers[i] === k ? 'on' : ''}
                  style={{ fontSize: 13 }}
                  onClick={() => setAnswers((a) => a.map((x, j) => (j === i ? (x === k ? null : k) : x)))}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {res.error && <div className="card error" role="alert">{res.error}</div>}

      {ready ? (
        <section className="card reading">
          <h2>Giờ sinh khả dĩ nhất</h2>
          {d.top.map((r, i) => (
            <div key={r.h} className={'pattern ' + (i === 0 ? 'good' : 'mixed')}>
              <strong>
                {i + 1}. Giờ {r.chi} ({r.range}) — khớp {r.pct}%
              </strong>
              <span className="small">
                Mệnh tại {r.menhChi}: {r.stars.join(', ') || 'vô chính diệu'}{r.borrowed ? ' (mượn cung đối)' : ''}; Thân cư {r.thanCu}.{' '}
                {r.keywords}
              </span>
              <div style={{ marginTop: 6 }}>
                <button className="link-btn small" onClick={() => go('#/la-so?' + encodeInput({ ...input, hourChi: r.h }))}>Xem lá số giờ {r.chi} ›</button>
              </div>
            </div>
          ))}
          <p className="small muted">
            Đây chỉ là gợi ý dựa trên sự tương đồng tính cách với chính tinh cung Mệnh. Hãy hỏi lại người thân, giấy khai sinh hoặc sổ ghi chép của gia đình để có giờ chính xác.
          </p>
        </section>
      ) : (
        <div className="card muted small">Đã trả lời {answered}/{d.questions.length} câu — trả lời thêm để xem gợi ý.</div>
      )}

      <section className="card">
        <h2>Lá số theo 12 canh giờ</h2>
        <div className="table-wrap">
          <table className="kv">
            <thead><tr><th>Giờ</th><th>Mệnh</th><th>Chính tinh cung Mệnh</th>{ready && <th>Khớp</th>}</tr></thead>
            <tbody>
              {d.hours.map((r) => (
                <tr key={r.h} style={r.allowed ? undefined : { opacity: 0.45 }}>
                  <th>{r.chi}<div className="small muted">{r.range}</div></th>
                  <td>{r.menhChi}<div className="small muted">Thân: {r.thanCu}</div></td>
                  <td>{r.stars.join(', ') || '—'}{r.borrowed && <span className="small muted"> (mượn)</span>}</td>
                  {ready && <td>{r.pct}%</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="footer-note">{d.disclaimer}</p>
    </>
  );
}

export default function DoanGioSinh() {
  return (
    <ToolShell<Data> toolId="doan-gio-sinh" options={{ hour: 'none' }} submitLabel="Bắt đầu đoán giờ">
      {(data, input) => <Result base={data} input={input} />}
    </ToolShell>
  );
}
