import type { ReactNode } from 'react';
import ToolShell from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/bazi/api';
import {
  ElementCard, Footer, GodsCard, H, HanhApply, Notes, PillarTable, RelationsCard, StrengthCard,
} from './parts';

export type BaziTopicId = 'dung-than' | 'hy-ky-than' | 'vuong-suy-ngu-hanh' | 'ngu-hanh-ban-menh' | 'thien-can-dia-chi';
type D<K extends BaziTopicId> = ToolData<typeof handlers, K>;

const INTRO: Record<BaziTopicId, string> = {
  'dung-than': 'Dụng thần là hành giúp bát tự của bạn cân bằng nhất. Biết dụng thần để chọn màu sắc, hướng, nghề nghiệp và thói quen bổ trợ.',
  'hy-ky-than': 'Ngũ hành trong bát tự chia thành năm vai trò: dụng, hỷ (có lợi), nhàn (trung tính), cừu, kỵ (bất lợi). Xem để biết nên tăng cường và hạn chế điều gì.',
  'vuong-suy-ngu-hanh': 'Nhật chủ mạnh hay yếu là bước nền tảng của bát tự: xét theo mùa sinh (đắc lệnh), gốc rễ (đắc địa) và trợ lực (đắc thế).',
  'ngu-hanh-ban-menh': 'Ngũ hành bản mệnh theo nạp âm năm sinh, kèm màu sắc, hướng, con số và nghề nghiệp phù hợp.',
  'thien-can-dia-chi': 'Giải thích từng thiên can, địa chi trong tứ trụ của bạn và các quan hệ hợp, xung, hình, hại giữa chúng.',
};

function DungThan({ r }: { r: D<'dung-than'> }) {
  return (
    <>
      <StrengthCard s={r.strength} />
      <GodsCard gods={r.gods} title="Dụng thần của bạn" />
      <section className="card reading">
        <h2>Dụng thần <H h={r.dung} /> — ý nghĩa với bạn</h2>
        <p>
          Với nhật chủ {r.dmName} {r.dmHanh}, hành <H h={r.dung} /> thuộc nhóm <b>{r.dungGroup}</b> — đại diện cho {r.dungGroupInfo}.
          Khi đời sống có thêm yếu tố này, bạn thường thấy cân bằng và dễ phát huy hơn.
        </p>
        <HanhApply info={r.dungApply} title="Ứng dụng dụng thần" />
        <HanhApply info={r.hyApply} title="Bổ trợ bằng hỷ thần" />
        <h3>Nên tiết chế</h3>
        <p className="small">
          Hành <H h={r.ky} /> là kỵ thần: không cần né tránh tuyệt đối, chỉ nên hạn chế dùng quá nhiều màu {r.kyColors} trong không gian chính và cân nhắc kỹ khi mọi lựa chọn đều nghiêng về hành này.
        </p>
        {r.dieuHauNote && <p className="small bz-note">Điều hầu: {r.dieuHauNote}</p>}
        <p className="small muted">Dụng thần là công cụ điều chỉnh; năng lực, sức khỏe và nỗ lực thực tế vẫn là yếu tố quyết định.</p>
      </section>
    </>
  );
}

