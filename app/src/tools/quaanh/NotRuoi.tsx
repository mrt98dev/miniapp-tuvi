import { useState } from 'react';
import ImageInput from '../../components/ImageInput';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/quaanh/api';
import { Seg, ToolIntro } from './common';
import './quaanh.css';

type Data = ToolData<typeof handlers, 'xem-not-ruoi'>;

function FaceMap({ moles, selected, onToggle }: { moles: Data['face']; selected: Set<string>; onToggle: (id: string) => void }) {
  return (
    <svg className="qa-face" viewBox="0 0 200 260" role="group" aria-label="Sơ đồ vị trí nốt ruồi trên khuôn mặt">
      <rect x="78" y="222" width="44" height="38" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <ellipse cx="16" cy="112" rx="10" ry="24" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <ellipse cx="184" cy="112" rx="10" ry="24" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <ellipse cx="100" cy="122" rx="78" ry="108" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <g stroke="var(--ink-2)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55">
        <path d="M56 80 Q70 74 86 80 M114 80 Q130 74 144 80" />
        <ellipse cx="70" cy="98" rx="12" ry="5" />
        <ellipse cx="130" cy="98" rx="12" ry="5" />
        <path d="M100 100 L92 140 Q100 146 108 140" />
        <path d="M78 176 Q100 168 122 176 Q100 188 78 176" />
      </g>
      {moles.map((m) => {
        const on = selected.has(m.id);
        return (
          <circle
            key={m.id}
            cx={m.x}
            cy={m.y}
            r={on ? 6 : 4.5}
            className={`qa-dot ${m.tone}${on ? ' on' : ''}`}
            role="checkbox"
            aria-checked={on}
            aria-label={m.name}
            tabIndex={0}
            onClick={() => onToggle(m.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onToggle(m.id))}
          >
            <title>{m.name}</title>
          </circle>
        );
      })}
    </svg>
  );
}

export default function NotRuoi() {
  const [gender, setGender] = useState<'nam' | 'nu'>('nam');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [image, setImage] = useState<string | null>(null);
  const { data, loading, error } = useTool<Data>('xem-not-ruoi');

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const picked = data ? data.all.filter((e) => selected.has(e.id)) : [];
  // Backend dựng lời dặn AI từ các vị trí đã chọn.
  const aiQuery = new URLSearchParams({ g: gender, ids: picked.map((e) => e.id).join(','), ...(image ? { img: '1' } : {}) }).toString();

  if (!data) return (
    <div className="page">
      <ToolIntro id="xem-not-ruoi" />
      <ToolStatus loading={loading} error={error} />
    </div>
  );

  return (
    <div className="page">
      <ToolIntro id="xem-not-ruoi" />

      <section className="card">
        <h2>Chọn vị trí nốt ruồi</h2>
        <Seg value={gender} onChange={setGender} options={[['nam', 'Nam'], ['nu', 'Nữ']]} />
        <p className="hint">Chạm vào các chấm trên khuôn mặt (có thể chọn nhiều). Xanh: tốt · vàng: trung bình · đỏ: cần lưu ý.</p>
        <FaceMap moles={data.face} selected={selected} onToggle={toggle} />
        <h3>Trên cơ thể</h3>
        <div className="chips">
          {data.body.map((b) => (
            <button key={b.id} type="button" className={`chip qa-chip ${b.tone}${selected.has(b.id) ? ' on' : ''}`} aria-pressed={selected.has(b.id)} onClick={() => toggle(b.id)}>
              {b.name}
            </button>
          ))}
        </div>
      </section>

      {picked.length > 0 && (
        <section className="card">
          <h2>Ý nghĩa ({picked.length})</h2>
          {picked.map((e) => (
            <div key={e.id} className={`pattern ${e.tone === 'mid' ? '' : e.tone}`}>
              <div className="qa-mole-head">
                <strong>{e.name}</strong>
                <span className={`pill ${e.tone}`}>{e.toneLabel}</span>
              </div>
              <p className="small" style={{ margin: '4px 0 0' }}>{e.meaning}</p>
              {(gender === 'nam' ? e.nam : e.nu) && <p className="small muted" style={{ margin: '4px 0 0' }}>{gender === 'nam' ? e.nam : e.nu}</p>}
            </div>
          ))}
          <button type="button" className="link-btn small" onClick={() => setSelected(new Set())}>Bỏ chọn tất cả</button>
        </section>
      )}

      <section className="card form">
        <h2 style={{ margin: 0 }}>Hoặc gửi ảnh cho AI (không bắt buộc)</h2>
        <ImageInput value={image} onChange={setImage} hint="Ảnh khuôn mặt chính diện, đủ sáng để thấy rõ nốt ruồi." />
      </section>

      {(picked.length > 0 || image) && (
        <AiReading
          key={image ?? 'no-image'}
          toolName="Xem nốt ruồi"
          image={image ?? undefined}
          toolId="xem-not-ruoi"
          query={aiQuery}
          ctaLabel={image ? 'Phân tích nốt ruồi qua ảnh' : 'Nhờ AI tổng hợp ý nghĩa'}
        />
      )}

      <section className="card reading small">
        {data.notes.map((n) => <p key={n}>{n}</p>)}
      </section>
    </div>
  );
}
