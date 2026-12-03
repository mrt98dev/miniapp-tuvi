import ToolShell, { setHashQuery, useHashQuery } from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemtuoi/api';
import './xemtuoi.css';

type Data = ToolData<typeof handlers, 'xem-tuoi-xay-nha'>;

export default function XayNha() {
  return (
    <ToolShell<Data>
      toolId="xem-tuoi-xay-nha"
      options={{ hour: 'none', viewYear: true, name: false }}
      aiSuggest={['Nếu năm nay xấu thì mượn tuổi thế nào?', 'Tháng nào động thổ tốt nhất?', 'Năm nào trong 10 năm tới đẹp nhất?']}
    >
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}

function YearDetail({ year, r }: { year: number; r: Data['detail'] }) {
  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>Năm {r.canChi} ({year})</h2>
      <p className="small muted" style={{ margin: '0 0 8px' }}>Tuổi mụ gia chủ: {r.age}</p>
      <span className={`pill ${r.tone}`}>{r.levelLabel}</span>
      <div className="table-wrap" style={{ marginTop: 10 }}>
        <table className="kv">
          <tbody>
            <tr><th>Kim Lâu</th><td className={r.kimLau.bad ? 'xt-bad' : 'xt-good'}>{r.kimLau.text}</td></tr>
            <tr><th>Hoang Ốc</th><td className={r.hoangOc.bad ? 'xt-bad' : 'xt-good'}>{r.hoangOc.text}</td></tr>
            <tr><th>Tam Tai</th><td className={r.tamTai.bad ? 'xt-bad' : 'xt-good'}>{r.tamTai.text}</td></tr>
            <tr><th>Thái Tuế</th><td className={r.thaiTue.tone ? `xt-${r.thaiTue.tone}` : ''}>{r.thaiTue.text}</td></tr>
          </tbody>
        </table>
      </div>
      {r.problems.length > 0 && <p className="small" style={{ marginBottom: 0 }}>Vướng: {r.problems.join(', ')}.</p>}
    </section>
  );
}

function Result({ r }: { r: Data }) {
  const q = useHashQuery();
  const year = r.year;
  const setYear = (y: number) => {
    const p = new URLSearchParams(q);
    p.set('xem', String(y));
    setHashQuery(p);
  };

  return (
    <>
      <div className="card xt-nav">
        <button type="button" className="btn ghost" onClick={() => setYear(year - 1)} aria-label="Năm trước">‹</button>
        <div className="xt-nav-mid">
          <strong>Xây nhà năm {year}</strong>
          <span className="small muted">Gia chủ tuổi {r.birthCanChi}</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => setYear(year + 1)} aria-label="Năm sau">›</button>
      </div>

      <YearDetail year={year} r={r.detail} />

      {r.detail.level !== 'tot' && (
        <section className="card">
          <h2>Mượn tuổi làm nhà</h2>
          <p className="small" style={{ marginTop: 0 }}>
            Theo tục lệ, khi gia chủ vướng tuổi có thể nhờ người hợp tuổi (thường là nam giới trong họ hàng, bạn bè) đứng ra khấn và
            động thổ thay; gia chủ tránh mặt lúc động thổ, khi làm xong mới về.
          </p>
          {r.family.length > 0 && (
            <>
              <h3>Người thân trong hồ sơ hợp tuổi năm {year}</h3>
              <div className="chips">
                {r.family.map((f) => <span key={f.id} className="pill good">{f.name} · {f.canChi}</span>)}
              </div>
            </>
          )}
          <h3>Các tuổi có thể mượn năm {year}</h3>
          <div className="chips">
            {r.borrow.map((b) => <span key={b.year} className="pill good">{b.year} {b.canChi}</span>)}
          </div>
          <p className="hint" style={{ marginBottom: 0 }}>Các tuổi trên không phạm Kim Lâu, Hoang Ốc, Tam Tai và không xung Thái Tuế năm {year}.</p>
        </section>
      )}

      <section className="card">
        <h2>Tháng động thổ hợp tuổi</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Tháng âm lịch, tính theo địa chi tháng với tuổi gia chủ (hoặc người được mượn tuổi). Nên chọn thêm ngày hoàng đạo trong tháng.</p>
        <div className="xt-months">
          {r.months.map((m) => (
            <div key={m.month} className={`xt-month ${m.tone}`} title={m.reason}>
              <b>Tháng {m.month}</b>
              <span className="small">{m.chi}</span>
              <span className="xt-reason">{m.reason}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>11 năm tới</h2>
        <div className="table-wrap">
          <table className="kv xt-table">
            <thead>
              <tr><th>Năm</th><th>Tuổi</th><th>Kim Lâu</th><th>Hoang Ốc</th><th>Tam Tai</th><th>Kết luận</th></tr>
            </thead>
            <tbody>
              {r.years.map((y) => (
                <tr key={y.year} className={y.year === year ? 'xt-sel' : ''} onClick={() => setYear(y.year)}>
                  <td><b>{y.year}</b><br /><span className="small muted">{y.canChi}</span></td>
                  <td>{y.age}</td>
                  <td>{y.kimLau ? <span className="xt-bad">{y.kimLau}</span> : '—'}</td>
                  <td className={y.hoangOcGood ? 'xt-good' : 'xt-bad'}>{y.hoangOc ?? '—'}</td>
                  <td>{y.tamTai ? <span className="xt-bad">{y.tamTai}</span> : '—'}</td>
                  <td><span className={`pill ${y.tone}`}>{y.levelLabel}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="footer-note">Kim Lâu, Hoang Ốc, Tam Tai là quan niệm dân gian về làm nhà, trình bày để tham khảo. Kết cấu, giấy phép và an toàn công trình mới là điều quyết định.</p>
    </>
  );
}
