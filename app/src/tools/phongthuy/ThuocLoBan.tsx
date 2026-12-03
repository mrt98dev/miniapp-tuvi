import { useEffect, useRef, useState } from 'react';
import AiReading from '../../components/AiReading';
import { setHashQuery, useHashQuery } from '../../components/ToolShell';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/phongthuy/api';
import { ToolIntro } from './common';
import './phongthuy.css';

type Data = ToolData<typeof handlers, 'thuoc-lo-ban'>;

export default function ThuocLoBan() {
  const q = useHashQuery();
  const res = useTool<Data>('thuoc-lo-ban', q);
  // Giữ kết quả trước trong lúc chờ để form không nhấp nháy khi bấm +/−.
  const last = useRef<Data | undefined>(undefined);
  if (res.data) last.current = res.data;
  const r = res.data ?? last.current;

  const cm = r?.cm ?? 127;
  const rulerId = r?.rulerId ?? '52.2';
  const [draft, setDraft] = useState(q.get('cm') ?? '127');
  useEffect(() => {
    if (r) setDraft(String(r.cm));
  }, [r?.cm]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (c: number, t: string = rulerId) => {
    const v = Math.max(0, Math.min(1000, Math.round(c * 10) / 10));
    setDraft(String(v));
    setHashQuery({ cm: String(v), t });
  };

  if (!r) return (
    <div className="page">
      <ToolIntro id="thuoc-lo-ban" />
      <ToolStatus loading={res.loading} error={res.error} />
    </div>
  );

  return (
    <div className="page">
      <ToolIntro id="thuoc-lo-ban" />

      <section className="card form">
        <div className="field">
          <span className="label">Loại thước</span>
          <div className="seg" role="radiogroup">
            {r.rulers.map(({ id, label }) => (
              <button key={id} type="button" role="radio" aria-checked={id === rulerId} className={id === rulerId ? 'on' : ''} onClick={() => set(cm, id)}>
                {label}
              </button>
            ))}
          </div>
          <span className="hint">{r.ruler.use}</span>
        </div>
        <div className="field">
          <label htmlFor="pt-cm">Kích thước (cm)</label>
          <form
            className="pt-cm"
            onSubmit={(e) => {
              e.preventDefault();
              const v = Number(draft.replace(',', '.'));
              if (Number.isFinite(v)) set(v);
            }}
          >
            <div className="pt-step">
              <button type="button" className="btn ghost" aria-label="Giảm 1 cm" onClick={() => set(cm - 1)}>−</button>
            </div>
            <input
              id="pt-cm"
              className="input"
              inputMode="decimal"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                const v = Number(draft.replace(',', '.'));
                if (Number.isFinite(v) && v !== cm) set(v);
              }}
            />
            <div className="pt-step">
              <button type="button" className="btn ghost" aria-label="Tăng 1 cm" onClick={() => set(cm + 1)}>+</button>
              <button type="submit" className="btn">Đo</button>
            </div>
          </form>
          <input
            type="range"
            className="pt-range-slider"
            min={0}
            max={300}
            step={0.5}
            value={Math.min(cm, 300)}
            onChange={(e) => set(Number(e.target.value))}
            aria-label="Kéo để chỉnh kích thước"
          />
        </div>
        <div className="field">
          <span className="label">Kích thước mẫu</span>
          <div className="chips">
            {r.presets.map((p) => (
              <button key={p.label} type="button" className="chip" onClick={() => set(p.cm, p.ruler)}>{p.label}</button>
            ))}
          </div>
        </div>
      </section>

      {res.error && <ToolStatus error={res.error} />}

      <section className="card">
        <h2>{r.cmText} cm — cung {r.cung.name}</h2>
        <div className="chips">
          <span className={`pill ${r.cung.good ? 'good' : 'bad'}`}>{r.cung.good ? 'Cung tốt' : 'Cung xấu'}</span>
          <span className="pill">Cung nhỏ: {r.sub}</span>
        </div>
        <p className="reading" style={{ margin: '6px 0 0' }}>{r.cung.meaning}</p>

        <div className="pt-ruler" aria-hidden>
          <div className="pt-ruler-track">
            {r.segments.map((k, i) => (
              <div key={i} className={`pt-ruler-seg ${k.good ? 'good' : 'bad'}${k.on ? ' on' : ''}`}>{k.name}</div>
            ))}
          </div>
          <div className="pt-ruler-mark" style={{ left: `${r.markPct}%` }} />
        </div>
        <div className="pt-ruler-scale">
          <span>{r.scale[0]}</span>
          <span>{r.scale[1]}</span>
          <span>{r.scale[2]} cm</span>
        </div>
        <p className="hint">Thước {r.ruler.lengthText} cm lặp lại theo chu kỳ; {r.cmText} cm nằm ở vị trí {r.posText} cm của chu kỳ thứ {r.cycle}.</p>

        <h3>Các cung nhỏ của {r.cung.name}</h3>
        <div className="chips">
          {r.subs.map((s) => (
            <span key={s.name} className={`pill ${s.on ? (r.cung.good ? 'good' : 'bad') : ''}`}>{s.name}</span>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Kích thước đẹp gần {r.cmText} cm</h2>
        <p className="small muted" style={{ marginTop: 0 }}>Chạm để chọn. Nên lấy khoảng giữa, tránh sát ranh giới giữa hai cung.</p>
        <div className="pt-ranges">
          {r.ranges.map((x) => (
            <button key={x.key} type="button" onClick={() => set(x.mid)}>
              {x.label}
            </button>
          ))}
        </div>
      </section>

      <AiReading
        key={`${cm}-${rulerId}`}
        toolName="Thước Lỗ Ban"
        toolId="thuoc-lo-ban"
        query={new URLSearchParams({ cm: String(cm), t: rulerId }).toString()}
        suggestions={['Cửa chính nhà tôi nên rộng bao nhiêu?', 'Kích thước bàn thờ chuẩn là gì?', 'Đo thông thủy thế nào cho đúng?']}
      />

      <p className="footer-note">Thước Lỗ Ban là kinh nghiệm dân gian trong xây dựng; hãy kết hợp với công năng và an toàn sử dụng.</p>
    </div>
  );
}