function HyKyThan({ r }: { r: D<'hy-ky-than'> }) {
  return (
    <>
      <GodsCard gods={r.gods} title="Năm vai trò ngũ hành" />
      <section className="card">
        <h2>Ý nghĩa từng vai trò</h2>
        <div className="table-wrap">
          <table className="kv">
            <thead><tr><th>Vai trò</th><th>Hành</th><th>Ý nghĩa & cách dùng</th></tr></thead>
            <tbody>
              {r.rows.map((x) => (
                <tr key={x.role}>
                  <th><span className={'pill ' + x.tone}>{x.label}</span></th>
                  <td><b><H h={x.hanh} /></b><div className="small muted">{x.group}</div></td>
                  <td className="small">{x.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card">
        <h2>10 năm tới theo hỷ – kỵ</h2>
        <p className="small muted">Vai trò của can năm (hành nổi trên bề mặt) đối với lá số của bạn.</p>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              {r.years.map((y) => (
                <tr key={y.year}>
                  <th>{y.year}</th>
                  <td>{y.name}</td>
                  <td><span className={'pill ' + y.tone}>{y.label}</span></td>
                  <td className="small muted">{y.stemGod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function VuongSuy({ r }: { r: D<'vuong-suy-ngu-hanh'> }) {
  return (
    <>
      <StrengthCard s={r.strength} detailed />
      <ElementCard el={r.elements} />
      <section className="card reading">
        <h2>Nhật chủ qua 12 cung trường sinh</h2>
        <p className="small muted">Trạng thái của nhật chủ {r.dmName} khi đứng trên từng địa chi trong tứ trụ.</p>
        <table className="kv">
          <tbody>
            {r.truongSinh.map((p) => (
              <tr key={p.key}>
                <th>{p.label}</th>
                <td><b>{p.truongSinh}</b> — <span className="small">{p.info}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <GodsCard gods={r.gods} title="Hướng cân bằng" />
    </>
  );
}

function BanMenh({ r }: { r: D<'ngu-hanh-ban-menh'> }) {
  const h = r.menh.hanh;
  const a = r.apply;
  return (
    <>
      <section className="card reading">
        <h2>Mệnh <H h={h}>{r.menh.name}</H></h2>
        <p className="small muted" style={{ marginTop: -4 }}>{r.yearLabel} · hành <H h={h} /></p>
        <p>{r.info}</p>
        <p>Tính chất chung của hành {h}: {r.nature}.</p>
        {r.baziYear && (
          <p className="small bz-note">
            Bạn sinh trước Lập Xuân nên trong bát tự trụ năm là {r.baziYear.canName} {r.baziYear.chiName} ({r.baziYear.napAm}). Bản mệnh dân gian vẫn tính theo năm âm lịch (từ Tết).
          </p>
        )}
        <h3>Tương sinh – tương khắc</h3>
        <ul className="small">
          <li><H h={r.sinhRa} /> sinh <H h={h} /> — hành nâng đỡ bạn.</li>
          <li><H h={h} /> sinh <H h={r.sinhCho} /> — hành bạn nuôi dưỡng, cho đi.</li>
          <li><H h={h} /> khắc <H h={r.khac} /> — hành bạn kiểm soát được.</li>
          <li><H h={r.khacMinh} /> khắc <H h={h} /> — hành dễ gây áp lực.</li>
        </ul>
      </section>
      <section className="card">
        <h2>Ứng dụng theo bản mệnh</h2>
        <table className="kv">
          <tbody>
            <tr><th>Màu hợp</th><td><H h={h}>{a.colors}</H> (bản mệnh); <H h={r.sinhRa}>{a.colorsSinh}</H> (tương sinh)</td></tr>
            <tr><th>Màu nên hạn chế</th><td><H h={r.khacMinh}>{a.colorsAvoid}</H></td></tr>
            <tr><th>Hướng</th><td>{a.direction}; phụ trợ {a.directionSinh}</td></tr>
            <tr><th>Con số</th><td>{a.numbers}</td></tr>
            <tr><th>Nghề hợp</th><td>{a.careers}</td></tr>
            <tr><th>Nghề cần cân nhắc</th><td>{a.careersAvoid} — không phải cấm kỵ, chỉ là môi trường dễ tạo áp lực nếu thiếu đam mê.</td></tr>
          </tbody>
        </table>
      </section>
      <section className="card reading">
        <h2>Đối chiếu với bát tự</h2>
        <p className="small">
          Bản mệnh nạp âm là "nhãn" chung theo năm sinh, còn dụng thần lấy từ cả bốn trụ nên cá nhân hơn. Với lá số của bạn, dụng thần là <b><H h={r.dung} /></b>,
          hỷ thần <b><H h={r.hy} /></b>; hành bản mệnh <H h={h} /> đóng vai trò <span className={'pill ' + r.role.tone}>{r.role.label}</span>.
          {r.conflict
            ? ' Khi hai cách chọn mâu thuẫn, nên ưu tiên dụng thần cho các lựa chọn dài hạn (nghề, nơi ở) và dùng màu bản mệnh ở mức điểm xuyết.'
            : ' Hai cách xem không mâu thuẫn, bạn có thể kết hợp thoải mái.'}
        </p>
        <p className="small muted">Ngũ hành chỉ gợi ý sở thích và môi trường; nghề nghiệp nên chọn theo năng lực và đam mê thực tế.</p>
      </section>
    </>
  );
}

function CanChi({ r }: { r: D<'thien-can-dia-chi'> }) {
  return (
    <>
      <section className="card">
        <h2>Tứ trụ</h2>
        <PillarTable table={r.table} compact />
      </section>
      <section className="card reading">
        <h2>Giải nghĩa từng trụ</h2>
        {r.details.map((p) => (
          <details className="acc" key={p.key} open={p.key === 'day'}>
            <summary>
              <span>
                <span className="t">Trụ {p.label.toLowerCase()}: <span className={'c-' + p.canHanh}>{p.canName}</span> <span className={'c-' + p.chiHanh}>{p.chiName}</span></span>{' '}
                <span className="s">{p.napAm.name}</span>
              </span>
            </summary>
            <div className="body small">
              <p>
                <b>Thiên can {p.canName}</b> ({p.canYinYang} {p.canHanh}, hình ảnh {p.canImage})
                {p.canTenGod ? <> — là <b>{p.canTenGod}</b> của nhật chủ: {p.tenGodInfo}</> : <> — chính là <b>nhật chủ</b>, đại diện cho bản thân bạn. {p.canText}</>}
              </p>
              <p><b>Địa chi {p.chiName}</b>: {p.chiInfo}</p>
              <p>
                Tàng can: {p.hidden.map((hs, i) => <span key={hs.can}>{i ? ', ' : ''}<span className={'c-' + hs.hanh}>{hs.name}</span> (khí {hs.role}, {hs.tenGod})</span>)}.
              </p>
              <p className="muted">{p.meaning}</p>
            </div>
          </details>
        ))}
        {!r.table.hasHour && <p className="small muted">Không rõ giờ sinh nên chưa có trụ giờ.</p>}
      </section>
      <RelationsCard rel={r.relations} />
      <section className="card small">
        <h2>Bảng tra nhanh</h2>
        <p className="muted">Lục hợp: Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi. Lục xung: Tý–Ngọ, Sửu–Mùi, Dần–Thân, Mão–Dậu, Thìn–Tuất, Tỵ–Hợi.</p>
        <p className="muted">Tam hợp: Thân–Tý–Thìn (Thủy), Hợi–Mão–Mùi (Mộc), Dần–Ngọ–Tuất (Hỏa), Tỵ–Dậu–Sửu (Kim). Tương hại: Tý–Mùi, Sửu–Ngọ, Dần–Tỵ, Mão–Thìn, Thân–Hợi, Dậu–Tuất.</p>
        <p className="muted">Tương hình: Dần–Tỵ–Thân, Sửu–Tuất–Mùi, Tý–Mão; tự hình Thìn, Ngọ, Dậu, Hợi. Can hợp: Giáp–Kỷ, Ất–Canh, Bính–Tân, Đinh–Nhâm, Mậu–Quý. Can xung: Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý.</p>
      </section>
    </>
  );
}

/** Khung chung: ghi chú lá số + nội dung chủ đề + lời nhắc. */
function Wrap({ r, children }: { r: { notes: string[]; disclaimer: string }; children: ReactNode }) {
  return (
    <>
      <Notes notes={r.notes} />
      {children}
      <Footer text={r.disclaimer} />
    </>
  );
}

function Shell<K extends BaziTopicId>({ topic, render }: { topic: K; render: (r: D<K>) => ReactNode }) {
  return (
    <ToolShell<D<K>>
      toolId={topic}
      options={{ hour: topic === 'ngu-hanh-ban-menh' ? 'none' : 'optional' }}
      intro={<p className="small muted" style={{ margin: 0 }}>{INTRO[topic]}</p>}
    >
      {(data) => render(data)}
    </ToolShell>
  );
}

export default function BaziTopic({ topic }: { topic: BaziTopicId }) {
  switch (topic) {
    case 'dung-than': return <Shell topic={topic} render={(r) => <Wrap r={r}><DungThan r={r} /></Wrap>} />;
    case 'hy-ky-than': return <Shell topic={topic} render={(r) => <Wrap r={r}><HyKyThan r={r} /></Wrap>} />;
    case 'vuong-suy-ngu-hanh': return <Shell topic={topic} render={(r) => <Wrap r={r}><VuongSuy r={r} /></Wrap>} />;
    case 'ngu-hanh-ban-menh': return <Shell topic={topic} render={(r) => <Wrap r={r}><BanMenh r={r} /></Wrap>} />;
    case 'thien-can-dia-chi': return <Shell topic={topic} render={(r) => <Wrap r={r}><CanChi r={r} /></Wrap>} />;
  }
}
