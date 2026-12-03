import ToolShell from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/thansohoc/api';
import './thansohoc.css';

type Data = ToolData<typeof handlers, 'than-so-hoc'>;

function Grid({ r }: { r: Data }) {
  return (
    <div className="tsh-grid">
      {r.grid.map((c) => (
        <div key={c.digit} className="tsh-cell">
          <div className={`digit${c.empty ? ' empty' : ''}`}>{c.text}</div>
          <div className="label">{c.label}</div>
        </div>
      ))}
    </div>
  );
}

function Arrows({ r }: { r: Data }) {
  const { full, empty } = r.arrows;
  if (!full.length && !empty.length) return null;
  return (
    <div className="tsh-arrows">
      {full.map((a) => (
        <div key={a.id} className="tsh-arrow full">
          <span className="a-name">{a.name}</span>
          <span className="a-digits">{a.digits}</span>
        </div>
      ))}
      {empty.map((a) => (
        <div key={a.id} className="tsh-arrow empty">
          <span className="a-name">{a.name}</span>
          <span className="a-digits">{a.digits}</span>
        </div>
      ))}
    </div>
  );
}

function DigitDetails({ r }: { r: Data }) {
  return (
    <>
      {r.digits.map((d) => (
        <details key={d.digit} className="acc">
          <summary>
            <span className="t">{d.title}</span>
            <span className="s">{d.theme}</span>
          </summary>
          <div className="body reading"><p>{d.text}</p></div>
        </details>
      ))}
    </>
  );
}

