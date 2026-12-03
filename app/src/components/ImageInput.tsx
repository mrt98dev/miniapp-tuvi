import { useRef, useState } from 'react';

/** Thu nhỏ ảnh ngay trên máy (cạnh dài ≤ maxSide) và trả về data URL JPEG. */
export async function resizeImage(file: File, maxSide = 1280): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Không đọc được ảnh.'));
      i.src = url;
    });
    const k = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * k);
    canvas.height = Math.round(img.height * k);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Chụp ảnh hoặc tải ảnh lên (JPG/PNG ≤ 15 MB). */
export default function ImageInput({ value, onChange, hint }: { value: string | null; onChange: (dataUrl: string | null) => void; hint?: string }) {
  const camRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handle = async (f?: File) => {
    setError('');
    if (!f) return;
    if (!/^image\//.test(f.type)) return setError('Vui lòng chọn file ảnh.');
    if (f.size > 15 * 1024 * 1024) return setError('Ảnh quá lớn (tối đa 15 MB).');
    try {
      onChange(await resizeImage(f));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div
      className="image-input"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handle(e.dataTransfer.files[0]);
      }}
    >
      {value ? (
        <div className="ii-preview">
          <img src={value} alt="Ảnh đã chọn" />
          <button type="button" className="btn ghost small" onClick={() => onChange(null)}>Chọn ảnh khác</button>
        </div>
      ) : (
        <div className="ii-empty">
          <span style={{ fontSize: 32 }} aria-hidden>📷</span>
          {hint && <p className="small muted" style={{ margin: 0 }}>{hint}</p>}
          <div className="ii-btns">
            <button type="button" className="btn" onClick={() => camRef.current?.click()}>Chụp ảnh</button>
            <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()}>Tải ảnh lên</button>
          </div>
          <p className="hint" style={{ margin: 0 }}>JPG/PNG tối đa 15 MB. Ảnh được thu nhỏ trên máy và không lưu lại.</p>
        </div>
      )}
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handle(e.target.files?.[0])} />
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => handle(e.target.files?.[0])} />
      {error && <p className="error small">{error}</p>}
    </div>
  );
}
