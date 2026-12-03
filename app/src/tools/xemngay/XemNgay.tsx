import { useEffect, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemngay/api';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import { useTool } from '../../lib/useTool';
import { findTool } from '../registry';
import { DayDetail, MonthGrid, MonthNav, Sheet } from './parts';
import './xemngay.css';
import ToolIcon from '../../components/ToolIcon';

type Purpose = 'moi-viec' | 'cuoi-hoi' | 'khai-truong' | 'xuat-hanh' | 'nhap-trach';
type Data = ToolData<typeof handlers, 'xem-ngay'>;

const TOOL_BY_PURPOSE: Record<Purpose, 'xem-ngay' | 'xem-ngay-cuoi-hoi' | 'xem-ngay-khai-truong' | 'xem-ngay-xuat-hanh' | 'xem-ngay-nhap-trach'> = {
  'moi-viec': 'xem-ngay',
  'cuoi-hoi': 'xem-ngay-cuoi-hoi',
  'khai-truong': 'xem-ngay-khai-truong',
  'xuat-hanh': 'xem-ngay-xuat-hanh',
  'nhap-trach': 'xem-ngay-nhap-trach',
};

export default function XemNgay({ purpose: preset = 'moi-viec' }: { purpose?: Purpose }) {
  const q = useHashQuery();
  const toolId = TOOL_BY_PURPOSE[preset];
  const tool = findTool(toolId);
  const res = useTool<Data>(toolId, q);
  // Giữ kết quả cũ trong lúc chờ (đổi tháng, chọn ngày) để trang không bị nháy.
  const [last, setLast] = useState<Data>();
  useEffect(() => {
    if (res.data) setLast(res.data);
  }, [res.data]);
  const data = res.data ?? last;

  const set = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(q);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    setHashQuery(p);
  };
  const goDate = (v: string) => {
    const [yy, mm, dd] = v.split('-').map(Number);
    if (yy && mm && dd) set({ m: `${yy}-${mm}`, ng: String(dd) });
  };

  const intro = tool && (
    <div className="tool-intro">
      <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
      <div>
        <strong>{tool.title}</strong>
        <div className="muted small">Lịch âm dương, ngày hoàng đạo, trực, sao và giờ tốt</div>
      </div>
    </div>
  );

  if (!data) {
    return (
      <div className="page">
        {intro}
        <ToolStatus loading={res.loading} error={res.error} />
      </div>
    );
  }
  const { month } = data;
  // Đóng sheet ngay khi bỏ chọn, không chờ backend.
  const selected = data.selected && q.get('ng') === String(data.selected.d) ? data.selected : null;

  return (
    <div className="page">
      {intro}

      <section className="card xn-controls">
        <div className="xn-purposes" role="radiogroup" aria-label="Việc cần xem">
          {data.purposes.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={data.purpose === p.id}
              className={'chip' + (data.purpose === p.id ? ' on' : '')}
              onClick={() => set({ v: p.id })}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="row-2">
          <label className="field">
            <span className="label">Tuổi của bạn</span>
            <select className="select" value={data.tuoiChi ?? -1} onChange={(e) => set({ t: e.target.value })}>
              <option value={-1}>Không chọn</option>
              {data.tuoiOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="label">Đi đến ngày</span>
            <input type="date" className="input" value={selected?.iso ?? ''} onChange={(e) => goDate(e.target.value)} />
          </label>
        </div>
      </section>

      {res.error && <ToolStatus error={res.error} />}

      <section className="card">
        <MonthNav month={month} onGo={(ym) => set({ m: ym, ng: null })} />
        <MonthGrid
          cells={data.cells}
          lead={month.lead}
          today={month.today}
          selected={selected?.d}
          onPick={(d) => set({ ng: String(d) })}
        />
        <div className="xn-legend small">
          <span><i className="xn-sw good" /> Tốt</span>
          <span><i className="xn-sw mid" /> Bình thường</span>
          <span><i className="xn-sw bad" /> Xấu</span>
          {data.tuoiChi !== null && <span><i className="xn-sw xung" /> Xung tuổi</span>}
          <span><i className="xn-dot inline" /> Hoàng đạo</span>
        </div>
      </section>

      <section className="card">
        <h2>{data.bestTitle}</h2>
        {data.best.length === 0 && <p className="muted small">Không có ngày đạt mức tốt — hãy xem tháng sau.</p>}
        <div className="xn-best">
          {data.best.map((b) => (
            <button key={b.d} type="button" className="xn-best-item" onClick={() => set({ ng: String(b.d) })}>
              <span className="xn-best-date">
                <b>{b.dm}</b>
                <span className="small muted">{b.weekday}</span>
              </span>
              <span className="xn-best-body">
                <span className="small">{b.line1}</span>
                <span className="small muted">{b.line2}</span>
              </span>
              <span className="pill good">{b.score}</span>
            </button>
          ))}
        </div>
      </section>

      <AiReading
        key={`${month.y}-${month.m}-${data.purpose}-${data.tuoiChi}`}
        toolName={tool?.title ?? 'Xem ngày'}
        toolId={toolId}
        query={q.toString()}
        ctaLabel="Nhờ AI chọn ngày"
        suggestions={['Ngày nào đẹp nhất trong tháng?', 'Giờ nào tốt nhất trong ngày đó?', 'Tôi cần chuẩn bị gì cho ngày này?']}
      />

      <p className="footer-note">
        Ngày tốt xấu theo lịch pháp cổ truyền (hoàng đạo, 12 trực, 28 sao, ngày kỵ dân gian) để tham khảo. Sự chuẩn bị chu đáo mới là điều quan trọng nhất.
      </p>

      {selected && (
        <Sheet title={selected.title} onClose={() => set({ ng: null })}>
          <DayDetail info={selected.detail} />
        </Sheet>
      )}
    </div>
  );
}
