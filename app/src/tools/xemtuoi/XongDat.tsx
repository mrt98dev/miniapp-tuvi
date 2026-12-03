import ToolShell, { setHashQuery, useHashQuery } from '../../components/ToolShell';
import Score from '../../components/Score';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/xemtuoi/api';
import './xemtuoi.css';

type Data = ToolData<typeof handlers, 'xem-tuoi-xong-dat'>;

export default function XongDat() {
  return (
    <ToolShell<Data>
      toolId="xem-tuoi-xong-dat"
      options={{ hour: 'none', viewYear: true, name: false }}
      intro={<p className="small muted" style={{ margin: 0 }}>Nhập ngày sinh của gia chủ và chọn năm mới (năm âm lịch) cần xông đất.</p>}
      aiSuggest={['Người xông đất nên làm gì khi vào nhà?', 'Giờ nào xông đất đẹp?', 'Nếu không tìm được người hợp tuổi thì sao?']}
    >
      {(data) => <Result r={data} />}
    </ToolShell>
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
          <strong>Xông đất Tết {r.yearCanChi} ({year})</strong>
          <span className="small muted">Gia chủ tuổi {r.hostCanChi} · mệnh {r.hostNapAm}</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => setYear(year + 1)} aria-label="Năm sau">›</button>
      </div>

      <section className="card">
        <h2>10 tuổi xông đất đẹp nhất</h2>
        <p className="small muted" style={{ marginTop: 0 }}>
          Xét các năm sinh 1950–2010: hợp địa chi với gia chủ và năm {r.yearCanChi}, mệnh sinh hoặc hòa với gia chủ, can hợp, không Tam Tai,
          không xung Thái Tuế trong năm.
        </p>
        {r.top.map((c, i) => (
          <details key={c.year} className="acc" open={i === 0}>
            <summary>
              <span>
                <span className="t">{i + 1}. {c.year} {c.canChi}</span>{' '}
                <span className="s">{c.napAm} · {c.age} tuổi</span>
              </span>
              <Score value={c.score} label={c.levelLabel} />
            </summary>
            <div className="body small">
              {c.reasons.length > 0 && <p style={{ margin: '0 0 4px' }}>✔ {c.reasons.join('; ')}.</p>}
              {c.warnings.length > 0 && <p className="xt-bad" style={{ margin: 0 }}>⚠ {c.warnings.join('; ')}.</p>}
            </div>
          </details>
        ))}
      </section>

      <section className="card">
        <h2>Người thân trong hồ sơ</h2>
        {r.family.length === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>Chưa có người thân trong hồ sơ. Thêm hồ sơ người thân để xem ai hợp xông đất nhà bạn.</p>
        ) : (
          r.family.map((f) => (
            <div key={f.id} className="xt-fam">
              <div>
                <b>{f.name}</b> <span className="small muted">· {f.r.canChi}{f.relation ? ` · ${f.relation}` : ''}</span>
                <div className="small">
                  {f.r.reasons.length > 0 && <span>✔ {f.r.reasons.join('; ')}. </span>}
                  {f.r.warnings.length > 0 && <span className="xt-bad">⚠ {f.r.warnings.join('; ')}.</span>}
                </div>
              </div>
              <Score value={f.r.score} label={f.r.levelLabel} />
            </div>
          ))
        )}
      </section>

      <section className="card reading small">
        <h2>Lưu ý khi xông đất</h2>
        <ul>
          <li>Người xông đất nên vui vẻ, khỏe mạnh, gia đạo êm ấm; tránh người đang có tang.</li>
          <li>Thường vào nhà sau giao thừa, ở lại một lúc ngắn, nói lời chúc tốt đẹp, có thể mừng tuổi trẻ nhỏ.</li>
          <li>Nếu không tìm được người hợp, gia chủ có thể tự xông nhà: ra khỏi nhà trước giao thừa và quay về ngay sau giao thừa.</li>
        </ul>
      </section>

      <p className="footer-note">Xông đất là phong tục đầu năm, mang ý nghĩa cầu may. Kết quả để tham khảo, quan trọng nhất là niềm vui và sự gắn kết.</p>
    </>
  );
}
