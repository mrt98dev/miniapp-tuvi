import { useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemngay/api';
import ToolShell, { setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import { DayDetail, MonthGrid, MonthNav, Sheet } from './parts';
import './xemngay.css';

type Data = ToolData<typeof handlers, 'lich-van-trinh'>;
type DayData = ToolData<typeof handlers, 'lich-van-trinh.ngay'>;

export default function LichVanTrinh() {
  return (
    <ToolShell<Data> toolId="lich-van-trinh" options={{ hour: 'none', gender: false, name: false }} submitLabel="Xem lịch của tôi"
      aiSuggest={['Ngày nào trong tháng hợp với tôi nhất?', 'Tôi nên tránh những ngày nào?', 'Tháng này tôi nên tập trung vào việc gì?']}>
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}

function Result({ r }: { r: Data }) {
  const q = useHashQuery();
  // Ngày đang mở giữ trong state (không đưa vào URL để không phải tải lại cả tháng).
  const [sel, setSel] = useState<number | null>(null);
  const dq = new URLSearchParams(q);
  if (sel !== null) dq.set('ng', String(sel));
  const day = useTool<DayData>('lich-van-trinh.ngay', dq, { skip: sel === null });

  const move = (ym: string) => {
    const p = new URLSearchParams(q);
    p.set('th', ym);
    setSel(null);
    setHashQuery(p);
  };

  return (
    <>
      <section className="card">
        <h2 style={{ marginBottom: 4 }}>{r.title}</h2>
        <p className="small muted" style={{ marginTop: 0 }}>
          {r.tuoi}. Màu ô theo độ hợp của ngày với tuổi bạn; số nhỏ góc trên là ngày cá nhân (thần số học).
        </p>
        <MonthNav month={r.month} onGo={move} />
        <MonthGrid cells={r.cells} lead={r.month.lead} today={r.month.today} selected={sel} onPick={setSel} />
        <div className="xn-legend small">
          <span><i className="xn-sw good" /> Hợp</span>
          <span><i className="xn-sw mid" /> Bình thường</span>
          <span><i className="xn-sw bad" /> Kém</span>
          <span><i className="xn-sw xung" /> Xung tuổi</span>
        </div>
      </section>

      <section className="card">
        <h2>Ngày hợp với bạn</h2>
        {r.good.length === 0 && <p className="muted small">Tháng này không có ngày nổi bật.</p>}
        <div className="xn-best">
          {r.good.map((x) => (
            <button key={x.d} type="button" className="xn-best-item" onClick={() => setSel(x.d)}>
              <span className="xn-best-date"><b>{x.dm}</b><span className="small muted">{x.weekday}</span></span>
              <span className="xn-best-body">
                <span className="small">{x.line1}</span>
                <span className="small muted">{x.line2}</span>
              </span>
              <span className="pill good">{x.score}</span>
            </button>
          ))}
        </div>
        {r.bad.length > 0 && (
          <>
            <h3>Ngày nên thận trọng</h3>
            <div className="chips">
              {r.bad.map((x) => (
                <button key={x.d} type="button" className="chip" onClick={() => setSel(x.d)}>{x.label}</button>
              ))}
            </div>
          </>
        )}
      </section>

      {sel !== null && (
        <Sheet title={day.data?.title ?? 'Đang tải…'} onClose={() => setSel(null)}>
          {day.data ? (
            <>
              <div className="chips">
                {day.data.pills.map((p) => <span key={p.label} className={p.tone ? `pill ${p.tone}` : 'pill'}>{p.label}</span>)}
              </div>
              {day.data.cycle && (
                <p className="small reading">
                  <b>Ngày số {day.data.cycle.number} — {day.data.cycle.title}:</b> {day.data.cycle.theme}
                </p>
              )}
              <DayDetail info={day.data.detail} />
            </>
          ) : (
            <ToolStatus loading={day.loading} error={day.error} />
          )}
        </Sheet>
      )}

      <p className="footer-note">Lịch vận trình kết hợp lịch pháp cổ truyền, quan hệ địa chi với tuổi và thần số học — để tham khảo khi sắp xếp việc trong tháng.</p>
    </>
  );
}
