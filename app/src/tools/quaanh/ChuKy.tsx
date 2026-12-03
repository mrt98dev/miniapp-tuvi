import { useEffect, useRef, useState } from 'react';
import ImageInput from '../../components/ImageInput';
import AiReading from '../../components/AiReading';
import ToolStatus from '../../components/ToolStatus';
import { useTool } from '../../lib/useTool';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/quaanh/api';
import { Knowledge, Seg, ToolIntro } from './common';
import './quaanh.css';

type Data = ToolData<typeof handlers, 'xem-chu-ky'>;

/** Bảng ký tên bằng ngón tay / chuột. */
function SignaturePad({ onDone }: { onDone: (dataUrl: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = ref.current!;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.clientWidth * ratio;
    c.height = c.clientHeight * ratio;
    const ctx = c.getContext('2d')!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a1a1a';
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  const clear = () => {
    const c = ref.current!;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setEmpty(true);
  };

  const exportImage = () => {
    const c = ref.current!;
    const out = document.createElement('canvas');
    out.width = c.width;
    out.height = c.height;
    const ctx = out.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(c, 0, 0);
    onDone(out.toDataURL('image/png'));
  };

  return (
    <div className="qa-pad-wrap">
      <canvas
        ref={ref}
        className="qa-pad"
        aria-label="Khung ký tên"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          const ctx = e.currentTarget.getContext('2d')!;
          const [x, y] = pos(e);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 0.1, y + 0.1);
          ctx.stroke();
          setEmpty(false);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = e.currentTarget.getContext('2d')!;
          const [x, y] = pos(e);
          ctx.lineTo(x, y);
          ctx.stroke();
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      />
      <span className="qa-pad-line" aria-hidden />
      <div className="row-2">
        <button type="button" className="btn ghost" onClick={clear} disabled={empty}>Ký lại</button>
        <button type="button" className="btn" onClick={exportImage} disabled={empty}>Dùng chữ ký này</button>
      </div>
    </div>
  );
}

export default function ChuKy() {
  const [mode, setMode] = useState<'ve' | 'anh'>('ve');
  const [image, setImage] = useState<string | null>(null);
  const [name, setName] = useState('');
  const { data, loading, error } = useTool<Data>('xem-chu-ky');

  return (
    <div className="page">
      <ToolIntro id="xem-chu-ky" />

      <section className="card form">
        <div className="field">
          <label htmlFor="qa-ck-name">Họ tên (không bắt buộc)</label>
          <input id="qa-ck-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Văn A" />
        </div>
        <div className="field">
          <span className="label">Chữ ký</span>
          <Seg
            value={mode}
            onChange={(m) => {
              setMode(m);
              setImage(null);
            }}
            options={[['ve', 'Ký trực tiếp'], ['anh', 'Chụp / tải ảnh']]}
          />
          {mode === 've' ? (
            image ? (
              <div className="qa-preview">
                <img src={image} alt="Chữ ký" className="qa-sig-img" />
                <button type="button" className="btn ghost small" onClick={() => setImage(null)}>Ký lại</button>
              </div>
            ) : (
              <SignaturePad onDone={setImage} />
            )
          ) : (
            <ImageInput value={image} onChange={setImage} hint="Ký trên giấy trắng bằng bút mực, chụp thẳng, đủ sáng." />
          )}
        </div>
      </section>

      {image && (
        <AiReading
          key={image}
          toolName="Xem chữ ký"
          image={image}
          toolId="xem-chu-ky"
          query={name.trim() ? new URLSearchParams({ ten: name.trim() }).toString() : ''}
          ctaLabel="Phân tích chữ ký"
          suggestions={['Chữ ký này hợp làm kinh doanh không?', 'Nên sửa chữ ký thế nào cho đẹp?', 'Tính cách nổi bật của tôi là gì?']}
        />
      )}

      {data ? <Knowledge title="Đặc điểm chữ ký nói gì?" items={data.tips} /> : <ToolStatus loading={loading} error={error} />}
      <p className="footer-note">Bút tự học mang tính tham khảo. Ảnh chữ ký không được lưu lại.</p>
    </div>
  );
}
