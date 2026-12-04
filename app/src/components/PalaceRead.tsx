import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { ToolData } from '@be/tools/types';
import type { handlers } from '@be/tools/tuvi/api';
import { go } from '../lib/nav';
import Score from './Score';

type LaSo = ToolData<typeof handlers, 'la-so-tu-vi'>;

/** "Đọc nhanh cung này" — khung ngay dưới lá số như trang gốc (thay cho popup). Dữ liệu tính sẵn ở backend. */
export default function PalaceRead({
  reading,
  info,
  onPrev,
  onNext,
}: {
  reading: LaSo['reading']['palaces'][number];
  info: LaSo['palaces'][number];
  onPrev: () => void;
  onNext: () => void;
}) {
  const p = reading.palace;
  const mainLine = info.main.map((s) => [s.name, s.brightness].filter(Boolean).join(' · ')).join(', ');
  return (
    <section className="card palace-read no-print" aria-live="polite" aria-label={`Đọc nhanh cung ${p.name}`}>
      <div className="pr-kicker">Đọc nhanh cung này</div>
      <div className="pr-head">
        <div>
          <div className="pr-canchi">Cung {p.can} {p.chi}{p.isThan ? ' · Thân cư' : ''}</div>
          <h2>{p.name}</h2>
        </div>
        <Score value={reading.score} label={reading.verdict} />
      </div>
      <div className="pr-main">
        {mainLine || 'Vô chính diệu'}
        {reading.borrowed && info.main.length > 0 && <span className="muted small"> (mượn cung xung chiếu)</span>}
      </div>
      {info.key.length > 0 && (
        <div className="pr-sub">
          {info.key.map((k) => (
            <span key={k.name} className={'chip ' + (k.hung ? 'hung' : 'cat')}>
              {k.name}
              {k.hoa && <b className={`hoa-tag ${k.hoa}`}>{k.hoa}</b>}
            </span>
          ))}
        </div>
      )}
      <div className="reading small pr-meaning">
        <p>{reading.intro}</p>
        {reading.hoa.map((h) => <p key={h}>{h}</p>)}
        {reading.tuanTriet && <p>{reading.tuanTriet}</p>}
      </div>
      {info.vcdNote && (
        <div className="reading small">
          <p>{info.vcdNote.meaning}</p>
          <blockquote className="pr-quote">{info.vcdNote.advice}</blockquote>
        </div>
      )}
      {info.profiles.length > 0 && (
        <div className="pr-profiles">
          {info.profiles.map((st) => (
            <details key={st.name} className="acc" open={!st.borrowed}>
              <summary>
                <span className="t">{st.name}</span>
                {st.borrowed && <span className="muted small"> (mượn để tham khảo)</span>}
              </summary>
              <div className="body reading small">
                <p>{st.nature}</p>
                <h4>Điểm mạnh</h4>
                <p>{st.bright}</p>
                <h4>Điểm cần lưu ý</h4>
                <p>{st.dark}</p>
              </div>
            </details>
          ))}
          <p className="small muted">Đây chỉ là nét khái quát của chính tinh, chưa xét độ sáng, tứ hóa và các sao đi cùng.</p>
        </div>
      )}
      <p className="small muted pr-foot">
        Đại vận {p.daiHan.from}–{p.daiHan.to} tuổi{p.isCurrentDaiHan ? ' (hiện tại)' : ''}
        {info.minor.length > 0 && <> · Tạp diệu: {info.minor.join(', ')}</>}
      </p>
      <div className="pr-actions">
        <button type="button" className="btn ghost" onClick={onPrev}>
          <ChevronLeft size={16} aria-hidden /> Cung trước
        </button>
        <button type="button" className="btn ghost" onClick={onNext}>
          Cung sau <ChevronRight size={16} aria-hidden />
        </button>
        <button type="button" className="btn" onClick={() => go('#/hoi-ai?q=' + encodeURIComponent(info.ask))}>
          <Sparkles size={16} aria-hidden /> Hỏi AI
        </button>
      </div>
    </section>
  );
}
