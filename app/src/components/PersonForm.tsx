import { useState, type ReactNode } from 'react';
import type { BirthInput, Gender } from '@be/engine/chart';
import { GIO_LABELS } from '../lib/labels';
import { api } from '../lib/api';
import { useToday } from '../lib/today';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export interface PersonFormOptions {
  /**
   * Cách hỏi giờ sinh (chỉ 12 canh giờ, như trang gốc):
   * - 'required': bắt buộc chọn, có dòng "Chọn giờ sinh" (vd. Cân xương);
   * - 'chart': cuối danh sách có "Không rõ giờ sinh", nhưng chọn nó thì báo chưa lập được và gợi ý Đoán giờ sinh (lá số tử vi);
   * - 'optional': "Không rõ giờ sinh" là một lựa chọn hợp lệ;
   * - 'none': không hỏi giờ.
   */
  hour?: 'required' | 'chart' | 'optional' | 'none';
  gender?: boolean;
  name?: boolean;
  viewYear?: boolean;
  /** Hiện tùy chọn nâng cao (giờ Tý muộn, tháng nhuận). */
  advanced?: boolean;
}

export default function PersonForm({
  initial,
  options = {},
  submitLabel = 'Xem kết quả',
  onSubmit,
  children,
}: {
  initial: BirthInput | null;
  options?: PersonFormOptions;
  submitLabel?: string;
  onSubmit: (input: BirthInput) => void;
  children?: ReactNode;
}) {
  const { hour: hourMode = 'required', gender: askGender = true, name: askName = true, viewYear: askView = false, advanced = false } = options;
  const [name, setName] = useState(initial?.name ?? '');
  const [gender, setGender] = useState<Gender>(initial?.gender ?? 'nam');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>(initial?.calendar ?? 'solar');
  const [day, setDay] = useState(initial?.day ?? 1);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [year, setYear] = useState(initial?.year ?? 1995);
  const [leap, setLeap] = useState(initial?.leapMonth ?? false);
  // Chỉ chọn theo 12 canh giờ (như trang gốc). Dữ liệu cũ có giờ đồng hồ được đổi sang canh giờ tương ứng.
  const [hourChi, setHourChi] = useState(
    initial?.hourChi ?? (initial?.hour !== undefined ? Math.floor((initial.hour + 1) / 2) % 12 : hourMode === 'chart' ? 0 : -1),
  );
  const today = useToday();
  const [viewYear, setViewYear] = useState(initial?.viewYear ?? today.lunarYear);
  const [leapRule, setLeapRule] = useState(initial?.leapMonthRule ?? 'split_15');
  const [error, setError] = useState('');
  const [needGuess, setNeedGuess] = useState(false);
  const [checking, setChecking] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNeedGuess(false);
    const input: BirthInput = { calendar, year, month, day, gender };
    if (askName && name.trim()) input.name = name.trim();
    if (askView) input.viewYear = viewYear;
    if (advanced) input.leapMonthRule = leapRule;
    if (calendar === 'lunar' && leap) input.leapMonth = true;
    if (hourMode !== 'none') {
      if (hourChi >= 0) input.hourChi = hourChi;
      else if (hourMode === 'required') return setError('Vui lòng chọn giờ sinh.');
      else if (hourMode === 'chart') {
        setNeedGuess(true);
        return setError('Chưa lập được lá số khi không rõ giờ sinh, vì cung Mệnh và phần lớn các sao tính từ giờ sinh. Bạn có thể hỏi người thân, xem lại giấy tờ khi sinh, hoặc dùng công cụ Đoán giờ sinh để ước lượng canh giờ.');
      }
    }
    // Backend kiểm tra ngày có tồn tại (vd. ngày 30 của tháng âm thiếu).
    setChecking(true);
    try {
      const r = await api<{ ok: boolean; error?: string }>('/api/birth/check', { body: { input } });
      if (!r.ok) return setError(r.error ?? 'Ngày sinh không hợp lệ.');
    } catch (err) {
      return setError((err as Error).message);
    } finally {
      setChecking(false);
    }
    onSubmit(input);
  };


  const seg = <T extends string>(value: T, set: (v: T) => void, opts: [T, string][]) => (
    <div className="seg" role="radiogroup">
      {opts.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => set(v)}>
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <form className="card form" onSubmit={submit}>
      {askName && (
        <div className="field">
          <label htmlFor="pf-name">Họ và tên</label>
          <input id="pf-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Không bắt buộc" autoComplete="name" />
        </div>
      )}

      {askGender && (
        <div className="field">
          <span className="label">Giới tính</span>
          {seg(gender, setGender, [['nam', 'Nam'], ['nu', 'Nữ']])}
        </div>
      )}

      <div className="field">
        <span className="label">Ngày sinh</span>
        {seg(calendar, setCalendar, [['solar', 'Dương lịch'], ['lunar', 'Âm lịch']])}
        <div className="row">
          <select className="select" aria-label="Ngày" value={day} onChange={(e) => setDay(+e.target.value)}>
            {range(1, calendar === 'lunar' ? 30 : 31).map((d) => (
              <option key={d} value={d}>Ngày {d}</option>
            ))}
          </select>
          <select className="select" aria-label="Tháng" value={month} onChange={(e) => setMonth(+e.target.value)}>
            {range(1, 12).map((m) => (
              <option key={m} value={m}>Tháng {m}</option>
            ))}
          </select>
          <select className="select" aria-label="Năm" value={year} onChange={(e) => setYear(+e.target.value)}>
            {range(1900, 2100).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        {calendar === 'lunar' && (
          <label className="check">
            <input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> Tháng nhuận
          </label>
        )}
      </div>

      {hourMode !== 'none' && (
        <div className="field">
          <span className="label">Giờ sinh{hourMode === 'optional' ? ' (không bắt buộc)' : ''}</span>
          <select className="select" aria-label="Giờ sinh" value={hourChi} onChange={(e) => setHourChi(+e.target.value)}>
            {hourMode === 'required' && <option value={-1}>Chọn giờ sinh</option>}
            {GIO_LABELS.map((l, i) => (
              <option key={l} value={i}>{l}</option>
            ))}
            {hourMode !== 'required' && <option value={-1}>Không rõ giờ sinh</option>}
          </select>
          <span className="hint">Sinh từ 23:00 đến 24:00 thì chọn giờ Tý và ghi ngày sinh là ngày hôm sau.</span>
        </div>
      )}

      {askView && (
        <div className="field">
          <label htmlFor="pf-xem">Năm xem (âm lịch)</label>
          <input id="pf-xem" type="number" className="input" min={1900} max={2200} value={viewYear} onChange={(e) => setViewYear(+e.target.value)} />
        </div>
      )}

      {children}

      {advanced && (
        <details className="adv">
          <summary>Tùy chọn nâng cao</summary>
          <div className="form">
            <div className="field">
              <label htmlFor="pf-nr">Sinh tháng nhuận</label>
              <select id="pf-nr" className="select" value={leapRule} onChange={(e) => setLeapRule(e.target.value as 'split_15')}>
                <option value="split_15">Ngày 1–15 tính tháng trước, 16–30 tính tháng sau</option>
                <option value="current">Tính theo tháng chính (tháng trước)</option>
                <option value="next">Tính sang tháng sau</option>
              </select>
            </div>
            <p className="hint">Lịch âm tính theo múi giờ Việt Nam (UTC+7), thuật toán Hồ Ngọc Đức.</p>
          </div>
        </details>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
          {needGuess && (
            <>
              {' '}
              <a className="link-btn" href="#/cc/doan-gio-sinh">Đoán giờ sinh →</a>
            </>
          )}
        </p>
      )}
      <button className="btn block" type="submit" disabled={checking}>{checking ? 'Đang kiểm tra…' : submitLabel}</button>
    </form>
  );
}
