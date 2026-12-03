import { useState } from 'react';
import ImageInput from '../../components/ImageInput';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/quaanh/api';
import { Knowledge, ToolIntro } from './common';
import './quaanh.css';

type Data = ToolData<typeof handlers, 'nhan-tuong'>;

/** Sơ đồ tam đình trên khuôn mặt. */
function TamDinh() {
  return (
    <svg className="qa-face" viewBox="0 0 200 250" role="img" aria-label="Sơ đồ tam đình">
      <ellipse cx="100" cy="128" rx="74" ry="104" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <g stroke="var(--ink-2)" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M60 82 Q72 76 84 82 M116 82 Q128 76 140 82" />
        <ellipse cx="72" cy="98" rx="11" ry="5" />
        <ellipse cx="128" cy="98" rx="11" ry="5" />
        <path d="M100 100 L94 136 Q100 142 106 136" />
        <path d="M80 172 Q100 184 120 172" />
      </g>
      <g stroke="var(--brand)" strokeDasharray="4 4" strokeWidth="1.5">
        <line x1="20" y1="76" x2="180" y2="76" />
        <line x1="20" y1="142" x2="180" y2="142" />
      </g>
      <g fill="var(--brand)" fontSize="11" fontWeight="700" textAnchor="middle">
        <text x="100" y="52">Thượng đình</text>
        <text x="100" y="122" dx="52">Trung đình</text>
        <text x="100" y="208">Hạ đình</text>
      </g>
    </svg>
  );
}

export default function NhanTuong() {
  const [image, setImage] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const { data, loading, error } = useTool<Data>('nhan-tuong');

  return (
    <div className="page">
      <ToolIntro id="nhan-tuong" />

      <section className="card form">
        <div className="field">
          <span className="label">Ảnh khuôn mặt</span>
          <ImageInput
            value={image}
            onChange={setImage}
            hint="Chụp chính diện, nhìn thẳng, đủ sáng, không đeo kính râm, vén tóc để lộ trán và tai."
          />
        </div>
        <div className="field">
          <label htmlFor="qa-nt-q">Câu hỏi (không bắt buộc)</label>
          <input
            id="qa-nt-q"
            className="input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="VD: Tướng mặt tôi hợp nghề gì?"
          />
        </div>
      </section>

      {image && (
        <AiReading
          key={image}
          toolName="Nhân tướng học"
          image={image}
          question={question.trim() || undefined}
          toolId="nhan-tuong"
          query=""
          ctaLabel="Xem tướng khuôn mặt"
          suggestions={['Tôi hợp nghề nghiệp nào?', 'Đường tình cảm ra sao?', 'Hậu vận của tôi thế nào?']}
        />
      )}

      {data ? (
        <Knowledge title="Kiến thức nhân tướng" items={data.knowledge}>
          <TamDinh />
        </Knowledge>
      ) : (
        <ToolStatus loading={loading} error={error} />
      )}

      <p className="footer-note">Nhân tướng học là kiến thức văn hóa để tham khảo — tướng do tâm sinh, tính cách và nỗ lực mới làm nên cuộc đời. Ảnh không được lưu lại.</p>
    </div>
  );
}
