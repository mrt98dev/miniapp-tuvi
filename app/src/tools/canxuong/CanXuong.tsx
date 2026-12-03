import ToolShell from '../../components/ToolShell';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/canxuong/api';
import './canxuong.css';

type Data = ToolData<typeof handlers, 'can-xuong'>;

function Result({ r }: { r: Data }) {
  const t = r.reading;
  const tier = r.tier;
  const pct = r.pct;

  return (
    <>
      <section className="card">
        <h2>Kết quả cân xương</h2>
        <div className="cx-total">
          <div className="stat-value">{r.totalText}</div>
          <span className={`pill ${tier.cls}`}>{tier.label}</span>
        </div>
        <div className="cx-scale" role="img" aria-label={`Vị trí ${r.totalText} trên thang từ 2 lượng 1 chỉ đến 7 lượng 2 chỉ`}>
          <div className="cx-track">
            <i className="cx-marker" style={{ left: `${pct}%` }} />
          </div>
          <div className="cx-scale-labels small muted">
            <span>{r.scaleMin}</span>
            <span>{r.scaleMax}</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="kv">
            <tbody>
              {r.parts.map((p) => (
                <tr key={p.label}>
                  <th>{p.label}</th>
                  <td>{p.detail}</td>
                  <td className="cx-w">{p.weight}</td>
                </tr>
              ))}
              <tr>
                <th>Tổng</th>
                <td />
                <td className="cx-w"><strong>{r.totalText}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        {r.notes.map((n) => (
          <p key={n} className="small muted">{n}</p>
        ))}
      </section>

      {t && (
        <section className="card reading">
          <h2>{t.title}</h2>
          <p>{t.text}</p>
        </section>
      )}

      <section className="card small">
        <h3 style={{ marginTop: 0 }}>Về phép cân xương</h3>
        <p className="muted">
          Đây là phép tính dân gian tương truyền của Viên Thiên Cương (đời Đường): mỗi năm, tháng, ngày (âm lịch) và giờ
          sinh được gán một “trọng lượng”, cộng lại thành số lượng — chỉ. Kết quả chỉ mô tả khuynh hướng chung theo quan
          niệm xưa, không phản ánh giá trị hay tương lai cố định của một người.
        </p>
      </section>

      <p className="footer-note">
        Nội dung mang tính tham khảo, giải trí theo văn hóa dân gian. Hãy để nỗ lực và lựa chọn của chính bạn quyết định.
      </p>
    </>
  );
}

export default function CanXuong() {
  return (
    <ToolShell<Data> toolId="can-xuong" options={{ hour: 'required' }}>
      {(data) => <Result r={data} />}
    </ToolShell>
  );
}
