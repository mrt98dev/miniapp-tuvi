import type { ReactNode } from 'react';
import ToolShell from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers, ThanSoTopicId } from '@be/tools/thansohoc/api';
import './thansohoc.css';

export type { ThanSoTopicId };

type Data = ToolData<typeof handlers, 'con-so-chu-dao'>;
type Cycle = Data['cycles']['py'];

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

function ConSoChuDao({ r }: { r: Data }) {
  const lp = r.lifePath;
  return (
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
      <p className="small muted" style={{ marginTop: 8 }}>
        Tính theo ngày dương lịch {r.solarText}: cộng mọi chữ số rồi rút gọn, giữ nguyên 11, 22, 33.
      </p>
    </section>
  );
}

function BieuDoNgaySinh({ r }: { r: Data }) {
  return (
    <>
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
      </section>
      <section className="card">
        <h2>Chi tiết từng con số</h2>
        {r.digits.map((d) => (
          <details key={d.digit} className="acc">
            <summary>
              <span className="t">{d.title}</span>
              <span className="s">{d.theme}</span>
            </summary>
            <div className="body reading"><p>{d.text}</p></div>
          </details>
        ))}
      </section>
    </>
  );
}

function CycleSection({ r, scope }: { r: Data; scope: 'nam' | 'thang' | 'ngay' }) {
  const { py, pm, pd } = r.cycles;
  const info: Cycle = scope === 'nam' ? py : scope === 'thang' ? pm : pd;

  return (
    <>
      <section className="card">
        <h2>{r.cycles.labels[scope]}</h2>
        <div className="stat" style={{ textAlign: 'center', margin: '8px 0' }}>
          <div className="stat-value" style={{ fontSize: 32 }}>{info.value}</div>
          <div className="small" style={{ fontWeight: 600 }}>{info.title}</div>
        </div>
        <div className="reading">
          <p>{info.theme}</p>
        </div>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Nên làm</th><td>{info.do}</td></tr>
              <tr><th>Tránh</th><td>{info.avoid}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="card">
        <h2>Tổng quan chu kỳ</h2>
        <div className="tsh-cycles">
          <div className="tsh-cycle stat">
            <div className="c-label">Năm</div>
            <div className="c-num">{py.value}</div>
            <div className="c-title">{py.title}</div>
          </div>
          <div className="tsh-cycle stat">
            <div className="c-label">Tháng</div>
            <div className="c-num">{pm.value}</div>
            <div className="c-title">{pm.title}</div>
          </div>
          <div className="tsh-cycle stat">
            <div className="c-label">Ngày</div>
            <div className="c-num">{pd.value}</div>
            <div className="c-title">{pd.title}</div>
          </div>
        </div>
      </section>
    </>
  );
}

function Periods({ title, sub, label, items }: { title: string; sub: string; label: string; items: Data['pinnacles'] }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="small muted">{sub}</p>
      <div className="tsh-periods">
        {items.map((pe) => (
          <div key={pe.index} className={`tsh-period${pe.current ? ' now' : ''}`}>
            <span className="p-num">{pe.value}</span>
            <span className="p-range">{pe.range}</span>
            <span>{pe.brief}</span>
          </div>
        ))}
      </div>
      {items.map((pe) => (
        pe.text !== null && (
          <details key={pe.index} className="acc">
            <summary>
              <span className="t">{label} {pe.index} — số {pe.value} ({pe.range})</span>
              {pe.current && <span className="pill mid">Hiện tại</span>}
            </summary>
            <div className="body reading"><p>{pe.text}</p></div>
          </details>
        )
      ))}
    </section>
  );
}

function BieuDoTen({ r }: { r: Data }) {
  const n = r.name;
  if (!n) {
    return <section className="card error">Vui lòng nhập họ tên để xem biểu đồ tên.</section>;
  }

  return (
    <>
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
        <div className="small muted" style={{ margin: '4px 0' }}>
          <span className="chip cat" style={{ fontSize: 11 }}>Nguyên âm</span> → chỉ số linh hồn &nbsp;
          <span className="chip" style={{ fontSize: 11 }}>Phụ âm</span> → chỉ số nhân cách
        </div>
        <div className="tsh-name-stats">
          <div className="stat">
            <div className="stat-label">Biểu đạt (tổng)</div>
            <div className="stat-value">{n.expression}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Linh hồn</div>
            <div className="stat-value">{n.soul}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Nhân cách</div>
            <div className="stat-value">{n.personality}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Trưởng thành</div>
            <div className="stat-value">{n.maturity}</div>
          </div>
        </div>
      </section>
      <section className="card reading">
        <h2>Luận giải</h2>
        {n.soulText && <p><strong>Linh hồn — số {n.soul}:</strong> {n.soulText}</p>}
        {n.personaText && <p><strong>Nhân cách — số {n.personality}:</strong> {n.personaText}</p>}
        {n.expressionText && <p><strong>Biểu đạt — số {n.expression}:</strong> {n.expressionText}</p>}
      </section>
      {n.missing.length > 0 && (
        <section className="card">
          <h2>Số thiếu trong tên</h2>
          <div className="tsh-missing">
            {n.missing.map((m) => <span key={m.digit} className="m">{m.digit}</span>)}
          </div>
          <p className="small muted">Con số vắng mặt trong tên — bài học cần bổ sung qua trải nghiệm sống.</p>
          {n.missing.map((m) => (
            <details key={m.digit} className="acc">
              <summary><span className="t">Thiếu số {m.digit}</span></summary>
              <div className="body reading"><p>{m.text}</p></div>
            </details>
          ))}
        </section>
      )}
    </>
  );
}

const TOPIC_MAP: Record<ThanSoTopicId, (props: { r: Data }) => ReactNode> = {
  'con-so-chu-dao': ConSoChuDao,
  'bieu-do-ngay-sinh': BieuDoNgaySinh,
  'nam-ca-nhan': ({ r }) => <CycleSection r={r} scope="nam" />,
  'thang-ca-nhan': ({ r }) => <CycleSection r={r} scope="thang" />,
  'ngay-ca-nhan': ({ r }) => <CycleSection r={r} scope="ngay" />,
  'dinh-cao-cuoc-doi': ({ r }) => (
    <Periods title="4 đỉnh cao cuộc đời" sub={`Giai đoạn thuận lợi nhất, dựa trên số chủ đạo ${r.lifePath.value}`} label="Đỉnh" items={r.pinnacles} />
  ),
  'thu-thach-cuoc-doi': ({ r }) => (
    <Periods title="4 thử thách cuộc đời" sub="Bài học cần vượt qua tại mỗi giai đoạn" label="Thử thách" items={r.challenges} />
  ),
  'bieu-do-ten': BieuDoTen,
};

const NEEDS_NAME = new Set<ThanSoTopicId>(['bieu-do-ten']);

export default function ThanSoTopic({ topic }: { topic: ThanSoTopicId }) {
  const Comp = TOPIC_MAP[topic];
  const needsName = NEEDS_NAME.has(topic);
  return (
    <ToolShell<Data> toolId={topic} options={{ hour: 'none', gender: false, name: needsName }}>
      {(data) => <Comp r={data} />}
    </ToolShell>
  );
}
