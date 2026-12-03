import ToolShell from '../../components/ToolShell';
import Score from '../../components/Score';
import type { BirthInput } from '@be/engine/chart';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import type { ChuDeTopic } from '@be/tools/tuvi/chude';
import { ChartLink, DecadeTable, PalaceBlock, StarsWhere, TUVI_FORM } from './common';

export type { ChuDeTopic };

type Data = ToolData<typeof handlers, 'cung-menh'>;
type Body = Data['body'];
type B<K extends Body['kind']> = Extract<Body, { kind: K }>;
type StarText = { name: string; text: string };

const StarParas = ({ stars, where }: { stars: StarText[]; where?: string }) => (
  <>{stars.map((s) => <p key={s.name}><b>{s.name}</b>{where ? ` ở ${where}` : ''}: {s.text}</p>)}</>
);

function PalaceTopic({ b }: { b: B<'palace'> }) {
  const m = b.menhExtra;
  return (
    <>
      <PalaceBlock b={b.block} />
      {m && (
        <section className="card">
          <h2>Chân dung tóm tắt</h2>
          <div className="chips">{m.keywords.map((k) => <span key={k} className="chip">{k}</span>)}</div>
          <table className="kv">
            <tbody>
              <tr><th>Bản mệnh</th><td>{m.banMenh} — {m.cuc}</td></tr>
              <tr><th>Mệnh chủ</th><td>{m.menhChu}</td></tr>
              <tr><th>Thân chủ</th><td>{m.thanChu}</td></tr>
              <tr><th>Thân cư</th><td>{m.thanCu}</td></tr>
            </tbody>
          </table>
        </section>
      )}
      <section className="card reading">
        <h2>Khi đại hạn đi qua cung {b.name}</h2>
        <p>
          Từ {b.from} đến {b.to} tuổi, đại hạn đi vào chính cung {b.name}: chủ đề “{b.ask}” trở thành trọng tâm của
          cả 10 năm. Tứ hóa của đại hạn này (can {b.can}): Lộc ở {b.loc.star} (cung {b.loc.palace}), Kỵ ở{' '}
          {b.ky.star} (cung {b.ky.palace}).
        </p>
        <h3>Cung {b.name} qua từng đại hạn</h3>
        <p className="small muted">
          Mỗi đại hạn có một “cung {b.name} của đại hạn” riêng. Giai đoạn thuận nhất: {b.best.from}–{b.best.to} tuổi; giai đoạn cần thận
          trọng nhất: {b.worst.from}–{b.worst.to} tuổi.
        </p>
        <DecadeTable rows={b.decades} />
      </section>
    </>
  );
}

function ThanTopic({ b }: { b: B<'than'> }) {
  return (
    <>
      <section className="card reading">
        <h2>Thân cư {b.name}</h2>
        <p>{b.thanMeaning}</p>
        <p>
          Cung Thân của bạn đóng tại {b.chi}, trùng với cung <b>{b.name}</b>: {b.palaceMeaning} Từ khoảng 30–35 tuổi trở đi, lĩnh vực này
          sẽ là nơi bạn dồn nhiều tâm sức và cũng là nơi thể hiện rõ nhất con người hành động của bạn.
        </p>
        <p>
          Thân chủ là <b>{b.thanChu}</b>{b.thanChuText}
        </p>
      </section>
      <PalaceBlock b={b.block} />
    </>
  );
}

type DaiVanBlock = NonNullable<B<'dai-van'>['cur']>;

