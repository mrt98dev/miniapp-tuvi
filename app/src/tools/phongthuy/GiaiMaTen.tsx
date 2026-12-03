import { useEffect, useRef, useState } from 'react';
import AiReading from '../../components/AiReading';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { getActiveProfile } from '../../lib/profiles';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/phongthuy/api';
import { HanhTag, ScoreBadge, ToolIntro, YearField } from './common';
import './phongthuy.css';

type Data = ToolData<typeof handlers, 'giai-ma-ten'>;

export default function GiaiMaTen() {
  const q = useHashQuery();
  const ten = q.get('ten') ?? '';
  const nam = Number(q.get('nam')) || undefined;
  const res = useTool<Data>('giai-ma-ten', q);
  const [name, setName] = useState(ten || getActiveProfile()?.name || '');
  const [year, setYear] = useState<number | undefined>(ten ? nam : undefined);
  const [error, setError] = useState('');

  // Chưa nhập tên: lấy năm sinh âm lịch của hồ sơ đang dùng (backend tính) làm mặc định, một lần.
  const yearTouched = useRef(!!ten);
  const profileYear = res.data?.profileYear;
  useEffect(() => {
    if (!yearTouched.current && profileYear) {
      yearTouched.current = true;
      setYear(profileYear);
    }
  }, [profileYear]);

  const r = res.data?.report;

  return (
    <div className="page">
      <ToolIntro id="giai-ma-ten" />
      <form
        className="card form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!/\p{L}/u.test(name)) return setError('Vui lòng nhập họ tên.');
          setError('');
          setHashQuery(year ? { ten: name.trim(), nam: String(year) } : { ten: name.trim() });
        }}
      >
        <div className="field">
          <label htmlFor="pt-name">Họ và tên</label>
          <input id="pt-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Minh Anh" autoComplete="name" />
          <span className="hint">Gõ có dấu để tra đúng nghĩa Hán-Việt.</span>
        </div>
        <YearField
          value={year}
          onChange={(y) => {
            yearTouched.current = true;
            setYear(y);
          }}
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" type="submit">Giải mã tên</button>
      </form>

      {ten && !r && <ToolStatus loading={res.loading} error={res.error} />}

      {r && (
        <>
          <section className="card">
            <div className="pt-head">
              <ScoreBadge score={r.score} verdict={r.verdict} tone={r.tone} />
              <div className="pt-head-body">
                <div className="pt-bignum" style={{ letterSpacing: 0 }}>{r.name}</div>
                <div className="small muted">
                  Tên chính <strong>{r.main.word}</strong> hành <HanhTag h={r.main.hanh} />
                  {r.menh && <> · Mệnh {r.menh.name}</>}
                </div>
              </div>
            </div>
            {r.menh && (
              <div className={`pattern ${r.menh.tone}`} style={{ marginTop: 12 }}>
                <strong>Tên và mệnh</strong>
                <span className="small"> Tên chính hành {r.main.hanh} {r.menh.label} {r.menh.hanh} ({r.menh.name}, sinh năm {r.menh.year}).</span>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Ngũ hành từng chữ</h2>
            <div className="pt-words">
              {r.words.map((w, i) => (
                <div key={i} style={{ display: 'contents' }}>
                  {w.link && <span className={`pt-arrow ${w.link.tone}`}>→<br />{w.link.label}</span>}
                  <div className="pt-word">
                    <b>{w.word}</b>
                    <HanhTag h={w.hanh} />
                  </div>
                </div>
              ))}
            </div>
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table className="kv">
                <tbody>
                  {r.words.map((w, i) => (
                    <tr key={i}>
                      <th>{w.word}</th>
                      <td>
                        {w.meaning ?? 'Chưa có trong bảng Hán-Việt — ngũ hành ước theo phụ âm đầu.'}
                        <span className="muted small"> · {w.hanh}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint">Các chữ nối tiếp tương sinh (Họ → Đệm → Tên) được xem là tốt; tương khắc thì kém hài hòa.</p>
          </section>

          <section className="card">
            <h2>Thần số học của tên</h2>
            <div className="grid-2">
              {r.numbers.map((n) => (
                <div className="stat" key={n.label}>
                  <div className="stat-label">{n.label}</div>
                  <div className="stat-value">{n.value}</div>
                  <div className="small muted">{n.title}</div>
                </div>
              ))}
            </div>
            {r.expressionSummary && <p className="reading small" style={{ marginBottom: 0 }}>{r.expressionSummary}</p>}
          </section>

          <AiReading
            key={q.toString()}
            toolName="Giải mã tên"
            toolId="giai-ma-ten"
            suggestions={['Tên này hợp nghề gì?', 'Gợi ý tên đệm hợp hơn', 'Đặt biệt danh nào để bổ trợ?']}
          />
        </>
      )}

      <p className="footer-note">Ngũ hành của chữ có thể khác nhau giữa các nguồn tra cứu; kết quả mang tính tham khảo văn hóa.</p>
    </div>
  );
}
