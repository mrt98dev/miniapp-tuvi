import { useEffect, useState } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/congiap/api';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import Score from '../../components/Score';
import ToolStatus from '../../components/ToolStatus';
import { go } from '../../lib/nav';
import { useTool } from '../../lib/useTool';
import './congiap.css';

type Ky = 'ngay' | 'tuan' | 'thang' | 'nam';
type Data = ToolData<typeof handlers, 'tu-vi-hang-ngay'>;
type Res = NonNullable<Data['result']>;
type Update = (p: Record<string, string | null>) => void;

const TOOL_ID: Record<Ky, keyof typeof handlers> = { ngay: 'tu-vi-hang-ngay', tuan: 'tu-vi-tuan', thang: 'tu-vi-thang', nam: 'tu-vi-nam' };
const KY_TABS: [Ky, string][] = [['ngay', 'Hôm nay'], ['tuan', 'Tuần'], ['thang', 'Tháng'], ['nam', 'Năm']];
const TITLE: Record<Ky, string> = { ngay: 'Tử vi hằng ngày', tuan: 'Tử vi tuần', thang: 'Tử vi tháng', nam: 'Tử vi năm' };

export default function ConGiap({ ky }: { ky: Ky }) {
  const q = useHashQuery();
  const [birthYear, setBirthYear] = useState(q.get('ns') ?? '');
  const res = useTool<Data>(TOOL_ID[ky], q);
  // Giữ kết quả cũ trong lúc chờ để trang không bị nháy.
  const [last, setLast] = useState<Data>();
  useEffect(() => {
    if (res.data) setLast(res.data);
  }, [res.data]);
  const data = res.data ?? last;

  const update: Update = (patch) => {
    const p = new URLSearchParams(q);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    setHashQuery(p);
  };

  if (!data) return <div className="page cg"><ToolStatus loading={res.loading} error={res.error} /></div>;
  const cg = data.cg;
  const b = data.birth;

  return (
    <>
      {/* Như trang gốc: "Tử vi hằng ngày" gồm hôm nay, tuần, tháng, năm. Giữ con giáp và năm sinh khi chuyển kỳ. */}
      <nav className="tabs" role="tablist" aria-label="Kỳ xem">
        {KY_TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={k === ky} className={k === ky ? 'on' : ''} onClick={() => k !== ky && go(`#/cc/${TOOL_ID[k]}${q.toString() ? '?' + q : ''}`)}>
            {l}
          </button>
        ))}
      </nav>
    <div className="page cg">
      <section className="card">
        <h2>Chọn con giáp</h2>
        <div className="zodiac-grid" role="radiogroup" aria-label="12 con giáp">
          {data.zodiac.map((z) => (
            <button
              key={z.cg}
              type="button"
              role="radio"
              aria-checked={cg === z.cg}
              className={cg === z.cg ? 'on' : ''}
              onClick={() => update({ cg: String(z.cg) })}
            >
              <span className="z-icon" aria-hidden>{z.emoji}</span>
              <span>{z.label}</span>
              <span className="muted cg-years">{z.years}</span>
            </button>
          ))}
        </div>
        <label className="cg-birth">
          <span className="small">Hoặc nhập năm sinh</span>
          <input
            className="input"
            type="number"
            inputMode="numeric"
            placeholder="VD: 1990"
            min={1900}
            max={2100}
            value={birthYear}
            onChange={(e) => {
              const v = e.target.value;
              setBirthYear(v);
              if (v.length === 4) update({ ns: v, cg: null });
              else if (q.has('ns')) update({ ns: null });
            }}
          />
        </label>
        {b ? (
          <p className="hint">
            Năm {b.year} là năm {b.canChi} (tuổi {b.conGiap}), bắt đầu từ Tết Nguyên Đán {b.tet}. Nếu bạn sinh trước ngày này (tháng 1 hoặc
            đầu tháng 2 dương lịch), bạn thuộc tuổi{' '}
            <button type="button" className="cg-link" onClick={() => update({ cg: String(b.prev.cg) })}>
              {b.prev.label}
            </button>.
          </p>
        ) : (
          <p className="hint">Người sinh tháng 1 hoặc đầu tháng 2 dương lịch, trước Tết Nguyên Đán, thuộc con giáp của năm trước.</p>
        )}
      </section>

      <PeriodNav nav={data.nav} update={update} />

      {res.error && <ToolStatus error={res.error} />}

      {data.result === null ? (
        <p className="muted small" style={{ textAlign: 'center' }}>Chọn con giáp để xem {TITLE[ky].toLowerCase()}.</p>
      ) : (
        <Result r={data.result} />
      )}
    </div>
    </>
  );
}

function PeriodNav({ nav, update }: { nav: Data['nav']; update: Update }) {
  if (nav.kind !== 'day') {
    return (
      <div className="cg-nav card">
        <button type="button" className="btn ghost" onClick={() => update(nav.prev)} aria-label={nav.prevLabel}>‹</button>
        <div className="cg-nav-mid">
          <strong>{nav.title}</strong>
          <span className="small muted">{nav.sub}</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => update(nav.next)} aria-label={nav.nextLabel}>›</button>
      </div>
    );
  }
  return (
    <div className="card cg-navwrap">
      <div className="cg-nav">
        <button type="button" className="btn ghost" onClick={() => update(nav.prev)} aria-label={nav.prevLabel}>‹</button>
        <input className="input" type="date" value={nav.iso} onChange={(e) => e.target.value && update({ d: e.target.value })} aria-label="Chọn ngày" />
        <button type="button" className="btn ghost" onClick={() => update(nav.next)} aria-label={nav.nextLabel}>›</button>
      </div>
      <div className="small muted" style={{ textAlign: 'center' }}>{nav.sub}</div>
      {!nav.isToday && (
        <button type="button" className="btn ghost small cg-today" onClick={() => update({ d: null })}>Về hôm nay</button>
      )}
    </div>
  );
}

