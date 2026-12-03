import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/vanhan/api';
import ToolShell, { setHashQuery, useHashQuery } from '../../components/ToolShell';
import Score from '../../components/Score';
import './vanhan.css';

export type VanHanMode = 'tong-hop' | 'tam-tai' | 'thai-tue' | 'kim-lau' | 'hoang-oc';

const TOOL_ID: Record<VanHanMode, keyof typeof handlers> = {
  'tong-hop': 'xem-van-han-nam',
  'tam-tai': 'han-tam-tai',
  'thai-tue': 'han-thai-tue',
  'kim-lau': 'han-kim-lau',
  'hoang-oc': 'han-hoang-oc',
};

type Data = ToolData<typeof handlers, 'xem-van-han-nam'>;

export default function VanHan({ mode }: { mode: VanHanMode }) {
  return (
    <ToolShell<Data> toolId={TOOL_ID[mode]} options={{ hour: 'none', viewYear: true, name: false }}>
      {(data) => <Result r={data} mode={mode} />}
    </ToolShell>
  );
}

function Result({ r, mode }: { r: Data; mode: VanHanMode }) {
  const q = useHashQuery();
  const viewYear = r.viewYear;
  const setYear = (y: number) => {
    const p = new URLSearchParams(q);
    p.set('xem', String(y));
    setHashQuery(p);
  };

  return (
    <>
      <div className="card vh-nav">
        <button type="button" className="btn ghost" disabled={r.age <= 1} onClick={() => setYear(viewYear - 1)} aria-label="Năm trước">‹</button>
        <div className="vh-nav-mid">
          <strong>Năm {r.canChi} ({viewYear})</strong>
          <span className="small muted">Tuổi mụ {r.age} · {r.genderLabel} mạng</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => setYear(viewYear + 1)} aria-label="Năm sau">›</button>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Tuổi {r.birthCanChi}</h2>
        <p className="small" style={{ margin: 0 }}>
          Năm sinh âm lịch {r.birthYear} (tuổi {r.conGiap}).
          {r.tetNote && ` ${r.tetNote}`}{' '}
          Tuổi mụ = {viewYear} − {r.birthYear} + 1 = {r.age}.
        </p>
        {mode === 'tong-hop' && (
          <>
            <div style={{ margin: '12px 0 6px' }}><Score value={r.score} label={`${r.score}/100`} /></div>
            <p style={{ margin: 0 }}><strong>{r.verdict}</strong></p>
            <div className="chips">
              {r.pills.map((p) => <span key={p.label} className={`pill ${p.tone}`}>{p.label}</span>)}
            </div>
          </>
        )}
      </section>

      {mode === 'tong-hop' && (
        <>
          <SaoCard r={r} />
          <HanCard r={r} />
          <TamTaiCard r={r} />
          <ThaiTueCard r={r} />
          <KimLauCard r={r} />
          <HoangOcCard r={r} />
          <TenYear r={r} />
        </>
      )}
      {mode === 'tam-tai' && <TamTaiCard r={r} detailed />}
      {mode === 'thai-tue' && <ThaiTueCard r={r} detailed />}
      {mode === 'kim-lau' && <KimLauCard r={r} detailed />}
      {mode === 'hoang-oc' && <HoangOcCard r={r} detailed />}
      {mode !== 'tong-hop' && <YearFlags r={r} />}

      <p className="footer-note">
        Sao hạn, Tam Tai, Thái Tuế, Kim Lâu, Hoang Ốc là quan niệm dân gian, được trình bày để tham khảo văn hóa. Một năm “xấu” không quyết định
        số phận — sức khỏe, cách ứng xử và sự chuẩn bị của mỗi người mới là điều quan trọng. Việc cúng sao, giải hạn là tùy tâm, không bắt buộc.
      </p>
    </>
  );
}

