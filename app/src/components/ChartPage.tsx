import { useEffect, useState } from 'react';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import { encodeInput, saveHistory } from '../lib/params';
import { go } from '../lib/nav';
import { useTool } from '../lib/useTool';
import ChartGrid from './ChartGrid';
import PalaceRead from './PalaceRead';
import Score from './Score';
import AiReading from './AiReading';
import ToolStatus from './ToolStatus';

type Tab = 'laso' | 'luan' | 'van';
type Data = ToolData<typeof handlers, 'la-so-tu-vi'>;

export default function ChartPage({ input, qs }: { input: BirthInput; qs: string }) {
  const res = useTool<Data>('la-so-tu-vi', qs);
  // Giữ lá số cũ trong lúc tải năm xem khác để không mất tab đang mở.
  const [last, setLast] = useState<Data | undefined>(res.data);

  useEffect(() => {
    if (!res.data) return;
    setLast(res.data);
    // Lịch sử lưu theo người (bỏ năm xem), để chuyển năm không tạo thêm mục trùng.
    const q = new URLSearchParams(qs);
    q.delete('xem');
    saveHistory({ qs: q.toString(), label: res.data.historyLabel, at: Date.now() });
  }, [res.data, qs]);

  const data = res.data ?? (res.loading ? last : undefined);
  if (!data) return <div className="page"><ToolStatus loading={res.loading} error={res.error} /></div>;
  return <ChartView input={input} qs={qs} data={data} />;
}