function Result({ r }: { r: Res }) {
  return (
    <>
      <section className="card">
        <div className="cg-head">
          <span className="cg-big" aria-hidden>{r.emoji}</span>
          <div>
            <h2 style={{ margin: 0 }}>{r.title}</h2>
            <div className="small muted">{r.head} · hành tuổi <span className={`c-${r.hanh}`}>{r.hanh}</span></div>
          </div>
        </div>
        <div style={{ margin: '12px 0 8px' }}>
          <Score value={r.score} label={r.scoreLabel} />
        </div>
        {r.relations.length > 0 && (
          <div className="chips">
            {r.relations.map((x) => <span key={x.label} className={`pill ${x.tone}`}>{x.label}</span>)}
          </div>
        )}
        <p className="small" style={{ marginBottom: 0 }}>{r.elemNote}</p>
      </section>

      {r.week && <WeekRow week={r.week} />}

      <section className="card">
        <h3>Các phương diện</h3>
        <div className="cg-aspects">
          {r.aspects.map((a) => (
            <div key={a.key} className="cg-aspect">
              <div className="bar-row">
                <span>{a.name}</span>
                <span className="bar-track"><i style={{ width: `${a.score}%`, background: `var(--${a.level})` }} /></span>
                <span className="small">{a.score}</span>
              </div>
              <p className="small">{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Gợi ý may mắn</h3>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Màu hợp</th><td>{r.colors}</td></tr>
              <tr><th>Màu nên hạn chế</th><td>{r.avoidColors}</td></tr>
              <tr><th>Con số</th><td>{r.numbers}</td></tr>
              <tr><th>Hướng tốt</th><td>{r.direction}</td></tr>
              {r.hours && (
                <tr>
                  <th>Giờ hoàng đạo</th>
                  <td>
                    {r.hours.map((h) => (
                      <div key={h.chi}>
                        {h.name} ({h.range}){h.hop && <span className="pill good cg-mini">hợp tuổi</span>}
                      </div>
                    ))}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="grid-2">
          <div>
            <h3>Nên</h3>
            <ul className="cg-list good">{r.nen.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3>Tránh</h3>
            <ul className="cg-list bad">{r.tranh.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      {r.year && <YearExtra y={r.year} />}

      <p className="footer-note">
        Nội dung dựa trên quan hệ can chi, ngũ hành theo quan niệm dân gian, mang tính tham khảo và giải trí. Mỗi người còn khác nhau
        ở ngày giờ sinh và hoàn cảnh — hãy dùng như lời nhắc để sống chủ động, không phải điều tiên đoán chắc chắn.
      </p>
    </>
  );
}

function WeekRow({ week }: { week: NonNullable<Res['week']> }) {
  return (
    <section className="card">
      <h3>Điểm từng ngày</h3>
      <div className="cg-week">
        {week.map((d) => (
          <div key={d.jd} className={`cg-day ${d.level}`} title={d.title}>
            <span className="small">{d.thu}</span>
            <span className="cg-day-d">{d.dm}</span>
            <strong>{d.score}</strong>
          </div>
        ))}
      </div>
      <p className="hint" style={{ margin: '8px 0 0' }}>Màu xanh: ngày thuận; vàng: bình ổn; đỏ: nên thận trọng. Muốn xem chi tiết một ngày, dùng công cụ Tử vi hằng ngày.</p>
    </section>
  );
}

function YearExtra({ y }: { y: NonNullable<Res['year']> }) {
  return (
    <>
      <section className="card">
        <h3>Thái Tuế & Tam Tai</h3>
        <div className="chips">
          {y.pills.map((p) => <span key={p.label} className={`pill ${p.tone}`}>{p.label}</span>)}
        </div>
        <p className="small">{y.thaiTueText}</p>
        <p className="small" style={{ marginBottom: 0 }}>{y.tamTaiText}</p>
      </section>
      <section className="card">
        <h3>Sao chiếu mệnh năm {y.year} theo năm sinh</h3>
        <div className="table-wrap">
          <table className="kv cg-sao">
            <thead>
              <tr><th>Năm sinh</th><th>Tuổi mụ</th><th>Nam</th><th>Nữ</th></tr>
            </thead>
            <tbody>
              {y.rows.map((x) => (
                <tr key={x.year}>
                  <td>{x.year}<div className="small muted">{x.canChi}</div></td>
                  <td>{x.age}</td>
                  <td><span className={`lv-${x.nam.level}`}>{x.nam.name}</span><div className="small muted">{x.nam.han}</div></td>
                  <td><span className={`lv-${x.nu.level}`}>{x.nu.name}</span><div className="small muted">{x.nu.han}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ margin: '8px 0 0' }}>
          Dòng dưới tên sao là hạn trong năm. Sao tốt: {y.saoGood}; sao cần lưu ý: {y.saoBad}. Tuổi mụ tính theo năm âm lịch.
        </p>
      </section>
    </>
  );
}
