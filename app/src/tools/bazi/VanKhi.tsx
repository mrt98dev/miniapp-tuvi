import ToolShell from '../../components/ToolShell';
import Score from '../../components/Score';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/bazi/api';
import type { PeriodView } from '@be/tools/bazi/view';
import { DaiVanCard, Footer, H, Notes, PeriodLine } from './parts';

type Data = ToolData<typeof handlers, 'van-khi'>;

function PeriodCard({ title, sub, r }: { title: string; sub: string; r: PeriodView }) {
  return (
    <section className="card reading">
      <h2>{title} · {r.name}</h2>
      <p className="small muted" style={{ marginTop: -4 }}>{sub}</p>
      <div style={{ margin: '4px 0 10px' }}><Score value={r.score} label={r.verdict} /></div>
      <PeriodLine r={r} />
    </section>
  );
}

function Result({ r }: { r: Data }) {
  const dm = r.dayMaster;
  return (
    <>
      <Notes notes={r.notes} />
      <section className="card reading">
        <h2>Vận khí hôm nay của {r.name}</h2>
        <p className="small muted" style={{ marginTop: -4 }}>
          Nhật chủ <b className={'c-' + dm.hanh}>{dm.name} {dm.hanh}</b> · {r.strengthLevel} · Dụng thần <H h={r.dung} />, kỵ thần <H h={r.ky} />
        </p>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">Chỉ số tổng hợp</div>
            <div className="stat-value">{r.overall}/100</div>
            <Score value={r.overall} label={r.overallVerdict} />
          </div>
          <div className="stat">
            <div className="stat-label">Gợi ý bổ trợ hôm nay</div>
            <div className="small">Màu <b>{r.dungTip.colors}</b>; hướng <b>{r.dungTip.direction}</b>; {r.dungTip.habits}.</div>
          </div>
        </div>
        <p className="small" style={{ marginTop: 10 }}>
          Chỉ số tổng hợp cân theo ngày (40%), tháng (30%), năm (20%) và đại vận (10%). Ngày có điểm thấp không có nghĩa là xui — chỉ là lúc nên chậm lại, kiểm tra kỹ và giữ sức.
        </p>
      </section>

      <PeriodCard title="Hôm nay" sub={r.today.sub} r={r.today.period} />

      <section className="card">
        <h2>7 ngày tới</h2>
        <div className="bz-days">
          {r.week.map((d, i) => (
            <div key={i} className={i === 0 ? 'today' : ''} title={d.title}>
              <b>{d.weekday}</b>
              {d.date}
              <br />
              <span className={'c-' + d.canHanh}>{d.canName}</span>
              <br />
              {d.chiName}
              <br />
              <span className="bz-dot" style={{ background: `var(--${d.tone})` }} />{d.score}
            </div>
          ))}
        </div>
      </section>

      <PeriodCard title="Tháng này" sub={r.month.sub} r={r.month.period} />
      <PeriodCard title="Năm nay" sub={r.year.sub} r={r.year.period} />

      <DaiVanCard dv={r.daiVan} cur={r.daiVanCur} />
      <p className="small muted" style={{ padding: '0 4px' }}>
        Về sức khỏe: nếu cảm thấy mệt mỏi kéo dài, hãy đi khám bác sĩ — vận khí chỉ là gợi ý để sắp xếp nhịp sống.
      </p>
      <Footer text={r.disclaimer} />
    </>
  );
}

export default function VanKhi() {
  return (
    <ToolShell<Data>
      toolId="van-khi"
      options={{ hour: 'optional' }}
      intro={<p className="small muted" style={{ margin: 0 }}>Đối chiếu can chi của hôm nay, tháng này, năm nay với bát tự của bạn (dụng thần, kỵ thần, hợp xung) để gợi ý nhịp làm việc phù hợp.</p>}
    >
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
