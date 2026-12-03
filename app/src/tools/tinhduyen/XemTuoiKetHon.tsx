import AiReading from '../../components/AiReading';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tinhduyen/api';
import { PairShell } from './shared';

type Data = ToolData<typeof handlers, 'xem-tuoi-ket-hon'>;

function YearRow({ y, hasPartner }: { y: Data['years'][number]; hasPartner: boolean }) {
  return (
    <div className={`td-year ${y.level}`}>
      <div className="td-year-head">
        <strong>{y.year} · {y.canChi}</strong>
        <span className={`pill ${y.level}`}>{y.levelLabel}</span>
      </div>
      <div className="small">
        <span className="muted">Tuổi mụ {y.age}:</span> {y.issues.length ? y.issues.join(' · ') : 'không phạm hạn lớn'}
      </div>
      {hasPartner && y.partner && (
        <div className="small">
          <span className="muted">Người ấy ({y.partner.age} tuổi):</span> {y.partner.issues.length ? y.partner.issues.join(' · ') : 'không phạm hạn lớn'}
        </div>
      )}
    </div>
  );
}

function Result({ r }: { r: Data }) {
  return (
    <>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Năm đẹp để cưới</h2>
        {r.good.length ? (
          <div className="chips">
            {r.good.map((y) => <span key={y.year} className="pill good">{y.year} ({y.canChi})</span>)}
          </div>
        ) : (
          <p className="muted">Trong 10 năm tới không có năm tránh được hết các hạn — dân gian thường chọn năm “cân nhắc” rồi xem ngày, tháng đẹp để bù lại.</p>
        )}
        <p className="small muted" style={{ marginBottom: 0 }}>
          Xét Kim Lâu theo tuổi mụ {r.kimLauOf}, Tam Tai, Thái Tuế của {r.scope}.
          {r.pairScore !== null && <> Hai người hợp tuổi <strong>{r.pairScore}/100</strong>.</>}
        </p>
      </section>

      <section className="card">
        <h2>Bảng 10 năm tới</h2>
        <div className="td-years">
          {r.years.map((y) => <YearRow key={y.year} y={y} hasPartner={r.hasPartner} />)}
        </div>
      </section>

      <section className="card reading">
        <h2>Cách tính</h2>
        <p><strong>Kim Lâu:</strong> lấy tuổi mụ chia 9, dư 1, 3, 6, 8 là phạm (Kim Lâu Thân, Thê, Tử, Lục Súc). Dân gian xét theo tuổi cô dâu.</p>
        <p><strong>Tam Tai:</strong> ba năm liên tiếp theo nhóm tam hợp của tuổi; nhiều gia đình kiêng cưới năm Tam Tai.</p>
        <p><strong>Thái Tuế:</strong> năm xung với tuổi (xung Thái Tuế) nên tránh; năm tuổi (trực Thái Tuế) nên cân nhắc.</p>
        <p>Nếu buộc phải cưới vào năm phạm Kim Lâu, dân gian có cách “xin dâu” (đón dâu hai lần) hoặc cưới sau ngày Đông chí để hóa giải.</p>
      </section>

      <AiReading
        toolName="Xem tuổi kết hôn"
        toolId="xem-tuoi-ket-hon"
        suggestions={['Năm nào đẹp nhất để cưới?', 'Nếu cưới năm phạm hạn thì hóa giải thế nào?', 'Tháng nào trong năm nên tổ chức?']}
      />
      <p className="footer-note">Kim Lâu, Tam Tai, Thái Tuế là quan niệm dân gian để tham khảo. Sự sẵn sàng của hai người quan trọng hơn năm cưới.</p>
    </>
  );
}

export default function XemTuoiKetHon() {
  return (
    <PairShell<Data> toolId="xem-tuoi-ket-hon" optionalB labels={['Bạn', 'Người ấy']} submitLabel="Xem năm cưới">
      {(data) => <Result r={data} />}
    </PairShell>
  );
}