function SaoCard({ r }: { r: Data }) {
  const s = r.sao;
  return (
    <section className="card">
      <h3>Sao chiếu mệnh: {s.name} <span className={`pill ${s.tone}`}>{s.label}</span></h3>
      <p className="small">{s.effect}</p>
      <p className="small"><strong>Lời khuyên:</strong> {s.advice}</p>
      <p className="small"><strong>Thời điểm đáng chú ý:</strong> {s.watchNote} âm lịch.</p>
      <details className="vh-custom">
        <summary className="small">Tục dâng sao (tham khảo)</summary>
        <p className="small muted">
          Theo tục lệ phổ biến, người có sao {s.name} chiếu thường làm lễ vào ngày {s.cung.ngay} âm lịch hằng tháng (nhiều nhà chỉ làm một lần
          vào dịp đầu năm, khoảng mùng 8 đến rằm tháng Giêng), thắp {s.cung.nen} ngọn nến, quay về hướng {s.cung.huong}, vào buổi tối
          (khoảng 19–21 giờ). Chi tiết có thể khác nhau giữa các vùng và các chùa. Đây là nét văn hóa tâm linh, không bắt buộc — sống điều độ,
          làm việc cẩn trọng vẫn là cách “giải hạn” thiết thực nhất.
        </p>
      </details>
    </section>
  );
}

function HanCard({ r }: { r: Data }) {
  return (
    <section className="card">
      {r.han ? (
        <>
          <h3>Hạn: {r.han.name} <span className={`pill ${r.han.tone}`}>{r.han.label}</span></h3>
          <p className="small">{r.han.effect}</p>
          <p className="small" style={{ marginBottom: 0 }}><strong>Lời khuyên:</strong> {r.han.advice}</p>
        </>
      ) : (
        <>
          <h3>Hạn</h3>
          <p className="small" style={{ margin: 0 }}>Bảng bát hạn truyền thống tính từ 11 tuổi mụ, nên năm này chưa xét hạn.</p>
        </>
      )}
    </section>
  );
}

