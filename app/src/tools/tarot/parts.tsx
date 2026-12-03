import { useEffect } from 'react';
import type { TarotDrawn as Drawn } from '@be/tools/tarot/api';

type Size = 'sm' | 'md' | 'lg';

/** Một lá bài vẽ bằng CSS: mặt sau hoa văn, lật để thấy mặt trước; lá ngược xoay 180°. */
export function CardView({
  d, flipped = true, size = 'md', onClick, disabled, className = '', label,
}: { d?: Drawn; flipped?: boolean; size?: Size; onClick?: () => void; disabled?: boolean; className?: string; label?: string }) {
  const c = d?.card;
  const cls = ['tr-card', `tr-${size}`, flipped && c ? 'flipped' : '', d?.reversed ? 'rev' : '', c ? `tr-s-${c.suit}` : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      disabled={disabled || !onClick}
      aria-label={label ?? (c && flipped ? `${c.vi}${d!.reversed ? ', ngược' : ''}` : 'Lá bài úp')}
    >
      <span className="tr-inner">
        <span className="tr-back" />
        <span className="tr-front">
          {c && (
            <span className="tr-face">
              <span className="tr-num">{c.label}</span>
              <span className="tr-sym" aria-hidden>{c.symbol}</span>
              <span className="tr-name">{c.vi}</span>
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export function OrientTag({ reversed }: { reversed: boolean }) {
  return <span className={'tr-orient ' + (reversed ? 'rev' : 'up')}>{reversed ? 'Ngược' : 'Xuôi'}</span>;
}

/** Bottom sheet hiện đầy đủ ý nghĩa một lá. */
export function CardSheet({ d, position, onClose }: { d: Drawn; position?: string; onClose: () => void }) {
  const c = d.card;
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={c.vi} onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <div className="sheet-head">
          <h2>{c.vi}</h2>
          <button className="btn ghost small" style={{ padding: '4px 12px' }} onClick={onClose}>Đóng</button>
        </div>
        <div className="tr-sheet-top">
          <CardView d={d} size="md" />
          <div>
            <div className="meta">{c.en}</div>
            <div className="meta">{c.suitLine}</div>
            {position && <div className="meta">Vị trí: <b>{position}</b> <OrientTag reversed={d.reversed} /></div>}
          </div>
        </div>
        <div className="table-wrap">
          <table className="kv small">
            <tbody>
              <tr><th>Từ khóa xuôi</th><td>{c.kwUp}</td></tr>
              <tr><th>Từ khóa ngược</th><td>{c.kwRev}</td></tr>
              <tr><th>Xuôi</th><td>{c.up}</td></tr>
              <tr><th>Ngược</th><td>{c.rev}</td></tr>
              <tr><th>Tình cảm</th><td>{c.love}</td></tr>
              <tr><th>Công việc</th><td>{c.work}</td></tr>
              <tr><th>Tài chính</th><td>{c.money}</td></tr>
              <tr><th>Lời khuyên</th><td>{c.advice}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
