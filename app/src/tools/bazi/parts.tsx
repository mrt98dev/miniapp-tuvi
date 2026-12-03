// Các khối giao diện dùng chung cho Bát tự, Vận khí và các trang chủ đề.
// Chỉ hiển thị: mọi dữ liệu đã được backend tính sẵn (xem backend/src/tools/bazi/view.ts).
import type { ReactNode } from 'react';
import type { Hanh } from '../../lib/labels';
import Score from '../../components/Score';
import type {
  DaiVanCur, DaiVanData, DayMasterData, ElementData, GodsData, GroupLegendData, HanhApplyData, LuuNienData,
  PeriodView, PillarTableData, RelationsData, StrengthData, ThanSatData,
} from '@be/tools/bazi/view';
import './bazi.css';

export const H = ({ h, children }: { h: Hanh; children?: ReactNode }) => <span className={'c-' + h}>{children ?? h}</span>;

export function Footer({ text }: { text: string }) {
  return <p className="footer-note">{text}</p>;
}

export function Notes({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  return (
    <div className="card small" role="note">
      {notes.map((n) => <div key={n} className="bz-note">{n}</div>)}
    </div>
  );
}

/** Bảng tứ trụ: cột Năm · Tháng · Ngày · Giờ. */
export function PillarTable({ table, compact = false }: { table: PillarTableData; compact?: boolean }) {
  const ps = table.pillars;
  const noHour = !table.hasHour;
  return (
    <div className="table-wrap">
      <table className="bz-pillars">
        <thead>
          <tr>
            <th className="rh" />
            {ps.map((p) => <th key={p.key}>Trụ {p.label.toLowerCase()}</th>)}
            {noHour && <th className="muted">Giờ ?</th>}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th className="rh">Thập thần</th>
            {ps.map((p) => <td key={p.key} className="tg">{p.canTenGod ?? <b>Nhật chủ</b>}</td>)}
            {noHour && <td />}
          </tr>
          <tr>
            <th className="rh">Thiên can</th>
            {ps.map((p) => (
              <td key={p.key} className={p.key === 'day' ? 'dm' : ''}>
                <span className={'big c-' + p.canHanh}>{p.canName}</span>
                <div className="tg">{p.canHanh}</div>
              </td>
            ))}
            {noHour && <td className="muted">—</td>}
          </tr>
          <tr>
            <th className="rh">Địa chi</th>
            {ps.map((p) => (
              <td key={p.key}>
                <span className={'big c-' + p.chiHanh}>{p.chiName}</span>
                <div className="tg">{p.chiHanh}</div>
              </td>
            ))}
            {noHour && <td className="muted">—</td>}
          </tr>
          <tr>
            <th className="rh">Tàng can</th>
            {ps.map((p) => (
              <td key={p.key}>
                {p.hidden.map((h) => (
                  <span key={h.can} className="hid" title={`Khí ${h.role}`}>
                    <span className={'c-' + h.hanh}>{h.name}</span> <em>{h.tenGod}</em>
                  </span>
                ))}
              </td>
            ))}
            {noHour && <td />}
          </tr>
          {!compact && (
            <>
              <tr>
                <th className="rh">Nạp âm</th>
                {ps.map((p) => <td key={p.key} className="ts"><H h={p.napAm.hanh}>{p.napAm.name}</H></td>)}
                {noHour && <td />}
              </tr>
              <tr>
                <th className="rh">Trường sinh</th>
                {ps.map((p) => <td key={p.key} className="ts" title={p.truongSinhInfo}>{p.truongSinh}</td>)}
                {noHour && <td />}
              </tr>
              <tr>
                <th className="rh">Thần sát</th>
                {ps.map((p) => (
                  <td key={p.key}>
                    {p.thanSat.length ? p.thanSat.map((s) => <span key={s} className="sat">{s}</span>) : <span className="muted">—</span>}
                  </td>
                ))}
                {noHour && <td />}
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function ElementBars({ el }: { el: ElementData }) {
  return (
    <div className="bars">
      {el.bars.map((b) => (
        <div className="bar-row" key={b.h}>
          <span className={'c-' + b.h} style={{ fontWeight: 600 }}>{b.h}</span>
          <span className="bar-track"><i className={'bg-' + b.h} style={{ width: `${b.width}%` }} /></span>
          <span className="small muted">{b.pct}%</span>
        </div>
      ))}
    </div>
  );
}

export function ElementCard({ el }: { el: ElementData }) {
  const missing = el.missing;
  return (
    <section className="card">
      <h2>Ngũ hành trong tứ trụ</h2>
      <ElementBars el={el} />
      <p className="small muted" style={{ marginTop: 8 }}>
        Tính cả can lộ (mỗi can 1 điểm) và tàng can trong địa chi (khí chính/trung/dư theo tỷ lệ).
      </p>
      <p className="small">
        Hành nổi trội: <b><H h={el.top} /></b>.{' '}
        {missing.length > 0 ? <>Hành gần như vắng mặt: {missing.map((h, i) => <span key={h}>{i ? ', ' : ''}<b><H h={h} /></b></span>)}.</> : 'Không có hành nào vắng hẳn.'}
      </p>
    </section>
  );
}

export function DayMasterCard({ dm }: { dm: DayMasterData }) {
  return (
    <section className="card reading">
      <h2>Nhật chủ {dm.name} <H h={dm.hanh}>({dm.yinYang} {dm.hanh})</H></h2>
      <p><b>Hình tượng:</b> {dm.image}. {dm.text}</p>
    </section>
  );
}

export function StrengthCard({ s, detailed = false }: { s: StrengthData; detailed?: boolean }) {
  return (
    <section className="card reading">
      <h2>Vượng suy nhật chủ</h2>
      <div className="grid-2" style={{ marginBottom: 10 }}>
        <div className="stat">
          <div className="stat-label">Mức độ</div>
          <div className="stat-value">{s.level}</div>
          <span className={'pill ' + s.tone}>{s.score}/100</span>
        </div>
        <div className="stat">
          <div className="stat-label">Ba tiêu chí</div>
          <div className="chips">
            <span className={'pill ' + (s.dacLenh ? 'good' : 'bad')}>{s.dacLenh ? '✓' : '✗'} Đắc lệnh</span>
            <span className={'pill ' + (s.dacDia ? 'good' : 'bad')}>{s.dacDia ? '✓' : '✗'} Đắc địa</span>
            <span className={'pill ' + (s.dacThe ? 'good' : 'bad')}>{s.dacThe ? '✓' : '✗'} Đắc thế</span>
          </div>
        </div>
      </div>
      <p>{s.info}</p>
      {detailed && (
        <>
          <h3>Đắc lệnh — sức mạnh theo mùa</h3>
          <p>
            Sinh tháng {s.monthChiName}, {s.dmHanh} ở trạng thái <b>{s.seasonState}</b> ({s.seasonInfo}).{' '}
            {s.dacLenh ? 'Khí chính của tháng sinh trợ nhật chủ nên được xem là đắc lệnh.' : 'Khí chính của tháng không sinh trợ nhật chủ nên không đắc lệnh.'}
          </p>
          <h3>Đắc địa — gốc rễ trong địa chi</h3>
          <p>{s.roots.length ? <>Nhật chủ có gốc (tàng can cùng hành) ở: {s.roots.join(', ')}.</> : 'Không có tàng can cùng hành trong các địa chi — nhật chủ "phù du", dễ chịu tác động bên ngoài.'}</p>
          <h3>Đắc thế — trợ lực từ thiên can</h3>
          <p>{s.helpers.length ? <>Các can trợ giúp (cùng hành hoặc sinh cho nhật chủ): {s.helpers.join(', ')}.</> : 'Không có thiên can nào khác sinh trợ nhật chủ.'}</p>
          <p className="small muted">
            Điểm được tính từ tỷ lệ lực sinh trợ ({s.supportPct}% tổng lực, trong đó lệnh tháng được nhân hệ số cao nhất). Các trường phái có cách cân khác nhau, nên xem đây là ước lượng.
          </p>
        </>
      )}
    </section>
  );
}

export function GodsCard({ gods, title = 'Dụng thần · Hỷ thần · Kỵ thần' }: { gods: GodsData; title?: string }) {
  return (
    <section className="card reading">
      <h2>{title}</h2>
      <div className="bz-gods">
        {gods.roles.map((r) => (
          <div key={r.role} className={'bz-god ' + r.tone}>
            <div className="r">{r.label}</div>
            <div className="h"><H h={r.hanh} /></div>
            <div className="small muted">{r.group}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10 }}>
        {gods.method.map((m) => <p key={m} className="small">{m}</p>)}
        {gods.dieuHauNote && <p className="small bz-note">Điều hầu: {gods.dieuHauNote}</p>}
      </div>
    </section>
  );
}

/** Gợi ý ứng dụng ngũ hành (màu, hướng, nghề) cho một hành. */
export function HanhApply({ info, title }: { info: HanhApplyData; title: string }) {
  return (
    <div>
      <h3>{title} <H h={info.h} /></h3>
      <table className="kv">
        <tbody>
          <tr><th>Màu sắc</th><td>{info.colors}</td></tr>
          <tr><th>Phương hướng</th><td>{info.direction}</td></tr>
          <tr><th>Con số</th><td>{info.numbers}</td></tr>
          <tr><th>Ngành nghề</th><td>{info.careers}</td></tr>
          <tr><th>Thói quen</th><td>{info.habits}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export function RelationsCard({ rel }: { rel: RelationsData }) {
  return (
    <section className="card">
      <h2>Quan hệ can chi trong lá số</h2>
      {rel.items.length === 0 ? (
        <p className="muted small">Các can chi trong tứ trụ không tạo thành hợp, xung, hình, hại đáng kể — cấu trúc khá yên tĩnh.</p>
      ) : (
        <div className="bz-rel">
          {rel.items.map((r, i) => (
            <div key={i}>
              <span className={'pill ' + r.tone}>{r.kind}</span>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
      )}
      {rel.items.length > 0 && (
        <details className="acc" style={{ marginTop: 8 }}>
          <summary><span className="small">Ý nghĩa các loại quan hệ</span></summary>
          <div className="body small">
            {rel.kinds.map((k) => <p key={k.kind}><b>{k.kind}:</b> {k.info}</p>)}
          </div>
        </details>
      )}
    </section>
  );
}

export function ThanSatCard({ ts }: { ts: ThanSatData }) {
  return (
    <section className="card reading">
      <h2>Thần sát cơ bản</h2>
      {ts.hits.length === 0 && <p className="muted small">Không có thần sát cơ bản nào rơi vào tứ trụ.</p>}
      {ts.hits.map((s) => (
        <p key={s.name} className="small">
          <b>{s.name}</b> ({s.where}): {s.info}
        </p>
      ))}
      <p className="small muted">Không vong của trụ ngày: {ts.khongVong}.</p>
    </section>
  );
}

export function PeriodLine({ r }: { r: PeriodView }) {
  return (
    <>
      <p className="small">
        Can <b>{r.canName}</b> là <b>{r.stemGod}</b> ({r.stemRoleLabel.toLowerCase()}), chi <b>{r.chiName}</b> mang khí <b>{r.branchGod}</b> ({r.branchRoleLabel.toLowerCase()}).{' '}
        Chủ đề: {r.theme}.
      </p>
      <p className="small">{r.advice}</p>
      {r.relations.length > 0 && (
        <div className="chips">
          {r.relations.map((x, i) => <span key={i} className={'pill ' + x.tone}>{x.text}</span>)}
        </div>
      )}
    </>
  );
}

export function DaiVanCard({ dv, cur, onPick }: { dv: DaiVanData; cur: DaiVanCur | null; onPick?: (y: number) => void }) {
  return (
    <section className="card">
      <h2>Đại vận 10 năm</h2>
      <p className="small">
        {dv.gender}, năm {dv.yearCanName} ({dv.yearYinYang}) → đại vận đi <b>{dv.forward ? 'thuận' : 'nghịch'}</b>.
        Khoảng cách tới tiết {dv.termName} ({dv.termDate}) là {dv.days} ngày ÷ 3 ⇒ khởi vận lúc <b>{dv.startYears} tuổi {dv.startMonths} tháng</b> (khoảng năm {dv.startYear}).
      </p>
      <div className="bz-luck">
        {dv.pillars.map((p) => (
          <button key={p.index} className={cur?.index === p.index ? 'now' : ''} onClick={() => onPick?.(p.fromYear)} title={p.info}>
            <span className="n">{p.name}</span>
            {p.fromYear}–{p.toYear}
            <br />
            <span className="muted">{p.ageFrom}t · {p.tenGod}</span>
          </button>
        ))}
      </div>
      {cur && (
        <div style={{ marginTop: 10 }}>
          <h3>Đại vận đang đi (năm {cur.year}): {cur.name}</h3>
          <p className="small">Can vận <b>{cur.tenGod}</b> — {cur.info} Chi vận mang khí <b>{cur.branchGod}</b>.</p>
        </div>
      )}
      {!dv.hasHour && <p className="small muted">Không rõ giờ sinh nên tuổi khởi vận có thể lệch vài tháng.</p>}
    </section>
  );
}

export function LuuNienCard({ ln, setYear }: { ln: LuuNienData; setYear: (y: number) => void }) {
  const year = ln.year;
  return (
    <section className="card reading">
      <div className="bz-year-nav">
        <h2>Lưu niên {year} · {ln.name}</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn ghost" style={{ padding: '6px 12px' }} aria-label="Năm trước" onClick={() => setYear(year - 1)}>‹</button>
          <button className="btn ghost" style={{ padding: '6px 12px' }} aria-label="Năm sau" onClick={() => setYear(year + 1)}>›</button>
        </div>
      </div>
      <p className="small muted">Năm can chi tính từ Lập Xuân {year} đến trước Lập Xuân {year + 1}. Tuổi tròn trong năm: {ln.age}.</p>
      <div style={{ margin: '6px 0 10px' }}><Score value={ln.period.score} label={ln.period.verdict} /></div>
      <PeriodLine r={ln.period} />
      {ln.daiVan && (
        <p className="small">Năm này nằm trong đại vận <b>{ln.daiVan.name}</b> ({ln.daiVan.verdict.toLowerCase()}) — nền chung của cả 10 năm, lưu niên là sắc thái riêng từng năm.</p>
      )}
    </section>
  );
}

export function GroupLegend({ groups }: { groups: GroupLegendData }) {
  return (
    <table className="kv small">
      <tbody>
        {groups.map((g) => (
          <tr key={g.group}><th>{g.group}</th><td><H h={g.hanh} /> — {g.info}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
