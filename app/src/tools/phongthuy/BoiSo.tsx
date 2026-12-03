import { useEffect, useRef, useState } from 'react';
import AiReading from '../../components/AiReading';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/phongthuy/api';
import { HanhTag, ScoreBadge, ToolIntro, YearField } from './common';
import './phongthuy.css';

export type BoiSoMode = 'phone' | 'plate';

type Data = ToolData<typeof handlers, 'boi-so-dien-thoai'>;

const CFG = {
  phone: {
    id: 'boi-so-dien-thoai', key: 'so', label: 'Số điện thoại', placeholder: '0912 345 678', inputMode: 'tel' as const,
    cta: 'Xem số', name: 'Bói số điện thoại',
    suggest: ['Số này hợp làm kinh doanh không?', 'Có nên đổi sang số khác?', 'Số này hợp tuổi nào?'],
  },
  plate: {
    id: 'boi-bien-so-xe', key: 'bien', label: 'Biển số xe', placeholder: '30A-123.45', inputMode: 'text' as const,
    cta: 'Xem biển số', name: 'Bói biển số xe',
    suggest: ['Biển này đi đường có thuận không?', 'Có nên đổi biển khác?', 'Biển này hợp tuổi nào?'],
  },
};

export default function BoiSo({ mode }: { mode: BoiSoMode }) {
  const cfg = CFG[mode];
  const q = useHashQuery();
  const value = q.get(cfg.key) ?? '';
  const nam = Number(q.get('nam')) || undefined;
  const res = useTool<Data>(cfg.id, q);
  const [text, setText] = useState(value);
  const [year, setYear] = useState<number | undefined>(value ? nam : undefined);
  const [error, setError] = useState('');

  // Chưa nhập số: lấy năm sinh âm lịch của hồ sơ đang dùng (backend tính) làm mặc định, một lần.
  const yearTouched = useRef(!!value);
  const profileYear = res.data?.profileYear;
  useEffect(() => {
    if (!yearTouched.current && profileYear) {
      yearTouched.current = true;
      setYear(profileYear);
    }
  }, [profileYear]);

  const r = res.data?.report;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Kiểm tra sơ bộ; backend kiểm tra kỹ và báo lỗi nếu số không hợp lệ.
    const n = text.match(/\d/g)?.length ?? 0;
    if (mode === 'phone' ? n < 9 || n > 11 : n < 4) {
      return setError(mode === 'phone' ? 'Số điện thoại cần 9–11 chữ số.' : 'Biển số chưa đúng, ví dụ 30A-123.45 hoặc 29B1-234.56.');
    }
    setError('');
    setHashQuery(year ? { [cfg.key]: text.trim(), nam: String(year) } : { [cfg.key]: text.trim() });
  };

  return (
    <div className="page">
      <ToolIntro id={cfg.id} />
      <form className="card form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="pt-num">{cfg.label}</label>
          <input
            id="pt-num"
            className="input"
            style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.04em' }}
            inputMode={cfg.inputMode}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={cfg.placeholder}
            autoComplete="off"
          />
        </div>
        <YearField
          value={year}
          onChange={(y) => {
            yearTouched.current = true;
            setYear(y);
          }}
          label="Năm sinh âm lịch của chủ sở hữu"
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" type="submit">{cfg.cta}</button>
      </form>

      {value && !r && <ToolStatus loading={res.loading} error={res.error} />}

      {r && (
        <>
          <section className="card">
            <div className="pt-head">
              <ScoreBadge score={r.score} verdict={r.verdict} tone={r.tone} />
              <div className="pt-head-body">
                <div className="pt-bignum">{r.display}</div>
                {r.plate && <div className="small muted">{r.plate.province} · mã {r.plate.code} · sê-ri {r.plate.series}</div>}
                {r.menh && <div className="small muted">Chủ sở hữu mệnh {r.menh.name}</div>}
              </div>
            </div>
            <div className="pt-parts">
              {r.parts.map((p) => (
                <div className="pt-part" key={p.label}>
                  <strong>{p.label}</strong>
                  <span className="bar"><i style={{ width: `${p.pct}%` }} /></span>
                  <span className="small">{p.value}/{p.max}</span>
                  <span className="note">{p.note}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Quẻ 80 số: số {r.que}</h2>
            <span className={`pill ${r.queTone}`}>{r.queLevel}</span>
            <p className="reading" style={{ margin: '8px 0 0' }}>{r.queMeaning}</p>
            <p className="hint">Lấy 4 số cuối ({r.tail4}) chia cho 80, phần dư {r.que} tra trong bảng 80 số cát hung.</p>
          </section>

          <section className="card">
            <h2>Ngũ hành & âm dương</h2>
            <div className="pt-digits">
              {r.digitList.map((x, i) => (
                <div key={i} className={`pt-digit h-${x.hanh}`}>
                  <b>{x.d}</b>
                  <span>{x.hanh}</span>
                </div>
              ))}
            </div>
            <div className="pt-hanh-bars">
              {r.hanhBars.map((h) => (
                <div key={h.hanh} className={`col h-${h.hanh}`}>
                  <span className="v"><i style={{ height: `${h.pct}%` }} /></span>
                  <span>{h.hanh} {h.count}</span>
                </div>
              ))}
            </div>
            <p className="small" style={{ marginBottom: 0 }}>
              {r.duong} số dương (lẻ), {r.am} số âm (chẵn).{' '}
              {r.amDuongNote}
              {r.menh && <> Mệnh {r.menh.hanh} hợp các số hành <HanhTag h={r.menh.hanh} />.</>}
            </p>
          </section>

          <section className="card">
            <h2>Nút & cặp số</h2>
            <p style={{ marginTop: 0 }}>
              Tổng các số có đuôi <strong>{r.nut} nút</strong>
              {r.nutNote}
            </p>
            {r.patterns.length > 0 && <div className="chips">{r.patterns.map((p) => <span key={p} className="pill good">{p}</span>)}</div>}
            {r.pairs.length > 0 ? (
              <div className="table-wrap">
                <table className="kv">
                  <tbody>
                    {r.pairs.map((p) => (
                      <tr key={p.text}><th>{p.text}</th><td className={p.good ? '' : 'error'}>{p.meaning}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="small muted" style={{ marginBottom: 0 }}>Không có cặp số đặc biệt theo quan niệm dân gian.</p>
            )}
          </section>

          <AiReading key={q.toString()} toolName={cfg.name} toolId={cfg.id} suggestions={cfg.suggest} />
        </>
      )}

      <p className="footer-note">Ý nghĩa con số là quan niệm dân gian để tham khảo, không quyết định vận may của bạn.</p>
    </div>
  );
}
