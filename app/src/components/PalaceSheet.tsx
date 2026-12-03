import { useEffect } from 'react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import Score from './Score';

type LaSo = ToolData<typeof handlers, 'la-so-tu-vi'>;

/** Bảng chi tiết một cung: dữ liệu (sao, ý nghĩa, luận giải) đã tính sẵn ở backend. */
export default function PalaceSheet({
  chart,
  reading,
  info,
  onClose,
}: {
  chart: LaSo['chart'];
  reading: LaSo['reading']['palaces'][number];
  info: LaSo['palaces'][number];
  onClose: () => void;
}) {
  const p = reading.palace;
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const aux = info.aux;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={`Cung ${p.name}`} onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <div className="sheet-head">
          <h2>
            Cung {p.name} <span className="muted" style={{ fontSize: 14 }}>({p.can} {p.chi}{p.isThan ? ' · Thân cư' : ''})</span>
          </h2>
          <button className="btn ghost" style={{ padding: '6px 12px' }} onClick={onClose}>Đóng</button>
        </div>
        <Score value={reading.score} label={`${reading.verdict} · ${reading.score}/100`} />
        <p className="small muted" style={{ marginTop: 6 }}>{info.ask}</p>
        <p className="small">
          Đại hạn {p.daiHan.from}–{p.daiHan.to} tuổi · Tràng sinh: {p.truongSinh} · Tiểu hạn năm {p.tieuHanChi}
          {p.isCurrentDaiHan && ' · đang là đại hạn hiện tại'}
          {p.isTieuHan && ` · tiểu hạn năm ${chart.view.year}`}
        </p>

        <h3>Chính tinh{reading.borrowed ? ' (mượn cung xung chiếu)' : ''}</h3>
        <div className="star-list">
          {info.main.length === 0 && <p className="muted small">Không có chính tinh.</p>}
          {info.main.map((st) => (
            <div className="star-item chinh" key={st.name}>
              <strong>{st.name}</strong> <span className="small muted">{st.hanViet} · {st.element} · {st.brightness}{st.hoa ? ` · ${st.hoa}` : ''}</span>
              <div className="small">{st.keywords}</div>
            </div>
          ))}
        </div>

        <h3>Luận giải</h3>
        <div className="reading small">
          <p>{reading.intro}</p>
          {reading.hoa.map((h) => <p key={h}>{h}</p>)}
          {reading.tuanTriet && <p>{reading.tuanTriet}</p>}
          <p className="muted">{reading.tamPhuong}</p>
        </div>

        <h3>Phụ tinh trong cung ({aux.length})</h3>
        <div className="star-list">
          {aux.map((s) => (
            <div className={'star-item ' + (s.hung ? 'hung' : 'cat')} key={s.name}>
              <strong>{s.name}</strong>
              {s.brightness && <span className="small muted"> · {s.brightness}</span>}
              {s.group !== null && <span className="small muted"> · {s.group}</span>}
              {s.meaning !== null && <div className="small">{s.meaning}</div>}
            </div>
          ))}
          {p.luuTinh.length > 0 && (
            <div className="star-item">
              <strong>Sao lưu niên {chart.view.year}</strong>
              <div className="small">{p.luuTinh.map((s) => s.name).join(', ')}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
