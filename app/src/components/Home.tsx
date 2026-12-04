import { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { go } from '../lib/nav';
import { useHome, type Answer } from '../lib/home';
import { loadHistory, removeHistory } from '../lib/params';
import { SAMPLE_QUESTIONS } from './AskAi';
import { GROUPS, TOOLS, findTool, toolHref } from '../tools/registry';
import ToolIcon from './ToolIcon';
import Van7Ngay from './Van7Ngay';

/** Tối đa số công cụ gợi ý (khớp backend). */
const MAX = 8;
const ANSWERS: [Answer, string][] = [['dung', 'Đúng'], ['mot-phan', 'Một phần'], ['chua', 'Chưa đúng']];

/** Hỏi buổi tối: vận hôm nay có đúng không (dữ liệu cho trang Tổng kết). */
function EveningCard({ answer, onAnswer }: { answer: Answer | null; onAnswer: (a: Answer) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (answer)
    return (
      <section className="card evening done">
        <Check size={18} aria-hidden /> Đã ghi nhận. Xem lại cả tháng ở{' '}
        <button type="button" className="link-btn" onClick={() => go('#/tong-ket')}>Tổng kết</button>.
      </section>
    );
  return (
    <section className="card evening">
      <strong>Vận hôm nay có đúng với bạn không?</strong>
      <p className="small muted">Trả lời mỗi tối để cuối tháng biết loại ngày nào hợp với bạn.</p>
      <div className="evening-btns">
        {ANSWERS.map(([a, l]) => (
          <button
            key={a}
            type="button"
            className={'btn ghost ' + a}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setErr('');
              try {
                await onAnswer(a);
              } catch (e) {
                setErr((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {l}
          </button>
        ))}
      </div>
      {err && <p className="error" role="alert">{err}</p>}
    </section>
  );
}

/** Bảng chọn thêm công cụ gợi ý (chỉ công cụ đã chạy được, chưa có trong danh sách). */
function AddSheet({ have, onAdd, onClose }: { have: string[]; onAdd: (id: string) => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const full = have.length >= MAX;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Thêm công cụ gợi ý" onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <div className="sheet-head">
          <h2>Thêm công cụ</h2>
          <button className="btn ghost" style={{ padding: '6px 12px' }} onClick={onClose}>Xong</button>
        </div>
        <p className="small muted">{full ? `Đã đủ ${MAX} công cụ — bỏ bớt để thêm.` : `Chọn tối đa ${MAX} công cụ (${have.length}/${MAX}).`}</p>
        {GROUPS.map((g) => {
          const list = TOOLS.filter((t) => t.group === g.id && t.ready && !have.includes(t.id));
          if (!list.length) return null;
          return (
            <div key={g.id} className="pick-group">
              <h3>{g.title}</h3>
              {list.map((t) => (
                <button key={t.id} type="button" className="pick-item" disabled={full} onClick={() => onAdd(t.id)}>
                  <ToolIcon name={t.icon} size={22} />
                  <span>{t.title}</span>
                  <Plus size={18} aria-hidden />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Suggested({ state, saveTools }: Pick<ReturnType<typeof useHome>, 'state' | 'saveTools'>) {
  const [edit, setEdit] = useState(false);
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState('');
  const tools = state?.tools ?? [];
  const save = (list: string[] | null) => {
    setErr('');
    saveTools(list).catch((e) => setErr((e as Error).message));
  };
  return (
    <section>
      <div className="sec-head">
        <h2>Công cụ gợi ý</h2>
        {edit ? (
          <button className="link-btn" onClick={() => setEdit(false)}>Xong</button>
        ) : (
          <button className="link-btn" onClick={() => setEdit(true)}>Sửa</button>
        )}
      </div>
      <div className={'quick-row' + (edit ? ' editing' : '')}>
        {tools.map((id) => findTool(id)).filter((t) => !!t).map((t) => (
          <div key={t.id} className="quick-wrap">
            <button className="quick" onClick={() => (edit ? undefined : go(toolHref(t)))} tabIndex={edit ? -1 : 0} aria-hidden={edit || undefined}>
              <span className="q-icon"><ToolIcon name={t.icon} size={26} /></span>
              {t.short ?? t.title}
            </button>
            {edit && (
              <button className="quick-x" aria-label={`Bỏ ${t.title}`} onClick={() => save(tools.filter((x) => x !== t.id))}>
                <X size={14} strokeWidth={3} aria-hidden />
              </button>
            )}
          </div>
        ))}
        {edit && tools.length < MAX && (
          <button className="quick add" onClick={() => setAdding(true)}>
            <span className="q-icon"><Plus size={24} aria-hidden /></span>
            Thêm
          </button>
        )}
      </div>
      {edit && (
        <p className="small muted quick-note">
          {state?.custom ? (
            <>Đang dùng danh sách bạn chọn. <button className="link-btn" onClick={() => save(null)}>Về mặc định</button> (tự gợi ý theo công cụ bạn dùng nhiều trong tháng).</>
          ) : (
            'Mặc định tự gợi ý theo công cụ bạn dùng nhiều nhất trong tháng. Bỏ hoặc thêm để tự chọn.'
          )}
        </p>
      )}
      {!edit && (
        <button className="link-btn small" style={{ marginTop: 8 }} onClick={() => go('#/cong-cu')}>Xem tất cả {TOOLS.length} công cụ ›</button>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      {adding && <AddSheet have={tools} onAdd={(id) => save([...tools, id])} onClose={() => setAdding(false)} />}
    </section>
  );
}

export default function Home() {
  const [history, setHistory] = useState(loadHistory);
  const [ask, setAsk] = useState('');
  const { state, signedIn, saveTools, answerToday } = useHome();
  const today = state?.today;
  const [answered, setAnswered] = useState(false);

  return (
    <div className="page">
      {signedIn && today && (today.ask || answered) && (
        <EveningCard
          answer={today.answer}
          onAnswer={async (a) => {
            await answerToday(a);
            setAnswered(true);
          }}
        />
      )}
      <Van7Ngay />

      <section className="hero">
        <h2>Khám phá vận mệnh cùng AI</h2>
        <p>Hỏi bằng lời của bạn — AI đọc hồ sơ, kết hợp tử vi, bát tự, thần số học, xem ngày để trả lời.</p>
        <form
          className="hero-ask"
          onSubmit={(e) => {
            e.preventDefault();
            if (ask.trim()) go('#/hoi-ai?q=' + encodeURIComponent(ask.trim()));
          }}
        >
          <input className="input" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Ví dụ: Năm nay tôi có nên đổi việc?" enterKeyHint="send" />
          <button className="btn gold" type="submit" disabled={!ask.trim()}>Hỏi</button>
        </form>
        <div className="hero-chips">
          {SAMPLE_QUESTIONS.slice(0, 4).map((s) => (
            <button key={s} className="chip" onClick={() => go('#/hoi-ai?q=' + encodeURIComponent(s))}>{s}</button>
          ))}
        </div>
      </section>

      <Suggested state={state} saveTools={saveTools} />

      {history.length > 0 && (
        <section className="card">
          <h2>Lá số đã xem</h2>
          {history.map((h) => (
            <div className="history-item" key={h.qs}>
              <button className="link-btn" onClick={() => go('#/la-so?' + h.qs)}>
                {h.label}
              </button>
              <button
                className="btn ghost small"
                style={{ padding: '4px 10px' }}
                aria-label={`Xóa ${h.label}`}
                onClick={() => {
                  removeHistory(h.qs);
                  setHistory(loadHistory());
                }}
              >
                Xóa
              </button>
            </div>
          ))}
        </section>
      )}

      <p className="footer-note">Tử Vi là di sản văn hóa để tham khảo, chiêm nghiệm — không thay thế quyết định của chính bạn.</p>
    </div>
  );
}