function ChartView({ input, qs, data }: { input: BirthInput; qs: string; data: Data }) {
  const [tab, setTab] = useState<Tab>('laso');
  // Cung đang xem (tô vàng, kèm tam phương tứ chính): mặc định cung Mệnh như trang gốc.
  const [selected, setSelected] = useState<number>(data.chart.menhIndex);
  const [copied, setCopied] = useState(false);

  const { chart, reading } = data;
  const pos = Math.max(0, reading.palaces.findIndex((r) => r.palace.index === selected));
  const step = (d: number) => setSelected(reading.palaces[(pos + d + 12) % 12].palace.index);
  const tamPhuong = data.palaces.map((x) => x.tp);
  const keyStars = data.palaces.map((x) => x.key);
  // Từ tab Vận hạn: chọn cung rồi về tab Lá số để đọc nhanh.
  const openPalace = (i: number) => {
    setSelected(i);
    setTab('laso');
    window.scrollTo({ top: 0 });
  };

  const setViewYear = (y: number) => go('#/la-so?' + encodeInput({ ...input, viewYear: y }));
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `Lá số Tử Vi — ${chart.name}`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      /* người dùng hủy */
    }
  };

  return (
    <>
      <nav className="tabs" role="tablist">
        {([['laso', 'Lá số'], ['luan', 'Luận giải'], ['van', 'Vận hạn']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </nav>
      <div className="page">
        {chart.notes.length > 0 && (
          <div className="card small" role="note">
            {chart.notes.map((n) => <div key={n}>ⓘ {n}</div>)}
          </div>
        )}

        {tab === 'laso' && (
          <>
            <ChartGrid chart={chart} tamPhuong={tamPhuong} keyStars={keyStars} selected={selected} onSelect={setSelected} />
            <PalaceRead reading={reading.palaces[pos]} info={data.palaces[selected]} onPrev={() => step(-1)} onNext={() => step(1)} />
            <div className="row-2 no-print">
              <button className="btn ghost" onClick={share}>{copied ? 'Đã chép link ✓' : 'Chia sẻ lá số'}</button>
              <button className="btn ghost" onClick={() => window.print()}>In / lưu PDF</button>
            </div>
          </>
        )}

        {tab === 'luan' && (
          <>
            <section className="card reading">
              <h2>Tổng quan</h2>
              {reading.overview.map((t) => <p key={t}>{t}</p>)}
            </section>
            <section className="card">
              <h2>Cách cục nổi bật</h2>
              {reading.patterns.length === 0 && <p className="muted">Lá số không rơi vào cách cục điển hình nào — nên đọc kỹ từng cung.</p>}
              {reading.patterns.map((p) => (
                <div key={p.name} className={'pattern ' + p.tone}>
                  <strong>{p.name}</strong>
                  <span className="small">{p.detail}</span>
                </div>
              ))}
            </section>
            <section className="card">
              <h2>Luận giải 12 cung</h2>
              {reading.palaces.map((r, i) => (
                <details className="acc" key={r.palace.name} open={i === 0}>
                  <summary>
                    <span>
                      <span className="t">{r.palace.name}</span>{' '}
                      <span className="s">
                        {r.palace.chi} · {r.mainStars.join(', ') || 'Vô chính diệu'}
                        {r.borrowed && r.mainStars.length ? ' (mượn)' : ''}
                      </span>
                    </span>
                    <Score value={r.score} label={r.verdict} />
                  </summary>
                  <div className="body reading small">
                    <p>{r.intro}</p>
                    {r.hoa.map((h) => <p key={h}>{h}</p>)}
                    {r.tuanTriet && <p>{r.tuanTriet}</p>}
                    {r.notableStars.length > 0 && (
                      <div className="chips">
                        {r.notableStars.map((s) => (
                          <span key={s.name} className={'chip ' + s.kind} title={s.meaning}>{s.name}</span>
                        ))}
                      </div>
                    )}
                    {r.notableStars.map((s) => <p key={s.name}><b>{s.name}:</b> {s.meaning}</p>)}
                    <p className="muted">{r.tamPhuong}</p>
                  </div>
                </details>
              ))}
            </section>
            <p className="footer-note">{reading.disclaimer}</p>
          </>
        )}

        {tab === 'van' && (
          <>
            <section className="card reading">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>Năm {chart.view.year} · {chart.view.canChi}</h2>
                <div style={{ display: 'flex', gap: 6 }} className="no-print">
                  <button className="btn ghost" style={{ padding: '6px 12px' }} aria-label="Năm trước" onClick={() => setViewYear(chart.view.year - 1)}>‹</button>
                  <button className="btn ghost" style={{ padding: '6px 12px' }} aria-label="Năm sau" onClick={() => setViewYear(chart.view.year + 1)}>›</button>
                </div>
              </div>
              {reading.yearly.map((t) => <p key={t}>{t}</p>)}
            </section>

            <section className="card reading">
              <h2>Đại hạn hiện tại</h2>
              {reading.currentDaiHan ? reading.currentDaiHan.map((t) => <p key={t}>{t}</p>) : <p className="muted">Chưa vào đại hạn đầu tiên (bắt đầu từ {chart.cuc.so} tuổi).</p>}
            </section>

            <section className="card">
              <h2>Các đại hạn 10 năm</h2>
              <div className="timeline">
                {reading.daiHan.map((d) => (
                  <button
                    key={d.palace.index}
                    className={'tl-row' + (d.isCurrent ? ' now' : '')}
                    style={{ border: 0, background: d.isCurrent ? undefined : 'transparent', textAlign: 'left', color: 'inherit' }}
                    onClick={() => openPalace(d.palace.index)}
                  >
                    <span>{d.palace.daiHan.from}–{d.palace.daiHan.to}</span>
                    <span>
                      {d.palace.name} <span className="muted small">({d.palace.chinhTinh.map((s) => s.name).join(', ') || 'VCD'})</span>
                    </span>
                    <Score value={d.score} label={d.verdict} />
                  </button>
                ))}
              </div>
            </section>

            <section className="card">
              <h2>Nguyệt hạn {chart.view.year} (tháng âm)</h2>
              <div className="months">
                {reading.monthly.map((m) => (
                  <div className="month" key={m.month}>
                    <b>Tháng {m.month}</b>
                    <span className="muted small">{m.palace}</span>
                    <div><Score value={m.score} label={m.verdict} /></div>
                  </div>
                ))}
              </div>
            </section>
            <p className="footer-note">{reading.disclaimer}</p>
          </>
        )}
        <AiReading
          key={qs}
          toolName="Lá số tử vi"
          toolId="la-so-tu-vi"
          suggestions={['Sự nghiệp của tôi thế nào?', 'Tình duyên, hôn nhân ra sao?', `Năm ${chart.view.year} tôi cần lưu ý gì?`]}
          dataKey="la-so-tu-vi"
          query={qs}
        />
      </div>
    </>
  );
}
