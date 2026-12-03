import AiReading from '../../components/AiReading';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tinhduyen/api';
import { CriterionList, PairShell, ScoreHero } from './shared';

type Data = ToolData<typeof handlers, 'se-duyen'>;

function PersonCard({ p }: { p: Data['a'] }) {
  return (
    <div className="stat td-pcard">
      <div className="stat-label">{p.label}</div>
      <div className="td-pval">{p.canChi}</div>
      <div className="small muted">
        Tuổi {p.conGiap} · {p.napAm.name} ({p.napAm.hanh})<br />
        Cung {p.quai.name} – {p.quai.nhom} · Số chủ đạo {p.lifePath}
      </div>
    </div>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <ScoreHero score={r.score} tone={r.tone} verdict={r.verdict} title={r.title} />
      <section className="card">
        <h2>Thông tin hai người</h2>
        <div className="td-pair">
          <PersonCard p={r.a} />
          <PersonCard p={r.b} />
        </div>
      </section>
      <CriterionList items={r.criteria} />
      <section className="card reading">
        <h2>Lời khuyên</h2>
        <p>
          Điểm cao nhất ở <strong>{r.best}</strong>; điểm cần lưu tâm là{' '}
          <strong>{r.worst}</strong>.
          {r.cungPhiWarn &&
            ' Với cung phi xung khắc, dân gian thường chọn hướng nhà, hướng giường hợp mệnh người chồng (trụ cột) và bố trí phòng ngủ hợp cả hai để hóa giải.'}
        </p>
        <p>Tuổi tác chỉ là một phần — sự tôn trọng, chia sẻ và cách hai người cùng vượt khó mới làm nên một cuộc hôn nhân bền vững.</p>
      </section>
      <AiReading
        toolName="Se duyên – xem hợp tuổi đôi lứa"
        toolId="se-duyen"
        suggestions={['Hai chúng tôi nên lưu ý gì khi chung sống?', 'Cách hóa giải điểm xung khắc?', 'Năm nào hợp để cưới?']}
      />
      <p className="footer-note">Xem hợp tuổi theo con giáp, ngũ hành, cung phi là quan niệm dân gian để tham khảo, không quyết định hạnh phúc của hai người.</p>
    </>
  );
}

export default function SeDuyen() {
  return (
    <PairShell<Data> toolId="se-duyen" submitLabel="Xem duyên số">
      {(data) => <Result r={data} />}
    </PairShell>
  );
}