function DaiVanCard({ d }: { d: DaiVanBlock }) {
  return (
    <section className="card reading">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{d.label}: {d.from}–{d.to} tuổi</h2>
        <Score value={d.score} label={`${d.verdict} · ${d.score}`} />
      </div>
      <p className="muted small">Đại hạn tại cung {d.name} ({d.can} {d.chi}) · {d.starLine}</p>
      <p>Trọng tâm 10 năm: {d.ask}</p>
      {d.stars.map((s) => <p key={s.name}><b>{s.name} ({s.label})</b>: {s.text}</p>)}
      <h3>Tứ hóa đại hạn (can {d.can})</h3>
      <table className="kv">
        <tbody>
          {d.hoa.map((h) => (
            <tr key={h.h}>
              <th>{h.h}</th>
              <td>
                {h.star} → cung {h.palace}
                <div className="small muted">{h.text}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function DaiVanTopic({ b }: { b: B<'dai-van'> }) {
  return (
    <>
      {b.cur ? <DaiVanCard d={b.cur} /> : <div className="card muted">Năm {b.viewYear} chưa vào đại vận đầu tiên (bắt đầu từ {b.cucSo} tuổi).</div>}
      {b.next && <DaiVanCard d={b.next} />}
      <section className="card">
        <h2>Toàn bộ 12 đại vận</h2>
        <div className="timeline">
          {b.all.map((d) => (
            <div key={d.index} className={'tl-row' + (d.isCurrent ? ' now' : '')}>
              <span>{d.from}–{d.to}</span>
              <span className="small">{d.name} <span className="muted">({d.starLine})</span></span>
              <Score value={d.score} label={d.verdict} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function TieuVanTopic({ b }: { b: B<'tieu-van'> }) {
  return (
    <>
      <section className="card reading">
        <h2>Năm {b.year} ({b.canChi}) — {b.age} tuổi</h2>
        {b.yearly.map((t) => <p key={t}>{t}</p>)}
      </section>
      <PalaceBlock b={b.block} />
      <section className="card">
        <h2>Nguyệt hạn từng tháng</h2>
        <div className="months">
          {b.monthly.map((m) => (
            <div className="month" key={m.month}>
              <b>Tháng {m.month}</b>
              <span className="muted small">{m.palace}</span>
              <div><Score value={m.score} label={m.verdict} /></div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function TaiVanTopic({ b }: { b: B<'tai-van'> }) {
  return (
    <>
      <section className="card reading">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0 }}>Tổng quan tài vận</h2>
          <Score value={b.avg} label={`${b.verdict} · ${b.avg}`} />
        </div>
        <p>
          Tài vận được xem qua bộ ba cung: <b>Tài Bạch</b> (cách kiếm tiền), <b>Phúc Đức</b> (nguồn phúc, khả năng hưởng) và <b>Điền Trạch</b> (khả năng giữ
          của, tích lũy tài sản). Điểm lần lượt: {b.scores.tai} · {b.scores.phuc} · {b.scores.dien}.
        </p>
        <StarParas stars={b.stars} where="Tài Bạch" />
        {b.borrowed !== null && <p>Tài Bạch vô chính diệu, mượn sao cung Phúc Đức: {b.borrowed} — tiền bạc phụ thuộc nhiều vào hoàn cảnh và các phụ tinh đi kèm.</p>}
        <p>
          Giai đoạn tài chính thuận nhất: {b.top}. Năm {b.viewYear}, Lưu Hóa Lộc vào cung{' '}
          {b.luuLoc} — cơ hội tiền bạc trong năm đến từ lĩnh vực của cung này.
        </p>
      </section>
      <StarsWhere data={b.where} />
      <PalaceBlock b={b.block} />
      <section className="card"><h2>Tài Bạch qua các đại hạn</h2><DecadeTable rows={b.decades} /></section>
    </>
  );
}

function TinhDuyenTopic({ b }: { b: B<'tinh-duyen'> }) {
  return (
    <>
      <section className="card reading">
        <h2>Đường tình duyên</h2>
        <StarParas stars={b.stars} where="Phu Thê" />
        {b.borrowed !== null && <p>Phu Thê vô chính diệu (mượn {b.borrowed}): chuyện tình cảm phụ thuộc nhiều vào hoàn cảnh gặp gỡ, nên tìm hiểu kỹ trước khi gắn bó.</p>}
        <p>{b.daoText}</p>
        {b.tuanTriet && <p>Phu Thê gặp {b.tuanTriet}: chuyện hôn nhân thường đến muộn hoặc trải qua thử thách ban đầu; kết hôn sau khi sự nghiệp ổn định thường bền hơn.</p>}
      </section>
      <section className="card">
        <h2>Những năm có tín hiệu tình duyên</h2>
        <p className="small muted">Năm mà tiểu hạn hoặc Lưu Thái Tuế gặp Hồng Loan, Thiên Hỷ, Đào Hoa hay đi vào cung Phu Thê — thường có tin vui, gặp gỡ, cưới hỏi.</p>
        {b.noUpcoming && <p className="muted">Không có năm nổi bật trong khoảng 16–45 tuổi còn lại.</p>}
        <table className="kv">
          <tbody>
            {b.years.map((y) => (
              <tr key={y.year}>
                <th>{y.year} <span className="muted small">{y.canChi}</span></th>
                <td>{y.age} tuổi · <span className="small">{y.reasons.join('; ')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <PalaceBlock b={b.block} />
      <StarsWhere data={b.where} />
    </>
  );
}

function CongDanhTopic({ b }: { b: B<'cong-danh'> }) {
  return (
    <>
      <section className="card reading">
        <h2>Công danh, học vấn</h2>
        <StarParas stars={b.stars} where="Quan Lộc" />
        {b.borrowed !== null && <p>Quan Lộc vô chính diệu, mượn {b.borrowed}: sự nghiệp linh hoạt, dễ thay đổi hướng đi; hợp làm nhiều việc hoặc nghề tự do.</p>}
        <p>{b.studyText}</p>
        <p>Giai đoạn công danh thuận lợi nhất: {b.top}.</p>
      </section>
      <PalaceBlock b={b.block} />
      <section className="card"><h2>Quan Lộc qua các đại hạn</h2><DecadeTable rows={b.decades} /></section>
      <StarsWhere data={b.where} />
    </>
  );
}

function GiaDaoTopic({ b }: { b: B<'gia-dao'> }) {
  return (
    <>
      <section className="card">
        <h2>Tổng quan gia đạo</h2>
        <div className="timeline">
          {b.rows.map((r) => (
            <div className="tl-row" key={r.name} style={{ gridTemplateColumns: '90px 1fr 110px' }}>
              <b>{r.name}</b>
              <span className="small muted">{r.starLine}</span>
              <Score value={r.score} label={r.verdict} />
            </div>
          ))}
        </div>
      </section>
      {b.blocks.map((x) => <PalaceBlock key={x.title} b={x} />)}
    </>
  );
}

function SucKhoeTopic({ b }: { b: B<'suc-khoe'> }) {
  return (
    <>
      <section className="card reading">
        <h2>Sức khỏe theo lá số</h2>
        <StarParas stars={b.stars} />
        <p>{b.satText}</p>
        <p className="small muted">Lá số chỉ gợi ý xu hướng. Khi có triệu chứng bất thường, hãy đi khám bác sĩ và kiểm tra sức khỏe định kỳ.</p>
      </section>
      <section className="card">
        <h2>Năm cần chú ý sức khỏe (10 năm tới)</h2>
        {b.years.length === 0 ? <p className="muted">Không có năm nào nổi bật về hạn sức khỏe.</p> : (
          <table className="kv"><tbody>
            {b.years.map((y) => <tr key={y.year}><th>{y.year} <span className="small muted">{y.canChi}</span></th><td>{y.age} tuổi · {y.why}</td></tr>)}
          </tbody></table>
        )}
      </section>
      <PalaceBlock b={b.block} />
    </>
  );
}

function Body({ b }: { b: Body }) {
  switch (b.kind) {
    case 'palace': return <PalaceTopic b={b} />;
    case 'than': return <ThanTopic b={b} />;
    case 'dai-van': return <DaiVanTopic b={b} />;
    case 'tieu-van': return <TieuVanTopic b={b} />;
    case 'tai-van': return <TaiVanTopic b={b} />;
    case 'tinh-duyen': return <TinhDuyenTopic b={b} />;
    case 'cong-danh': return <CongDanhTopic b={b} />;
    case 'gia-dao': return <GiaDaoTopic b={b} />;
    case 'suc-khoe': return <SucKhoeTopic b={b} />;
  }
}

function Result({ d, input }: { d: Data; input: BirthInput }) {
  return (
    <>
      {d.notes.map((n) => <div key={n} className="card small">ⓘ {n}</div>)}
      <p className="small muted" style={{ margin: 0 }}>{d.header}</p>
      <Body b={d.body} />
      <ChartLink input={input} />
      <p className="footer-note">{d.disclaimer}</p>
    </>
  );
}

export default function ChuDe({ topic }: { topic: ChuDeTopic }) {
  return (
    <ToolShell<Data> toolId={topic} options={TUVI_FORM}>
      {(data, input) => <Result d={data} input={input} />}
    </ToolShell>
  );
}
