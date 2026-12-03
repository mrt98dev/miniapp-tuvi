import AiReading from '../../components/AiReading';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tinhduyen/api';
import { CriterionList, PairShell, ScoreHero } from './shared';

type Data = ToolData<typeof handlers, 'bat-tu-hop-hon'>;

/** Bốn trụ thu gọn của một người (dữ liệu backend đã tính). */
function Pillars({ c, label }: { c: Data['a']; label: string }) {
  return (
    <div className="td-bazi">
      <div className="small muted">{label}{c.name ? ` · ${c.name}` : ''}</div>
      <div className="td-pillars">
        {c.pillars.map((p) => (
          <div key={p.key} className={`td-pillar${p.key === 'day' ? ' dm' : ''}`}>
            <span className="small muted">{p.label}</span>
            <strong className={`h-${p.canHanh}`}>{p.canName}</strong>
            <strong className={`h-${p.chiHanh}`}>{p.chiName}</strong>
          </div>
        ))}
        {c.missingHour && (
          <div className="td-pillar muted"><span className="small">Giờ</span><strong>?</strong><strong>?</strong></div>
        )}
      </div>
      <div className="small">
        Nhật chủ <strong>{c.dayMaster.name} ({c.dayMaster.hanh})</strong> · {c.strength} · Dụng {c.gods.dung}, Hỷ {c.gods.hy}, Kỵ {c.gods.ky}
      </div>
    </div>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <ScoreHero score={r.score} tone={r.tone} verdict={r.verdict} title="Bát tự hợp hôn" />
      <section className="card">
        <h2>Tứ trụ hai người</h2>
        <Pillars c={r.a} label="Bạn" />
        <Pillars c={r.b} label="Người ấy" />
        {r.partial && <p className="hint" style={{ margin: 0 }}>Thiếu giờ sinh nên chỉ xét ba trụ; dụng thần và tỷ lệ ngũ hành mang tính gần đúng.</p>}
      </section>
      <CriterionList items={r.criteria} />
      <AiReading
        toolName="Bát tự hợp hôn"
        toolId="bat-tu-hop-hon"
        suggestions={['Hai lá số bổ trợ nhau ở điểm nào?', 'Cung phu thê nói gì về đời sống vợ chồng?', 'Chúng tôi nên làm gì để hòa hợp hơn?']}
      />
      <p className="footer-note">Bát tự hợp hôn là phương pháp mệnh lý cổ để tham khảo, không thay thế sự thấu hiểu và cam kết của hai người.</p>
    </>
  );
}

export default function BatTuHopHon() {
  return (
    <PairShell<Data> toolId="bat-tu-hop-hon" withHour submitLabel="So tứ trụ">
      {(data) => <Result r={data} />}
    </PairShell>
  );
}
