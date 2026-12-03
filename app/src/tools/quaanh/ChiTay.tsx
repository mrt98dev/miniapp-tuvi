import { useState } from 'react';
import ImageInput from '../../components/ImageInput';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/quaanh/api';
import { Knowledge, Seg, ToolIntro } from './common';
import './quaanh.css';

type Data = ToolData<typeof handlers, 'chi-tay'>;

const LINES = [
  { name: 'Tâm đạo', d: 'M170 146 C 146 132, 114 128, 84 126', color: '#c0392b', lx: 150, ly: 124 },
  { name: 'Trí đạo', d: 'M60 162 C 92 158, 128 168, 162 190', color: '#1f4f8a', lx: 142, ly: 206 },
  { name: 'Sinh đạo', d: 'M62 160 C 74 192, 72 228, 92 262', color: '#2f7a3e', lx: 40, ly: 236 },
  { name: 'Định mệnh', d: 'M118 262 C 116 222, 112 180, 104 134', color: '#8a3fb0', lx: 122, ly: 248 },
];

/** Sơ đồ bàn tay với 4 đường chỉ chính. */
export function PalmDiagram() {
  return (
    <svg className="qa-palm" viewBox="0 0 220 280" role="img" aria-label="Sơ đồ 4 đường chỉ tay chính">
      <g fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2">
        <rect x="58" y="34" width="26" height="100" rx="13" />
        <rect x="88" y="16" width="26" height="114" rx="13" />
        <rect x="118" y="26" width="26" height="106" rx="13" />
        <rect x="148" y="58" width="22" height="84" rx="11" />
        <rect x="6" y="128" width="26" height="86" rx="13" transform="rotate(-32 19 171)" />
        <path d="M52 120 H174 C 178 170, 176 230, 160 272 H70 C 58 240, 46 200, 44 160 Z" />
      </g>
      {LINES.map((l) => (
        <g key={l.name}>
          <path d={l.d} fill="none" stroke={l.color} strokeWidth="3.5" strokeLinecap="round" />
          <text x={l.lx} y={l.ly} fill={l.color} fontSize="11" fontWeight="700" textAnchor="middle">{l.name}</text>
        </g>
      ))}
    </svg>
  );
}

export default function ChiTay() {
  const [hand, setHand] = useState<'trai' | 'phai'>('trai');
  const [image, setImage] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const { data, loading, error } = useTool<Data>('chi-tay');

  return (
    <div className="page">
      <ToolIntro id="chi-tay" />

      <section className="card form">
        <div className="field">
          <span className="label">Bàn tay</span>
          <Seg value={hand} onChange={setHand} options={[['trai', 'Tay trái'], ['phai', 'Tay phải']]} />
          <span className="hint">Mẹo dân gian: nam xem tay trái, nữ xem tay phải. Bạn có thể xem cả hai tay.</span>
        </div>
        <div className="field">
          <span className="label">Ảnh lòng bàn tay</span>
          <ImageInput
            value={image}
            onChange={setImage}
            hint="Mở thẳng bàn tay, chụp chính diện, đủ sáng để thấy rõ các đường chỉ."
          />
        </div>
        <div className="field">
          <label htmlFor="qa-q">Câu hỏi (không bắt buộc)</label>
          <input
            id="qa-q"
            className="input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="VD: Sự nghiệp của tôi sẽ ra sao?"
          />
        </div>
      </section>

      {image && (
        <AiReading
          key={image + hand}
          toolName="Xem chỉ tay"
          image={image}
          question={question.trim() || undefined}
          toolId="chi-tay"
          query={`hand=${hand}`}
          ctaLabel="Phân tích bàn tay"
          suggestions={['Đường tình duyên của tôi thế nào?', 'Sự nghiệp có thuận lợi không?', 'Tôi nên chú ý gì về sức khỏe?']}
        />
      )}

      {data ? (
        <>
          <Knowledge title="4 đường chỉ tay chính" items={data.lines}>
            <PalmDiagram />
          </Knowledge>
          <Knowledge title="Hình dáng bàn tay" items={data.shapes} />
          <Knowledge title="Gò bàn tay" items={data.mounts} />
        </>
      ) : (
        <ToolStatus loading={loading} error={error} />
      )}

      <p className="footer-note">Xem chỉ tay là nét văn hóa để tham khảo, chiêm nghiệm. Ảnh chỉ dùng cho lần phân tích này và không được lưu lại.</p>
    </div>
  );
}
