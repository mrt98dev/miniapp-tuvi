import ToolShell from '../../components/ToolShell';
import type { Hanh } from '../../lib/labels';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/vanmenh/api';
import './vanmenh.css';

type Data = ToolData<typeof handlers, 'luan-van-menh'>;

const H = ({ h }: { h: Hanh }) => <strong className={`c-${h}`}>{h}</strong>;

function Result({ r }: { r: Data }) {
  const lp = r.lifePath;
  const bd = r.birthday;

  return (
    <>
      {/* 1. Nạp âm */}
      <section className="card">
        <h2>Mệnh nạp âm</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">{r.yearLabel}</div>
            <div className="stat-value">{r.napAm.name}</div>
            <div className="small muted">{r.napAm.image} · hành <H h={r.napAm.hanh} /></div>
          </div>
        </div>
        <div className="reading">
          <p style={{ marginTop: 10 }}>{r.napAm.meaning}</p>
          <h3>Đặc tính hành {r.napAm.hanh}</h3>
          <p>{r.hanh.traits}</p>
        </div>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Được sinh bởi</th><td><H h={r.hanhSinh.duocSinh} /> — nguồn hỗ trợ, nuôi dưỡng</td></tr>
              <tr><th>Sinh ra</th><td><H h={r.hanhSinh.sinhCho} /> — nơi bạn cho đi, bồi đắp</td></tr>
              <tr><th>Bị khắc bởi</th><td><H h={r.hanhSinh.biKhac} /> — yếu tố cần dè chừng</td></tr>
              <tr><th>Khắc chế</th><td><H h={r.hanhSinh.khacLai} /> — bạn chi phối được, nhưng tốn sức</td></tr>
              <tr><th>Màu hợp</th><td>{r.hanh.colors}</td></tr>
              <tr><th>Số hợp</th><td>{r.hanh.numbers}</td></tr>
              <tr><th>Hướng hợp</th><td>{r.hanh.directions}</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Nghề nghiệp phù hợp</h3>
        <div className="chips">
          {r.hanh.careers.map((c) => <span key={c} className="chip">{c}</span>)}
        </div>
      </section>

      {/* 2. Con giáp */}
      <section className="card">
        <h2>Tuổi {r.conGiap.chiName} — con {r.conGiap.animal}</h2>
        <p className="reading">{r.conGiap.personality}</p>
        <div className="grid-2">
          <div>
            <h3>Điểm mạnh</h3>
            <div className="chips">{r.conGiap.strengths.map((s) => <span key={s} className="chip cat">{s}</span>)}</div>
          </div>
          <div>
            <h3>Điểm cần lưu ý</h3>
            <div className="chips">{r.conGiap.weaknesses.map((s) => <span key={s} className="chip hung">{s}</span>)}</div>
          </div>
        </div>
        <h3>Hợp tác, kết giao</h3>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Tam hợp</th><td><span className="pill good">{r.relations.tamHop}</span> <span className="small muted">dễ đồng lòng, cùng mục tiêu</span></td></tr>
              <tr><th>Lục hợp</th><td><span className="pill good">{r.relations.lucHop}</span> <span className="small muted">bổ trợ, gắn bó</span></td></tr>
              <tr><th>Xung</th><td><span className="pill bad">{r.relations.xung}</span> <span className="small muted">khác biệt lớn, cần nhường nhịn</span></td></tr>
              <tr><th>Tứ hành xung</th><td><span className="pill mid">{r.relations.tuHanhXung}</span></td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Ba trụ */}
      <section className="card">
        <h2>Ba trụ năm – tháng – ngày</h2>
        <p className="small muted">Can chi tính theo âm lịch (tháng theo tháng âm, không dùng tiết khí); không xét trụ giờ.</p>
        <div className="vm-pillars">
          {r.pillars.map((p) => (
            <div key={p.label} className="stat vm-pillar">
              <div className="stat-label">{p.label}</div>
              <div className="vm-cc">
                <span className={`c-${p.canHanh}`}>{p.canName}</span>
                <span className={`c-${p.chiHanh}`}>{p.chiName}</span>
              </div>
              <div className="small muted">{p.canHanh} · {p.chiHanh}</div>
            </div>
          ))}
        </div>
        <h3>Ngũ hành (3 can + 3 chi)</h3>
        <div className="bars">
          {r.bars.map((b) => (
            <div key={b.h} className="bar-row">
              <span className={`c-${b.h}`}>{b.h}</span>
              <span className="bar-track"><i className={`bg-${b.h}`} style={{ width: `${b.width}%` }} /></span>
              <span className="small">{b.count}/6</span>
            </div>
          ))}
        </div>
        <p className="small" style={{ marginTop: 10 }}>
          {r.strong.length > 0 ? <>Nổi trội: {r.strong.map((h) => <span key={h} className={`pill vm-pill c-${h}`}>{h}</span>)} </> : 'Không có hành nào áp đảo. '}
          {r.missing.length > 0 ? <>Thiếu: {r.missing.map((h) => <span key={h} className="pill bad vm-pill">{h}</span>)}</> : 'Đủ cả năm hành.'}
        </p>
        <h3>Bản thân — can ngày {r.dayCan.name}</h3>
        <p className="reading">{r.dayCan.info}</p>
      </section>

      {/* 4. Thần số học */}
      <section className="card">
        <h2>Thần số học</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">Số chủ đạo (đường đời)</div>
            <div className="stat-value">{lp.value}</div>
            <div className="small muted">{lp.title}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Số ngày sinh ({r.solar.day})</div>
            <div className="stat-value">{bd.value}</div>
            <div className="small muted">{bd.title}</div>
          </div>
        </div>
        <div className="reading">
          <p style={{ marginTop: 10 }}>{lp.summary}</p>
        </div>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Sự nghiệp</th><td>{lp.career}</td></tr>
              <tr><th>Tình cảm</th><td>{lp.love}</td></tr>
              <tr><th>Thử thách</th><td>{lp.challenge}</td></tr>
              <tr><th>Số ngày sinh</th><td>{bd.summary}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>
          Tính theo ngày dương lịch {r.solar.day}/{r.solar.month}/{r.solar.year}: cộng mọi chữ số rồi rút gọn, giữ nguyên số chủ đạo 11, 22, 33.
        </p>
      </section>

      {/* 5. Tổng hợp */}
      <section className="card reading">
        <h2>Tổng hợp</h2>
        <ul className="vm-list">
          {r.synthesis.map((s) => <li key={s}>{s}</li>)}
        </ul>
        {r.notes.map((n) => <p key={n} className="small muted">{n}</p>)}
      </section>

      <p className="footer-note">
        Nội dung tổng hợp từ quan niệm dân gian và thần số học, mang tính tham khảo, chiêm nghiệm. Tính cách và tương lai
        do chính bạn vun đắp qua lựa chọn mỗi ngày.
      </p>
    </>
  );
}

export default function LuanVanMenh() {
  return (
    <ToolShell<Data> toolId="luan-van-menh" options={{ hour: 'none' }}>
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
