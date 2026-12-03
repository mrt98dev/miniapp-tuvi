import { useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/kinhdich/api';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { getActiveProfile } from '../../lib/profiles';
import { useTool } from '../../lib/useTool';
import { HaoList, HexCard, ToolIntro } from './parts';
import './kinhdich.css';

type Data = ToolData<typeof handlers, 'gieo-que-dau-nam'>;
type Years = ToolData<typeof handlers, 'gieo-que-dau-nam.years'>;

export default function QueDauNam() {
  const q = useHashQuery();
  const y = Number(q.get('y'));
  const valid = Number.isInteger(y) && y > 1900 && y < 2200;
  return (
    <div className="page">
      <ToolIntro id="gieo-que-dau-nam" />
      {valid ? <Result q={q} /> : <Form />}
    </div>
  );
}

function Form() {
  const years = useTool<Years>('gieo-que-dau-nam.years');
  const [name, setName] = useState(getActiveProfile()?.name ?? '');
  const [picked, setPicked] = useState<number | null>(null);
  if (!years.data) return <ToolStatus loading={years.loading} error={years.error} />;
  const year = picked ?? years.data.current;
  return (
    <form
      className="card form"
      onSubmit={(e) => {
        e.preventDefault();
        setHashQuery(name.trim() ? { y: String(year), n: name.trim() } : { y: String(year) });
      }}
    >
      <p className="small muted" style={{ margin: 0 }}>
        Đầu năm thành tâm gieo một quẻ cầu may để biết xu hướng cả năm. Mỗi người, mỗi năm chỉ có một quẻ cố định.
      </p>
      <div className="field">
        <label htmlFor="qdn-n">Họ tên người xin quẻ</label>
        <input id="qdn-n" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Không bắt buộc" maxLength={80} />
      </div>
      <div className="field">
        <span className="label">Năm âm lịch</span>
        <div className="seg" role="radiogroup">
          {years.data.years.map((y) => (
            <button key={y.year} type="button" role="radio" aria-checked={year === y.year} className={year === y.year ? 'on' : ''} onClick={() => setPicked(y.year)}>
              {y.canChi} {y.year}
            </button>
          ))}
        </div>
      </div>
      <button className="btn gold block" type="submit">🧧 Gieo quẻ đầu năm</button>
    </form>
  );
}

function Result({ q }: { q: URLSearchParams }) {
  const { data: c, loading, error } = useTool<Data>('gieo-que-dau-nam', q);
  if (!c) return <ToolStatus loading={loading} error={error} />;

  return (
    <>
      <section className="card" style={{ textAlign: 'center' }}>
        <span className="small muted">Quẻ đầu năm {c.canChi} ({c.year}){c.name ? ` của ${c.name}` : ''}</span>
        <h2 style={{ margin: '4px 0 6px' }}>{c.title}</h2>
        <p className="reading small" style={{ margin: 0 }}>{c.advice}</p>
      </section>

      <HexCard title="Chủ đề của năm" hex={c.main} moving={c.moving} values={c.lines} />

      <section className="card">
        <h2>Điểm cần lưu ý</h2>
        {c.moving.length ? (
          <HaoList hex={c.main} moving={c.moving} onlyMoving />
        ) : (
          <p className="reading" style={{ margin: 0 }}>Quẻ tĩnh, không có hào động: cả năm diễn tiến đều đặn theo đúng tinh thần của quẻ chính.</p>
        )}
      </section>

      <HexCard title="Diễn biến giữa năm (hỗ quẻ)" hex={c.nuclear} compact />
      {c.changed && <HexCard title="Xu hướng cuối năm (biến quẻ)" hex={c.changed} compact />}

      <div className="kd-btns">
        <button className="btn ghost" onClick={() => setHashQuery({})}>Xin quẻ cho người khác</button>
      </div>

      <AiReading
        key={q.toString()}
        toolName="Gieo quẻ đầu năm"
        toolId="gieo-que-dau-nam"
        query={q.toString()}
        question={`Năm ${c.canChi} ${c.year} của tôi sẽ thế nào?`}
        suggestions={['Sự nghiệp năm nay ra sao?', 'Tình cảm, gia đạo năm nay thế nào?', 'Tháng nào nên cẩn trọng?']}
      />
      <p className="footer-note">Quẻ đầu năm là nét văn hóa cầu may ngày Tết, giúp suy ngẫm và định hướng; không phải lời tiên tri.</p>
    </>
  );
}