function Result({ r }: { r: Data }) {
  const lp = r.lifePath;
  const { py, pm, pd } = r.cycles;
  const curPinnacle = r.pinnacles.find((p) => p.current);
  const curChallenge = r.challenges.find((p) => p.current);
  const n = r.name;

  return (
    <>
      {/* 1. Số chủ đạo */}
      <section className="card">
        <h2>Số chủ đạo (đường đời)</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">Số chủ đạo</div>
            <div className="stat-value">{lp.value}</div>
            <div className="small muted">{lp.title}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Số ngày sinh ({r.birthDay})</div>
            <div className="stat-value">{r.birthday}</div>
          </div>
        </div>
        <div className="reading" style={{ marginTop: 10 }}>
          <p>{lp.summary}</p>
        </div>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Sự nghiệp</th><td>{lp.career}</td></tr>
              <tr><th>Tình cảm</th><td>{lp.love}</td></tr>
              <tr><th>Thử thách</th><td>{lp.challenge}</td></tr>
            </tbody>
          </table>
        </div>
        {r.attitude.text && (
          <>
            <h3>Số thái độ: {r.attitude.value}</h3>
            <p className="reading">{r.attitude.text}</p>
          </>
        )}
      </section>

      {/* 2. Biểu đồ ngày sinh */}
      <section className="card">
        <h2>Biểu đồ ngày sinh</h2>
        <p className="small muted">Lưới Pythagoras từ ngày {r.solarText}</p>
        <Grid r={r} />
        <Arrows r={r} />
        {(r.arrows.full.length > 0 || r.arrows.empty.length > 0) && (
          <div className="reading" style={{ marginTop: 6 }}>
            {r.arrows.full.map((a) => <p key={a.id}><strong>{a.name}:</strong> {a.text}</p>)}
            {r.arrows.empty.map((a) => <p key={a.id}><strong>{a.name}:</strong> {a.text}</p>)}
          </div>
        )}
        <h3>Chi tiết từng con số</h3>
        <DigitDetails r={r} />
      </section>

      {/* 3. Chu kỳ cá nhân */}
      <section className="card">
        <h2>Chu kỳ cá nhân {r.cycles.year}</h2>
        <div className="tsh-cycles">
          <div className="tsh-cycle stat">
            <div className="c-label">Năm cá nhân</div>
            <div className="c-num">{py.value}</div>
            <div className="c-title">{py.title}</div>
          </div>
          <div className="tsh-cycle stat">
            <div className="c-label">Tháng {r.cycles.month}</div>
            <div className="c-num">{pm.value}</div>
            <div className="c-title">{pm.title}</div>
          </div>
          <div className="tsh-cycle stat">
            <div className="c-label">Ngày {r.cycles.day}/{r.cycles.month}</div>
            <div className="c-num">{pd.value}</div>
            <div className="c-title">{pd.title}</div>
          </div>
        </div>
        <div className="reading">
          <h3>Năm cá nhân {py.value} — {py.title}</h3>
          <p>{py.theme}</p>
          <div className="table-wrap">
            <table className="kv">
              <tbody>
                <tr><th>Nên làm</th><td>{py.do}</td></tr>
                <tr><th>Tránh</th><td>{py.avoid}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Đỉnh cao cuộc đời */}
      <section className="card">
        <h2>4 đỉnh cao cuộc đời</h2>
        <p className="small muted">Giai đoạn thuận lợi, dựa trên số chủ đạo {lp.value}</p>
        <div className="tsh-periods">
          {r.pinnacles.map((pe) => (
            <div key={pe.index} className={`tsh-period${pe.current ? ' now' : ''}`}>
              <span className="p-num">{pe.value}</span>
              <span className="p-range">{pe.range}</span>
              <span>{pe.head ? pe.head + '.' : ''}</span>
            </div>
          ))}
        </div>
        {curPinnacle?.text && (
          <div className="reading" style={{ marginTop: 6 }}>
            <h3>Đỉnh cao hiện tại — số {curPinnacle.value}</h3>
            <p>{curPinnacle.text}</p>
          </div>
        )}
      </section>

      {/* 5. Thử thách cuộc đời */}
      <section className="card">
        <h2>4 thử thách cuộc đời</h2>
        <div className="tsh-periods">
          {r.challenges.map((pe) => (
            <div key={pe.index} className={`tsh-period${pe.current ? ' now' : ''}`}>
              <span className="p-num">{pe.value}</span>
              <span className="p-range">{pe.range}</span>
              <span>{pe.head}.</span>
            </div>
          ))}
        </div>
        {curChallenge?.text && (
          <div className="reading" style={{ marginTop: 6 }}>
            <h3>Thử thách hiện tại — số {curChallenge.value}</h3>
            <p>{curChallenge.text}</p>
          </div>
        )}
      </section>

      {/* 6. Biểu đồ tên (nếu có tên) */}
      {n && (
        <section className="card">
          <h2>Biểu đồ tên</h2>
          <p className="small muted">{n.normalized}</p>
          <div className="tsh-letters">
            {n.letters.map((l, i) => (
              <div key={i} className={`l ${l.vowel ? 'vowel' : 'consonant'}`}>
                <span className="ch">{l.ch}</span>
                <span className="val">{l.value}</span>
              </div>
            ))}
          </div>
          <div className="tsh-name-stats">
            <div className="stat">
              <div className="stat-label">Chỉ số biểu đạt</div>
              <div className="stat-value">{n.expression}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Chỉ số linh hồn</div>
              <div className="stat-value">{n.soul}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Chỉ số nhân cách</div>
              <div className="stat-value">{n.personality}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Chỉ số trưởng thành</div>
              <div className="stat-value">{n.maturity}</div>
            </div>
          </div>
          <div className="reading">
            {n.soulText && <p><strong>Linh hồn ({n.soul}):</strong> {n.soulText}</p>}
            {n.personaText && <p><strong>Nhân cách ({n.personality}):</strong> {n.personaText}</p>}
          </div>
          {n.missing.length > 0 && (
            <>
              <h3>Số thiếu trong tên</h3>
              <div className="tsh-missing">
                {n.missing.map((m) => <span key={m.digit} className="m">{m.digit}</span>)}
              </div>
              <p className="small muted">Những con số không xuất hiện trong tên — bài học cần bổ sung qua trải nghiệm.</p>
            </>
          )}
        </section>
      )}

      <p className="footer-note">
        Thần số học Pythagoras mang tính tham khảo, giúp bạn hiểu thêm về bản thân và xu hướng cuộc sống.
      </p>
    </>
  );
}

export default function ThanSoHoc() {
  return (
    <ToolShell<Data> toolId="than-so-hoc" options={{ hour: 'none', gender: false, name: true }}>
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
