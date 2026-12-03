import { useState } from 'react';
import ToolShell, { useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/bazi/api';
import {
  DaiVanCard, DayMasterCard, ElementCard, Footer, GodsCard, GroupLegend, LuuNienCard, Notes, PillarTable,
  RelationsCard, StrengthCard, ThanSatCard,
} from './parts';

type Data = ToolData<typeof handlers, 'bat-tu'>;
type Van = ToolData<typeof handlers, 'bat-tu.van'>;
type Tab = 'tru' | 'luan' | 'van';

function Result({ r }: { r: Data }) {
  const [tab, setTab] = useState<Tab>('tru');
  const [year, setYear] = useState(r.van.year);
  const q = new URLSearchParams(useHashQuery());
  q.set('y', String(year));
  // Năm khác năm mặc định: hỏi backend phần đại vận + lưu niên của năm đó.
  const other = useTool<Van>('bat-tu.van', q, { skip: year === r.van.year });
  const van = year === r.van.year ? r.van : other.data;

  return (
    <>
      <div className="seg bz-seg" role="tablist">
        {([['tru', 'Tứ trụ'], ['luan', 'Luận giải'], ['van', 'Đại vận']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <Notes notes={r.notes} />

      {tab === 'tru' && (
        <>
          <section className="card">
            <h2>Tứ trụ của {r.name}</h2>
            <p className="small muted" style={{ marginTop: -4 }}>{r.dateLine}</p>
            <PillarTable table={r.table} />
            {!r.table.hasHour && <p className="small muted" style={{ marginTop: 8 }}>Chưa có giờ sinh nên chỉ hiển thị 3 trụ. Thêm giờ sinh để lá số đầy đủ hơn.</p>}
            <p className="small muted" style={{ marginTop: 8 }}>Trụ năm đổi tại Lập Xuân, trụ tháng đổi theo 12 tiết khí — không theo mùng 1 Tết hay mùng 1 âm lịch.</p>
          </section>
          <ElementCard el={r.elements} />
          <ThanSatCard ts={r.thanSat} />
        </>
      )}

      {tab === 'luan' && (
        <>
          <DayMasterCard dm={r.dayMaster} />
          <StrengthCard s={r.strength} />
          <GodsCard gods={r.gods} />
          <section className="card">
            <h2>Thập thần theo nhật chủ</h2>
            <GroupLegend groups={r.groupLegend} />
          </section>
          <RelationsCard rel={r.relations} />
        </>
      )}

      {tab === 'van' && (
        van ? (
          <>
            <DaiVanCard dv={r.daiVan} cur={van.cur} onPick={setYear} />
            <LuuNienCard ln={van.luuNien} setYear={setYear} />
          </>
        ) : (
          <ToolStatus loading={other.loading} error={other.error} />
        )
      )}
      <Footer text={r.disclaimer} />
    </>
  );
}

export default function BatTu() {
  return (
    <ToolShell<Data>
      toolId="bat-tu"
      options={{ hour: 'optional', viewYear: true, advanced: true }}
      intro={<p className="small muted" style={{ margin: 0 }}>Lập tứ trụ theo tiết khí (giờ Việt Nam), kèm thập thần, tàng can, ngũ hành, vượng suy, dụng thần và đại vận.</p>}
    >
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
