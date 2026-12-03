import AiReading from '../../components/AiReading';
import Score from '../../components/Score';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemtuoi/api';
import PairShell from './PairForm';
import './xemtuoi.css';

type Data = ToolData<typeof handlers, 'xem-tuoi-lam-an'>;

export default function LamAn() {
  return (
    <PairShell<Data> toolId="xem-tuoi-lam-an" labels={['Bạn', 'Đối tác']} genders={['nam', 'nam']}>
      {(data) => <Result r={data} />}
    </PairShell>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Mức hợp làm ăn</h2>
        <div style={{ margin: '4px 0 8px' }}><Score value={r.score} label={`${r.score}/100 · ${r.levelLabel}`} /></div>
        <p style={{ margin: 0 }}><strong>{r.verdict}</strong></p>
        <div className="chips">
          {r.chips.map((c, i) => <span key={i} className={`pill ${c.tone}`}>{c.text}</span>)}
        </div>
      </section>

      <section className="card">
        <h2>Hai tuổi</h2>
        <div className="grid-2">
          {[r.a, r.b].map((s, i) => (
            <div key={i} className="stat">
              <div className="stat-label">{s.name} · {s.year}</div>
              <div className="stat-value">{s.canChi}</div>
              <div className="small">Mệnh {s.napAm}</div>
              <div className="small muted">Cung phi {s.cungPhi.name} ({s.cungPhi.hanh}) · {s.cungPhi.group}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="card reading">
        <h2>Phân tích</h2>
        <ul>{r.lines.map((l) => <li key={l}>{l}</li>)}</ul>
        <h3>Gợi ý phân vai</h3>
        <ul>{r.roles.map((l) => <li key={l}>{l}</li>)}</ul>
        <h3>Năm {r.view}</h3>
        <ul>{r.notes.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      <AiReading
        toolName="Xem tuổi làm ăn"
        toolId="xem-tuoi-lam-an"
        suggestions={['Hai người nên chia vai thế nào?', 'Năm nay có nên ký hợp đồng lớn?', 'Cần lưu ý gì khi góp vốn chung?']}
      />

      <p className="footer-note">Xem tuổi làm ăn là tham khảo văn hóa. Hợp tác bền vững cần hợp đồng rõ ràng, minh bạch tài chính và sự tin tưởng.</p>
    </>
  );
}