function TamTaiCard({ r, detailed }: { r: Data; detailed?: boolean }) {
  const t = r.tamTai;
  return (
    <section className="card">
      <h3>Tam Tai {t.pham ? <span className="pill bad">{t.posLabel}</span> : <span className="pill good">Không phạm</span>}</h3>
      <p className="small">{t.text}</p>
      {detailed && (
        <>
          <h3>Các đợt Tam Tai sắp tới</h3>
          <ul className="small vh-list">
            {t.periods.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p className="small">
            Dân gian cho rằng năm giữa thường nặng hơn, năm cuối nhẹ dần. Trong ba năm này, người xưa khuyên hạn chế khởi sự lớn
            (cưới hỏi, làm nhà, mở hàng) nếu chưa chuẩn bị kỹ; còn những việc đã lên kế hoạch chu đáo thì vẫn có thể tiến hành.
          </p>
        </>
      )}
      <p className="small" style={{ marginBottom: 0 }}>
        <strong>Gợi ý:</strong> {t.pham ? 'giữ nhịp sống ổn định, mua bảo hiểm, kiểm tra xe cộ và đồ điện, tránh mạo hiểm tài chính.' : 'năm thuận để triển khai việc lớn nếu các yếu tố khác cũng ổn.'}
      </p>
    </section>
  );
}

function ThaiTueCard({ r, detailed }: { r: Data; detailed?: boolean }) {
  const t = r.thaiTue;
  return (
    <section className="card">
      <h3>Thái Tuế {t.kinds.length ? t.kinds.map((k) => <span key={k} className="pill bad" style={{ marginRight: 4 }}>{k}</span>) : <span className="pill good">Không phạm</span>}</h3>
      <p className="small">{t.text}</p>
      {detailed && (
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              <tr><th>Trực</th><td>Năm trùng chi với tuổi (năm tuổi).</td></tr>
              <tr><th>Xung</th><td>Chi năm đối xung với tuổi (cách 6 chi), ví dụ Tý – Ngọ.</td></tr>
              <tr><th>Hình</th><td>Dần – Tỵ – Thân; Sửu – Tuất – Mùi; Tý – Mão; Thìn, Ngọ, Dậu, Hợi tự hình.</td></tr>
              <tr><th>Hại</th><td>Tý – Mùi, Sửu – Ngọ, Dần – Tỵ, Mão – Thìn, Thân – Hợi, Dậu – Tuất.</td></tr>
              <tr><th>Phá</th><td>Tý – Dậu, Ngọ – Mão, Thân – Tỵ, Dần – Hợi, Thìn – Sửu, Tuất – Mùi.</td></tr>
            </tbody>
          </table>
        </div>
      )}
      <p className="small" style={{ marginBottom: 0 }}>
        <strong>Gợi ý:</strong>{' '}
        {t.kinds.length
          ? 'chủ động đón nhận thay đổi thay vì chống lại; giữ hòa khí, cẩn trọng giấy tờ và sức khỏe. Nhiều người có tục cúng Thái Tuế đầu năm — tùy tâm.'
          : 'năm không vướng Thái Tuế, thuận để ổn định và phát triển kế hoạch dài hơi.'}
      </p>
    </section>
  );
}

function KimLauCard({ r, detailed }: { r: Data; detailed?: boolean }) {
  const k = r.kimLau;
  return (
    <section className="card">
      <h3>Kim Lâu {k.pham ? <span className="pill bad">{k.kind}</span> : <span className="pill good">Không phạm</span>}</h3>
      <p className="small">{k.text}</p>
      {detailed && (
        <p className="small">
          Cách tính: lấy tuổi mụ chia 9, dư 1 là Kim Lâu Thân, dư 3 Kim Lâu Thê, dư 6 Kim Lâu Tử, dư 8 Kim Lâu Lục Súc. Khi cưới hỏi, dân gian
          thường xét tuổi người nữ; khi làm nhà, xét tuổi gia chủ. Nếu năm cần làm phạm Kim Lâu, nhiều gia đình chọn cách “mượn tuổi” người
          thân không phạm để đứng ra làm lễ — đây là tục lệ, không bắt buộc.
        </p>
      )}
      <p className="small" style={{ marginBottom: 0 }}>
        <strong>Các năm không phạm Kim Lâu:</strong> {k.free}.
      </p>
    </section>
  );
}

function HoangOcCard({ r, detailed }: { r: Data; detailed?: boolean }) {
  const ho = r.hoangOc;
  return (
    <section className="card">
      <h3>Hoang Ốc {ho.name ? <span className={`pill ${ho.good ? 'good' : 'bad'}`}>{ho.name}</span> : <span className="pill mid">Chưa xét</span>}</h3>
      <p className="small">{ho.text}</p>
      {detailed && (
        <>
          <div className="vh-ho">
            {ho.cells.map((c, i) => (
              <div key={c.name} className={`vh-ho-cell ${c.good ? 'good' : 'bad'} ${ho.index === i ? 'on' : ''}`}>
                <span className="small">{i + 1}</span>
                <strong>{c.name}</strong>
              </div>
            ))}
          </div>
          <p className="small">
            Cách đếm: 10 tuổi khởi ở Nhất Cát, 20 tuổi ở Nhì Nghi, 30 ở Tam Địa Sát… (mỗi chục sang một cung), rồi mỗi năm lẻ đi tiếp một cung.
            Cũng có thể cộng chữ số hàng chục với hàng đơn vị rồi chia 6 lấy số dư (dư 0 là cung 6). Cung 1, 2, 4 được xem là tốt để làm nhà;
            cung 3, 5, 6 dân gian kiêng.
          </p>
        </>
      )}
      <p className="small" style={{ marginBottom: 0 }}>
        <strong>Năm tốt để làm nhà sắp tới</strong> (Hoang Ốc tốt, không Kim Lâu, không Tam Tai): {ho.goodYears}.
      </p>
    </section>
  );
}

function TenYear({ r }: { r: Data }) {
  if (!r.tenYear) return null;
  return (
    <section className="card">
      <h3>Vận hạn 10 năm</h3>
      <div className="table-wrap">
        <table className="kv vh-table">
          <thead>
            <tr><th>Năm</th><th>Tuổi</th><th>Sao</th><th>Hạn</th><th>Tam Tai</th><th>Thái Tuế</th><th>Kim Lâu</th><th>Hoang Ốc</th></tr>
          </thead>
          <tbody>
            {r.tenYear.map((x) => (
              <tr key={x.year} className={x.cur ? 'vh-cur' : ''}>
                <td>{x.year}<div className="small muted">{x.canChi}</div></td>
                <td>{x.age}</td>
                {x.cells.map((c, i) => <td key={i} className={c.cls}>{c.text}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function YearFlags({ r }: { r: Data }) {
  if (!r.flags) return null;
  return (
    <section className="card">
      <h3>Các năm tới</h3>
      <div className="table-wrap">
        <table className="kv">
          <thead><tr><th>Năm</th><th>Tuổi mụ</th><th>Kết quả</th></tr></thead>
          <tbody>
            {r.flags.map((x) => (
              <tr key={x.year} className={x.cur ? 'vh-cur' : ''}>
                <td>{x.year} <span className="small muted">{x.canChi}</span></td>
                <td>{x.age}</td>
                <td><span className={`pill ${x.bad ? 'bad' : 'good'}`}>{x.text}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
