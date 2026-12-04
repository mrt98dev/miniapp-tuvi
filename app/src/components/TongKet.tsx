// Tổng kết tháng: lịch điểm vận theo tuổi, câu trả lời "vận có đúng không", nhận xét theo loại ngày,
// công cụ đã dùng và ngày đáng chú ý tháng sau. Mọi số liệu do backend tính (GET /api/me/tong-ket).
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { TongKetData } from '@be/tongket';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { sendFeedback, type Answer } from '../lib/home';
import { go } from '../lib/nav';
import { findTool, toolHref } from '../tools/registry';
import ToolIcon from './ToolIcon';

type Full = Extract<TongKetData, { needProfile: false }>;
type Cell = Full['cells'][number];

const WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const ANSWERS: [Answer, string][] = [['dung', 'Đúng'], ['mot-phan', 'Một phần'], ['chua', 'Chưa đúng']];
const MARK: Record<Answer, string> = { dung: '✓', 'mot-phan': '~', chua: '✗' };

function Answers({ c, onAnswer }: { c: Cell; onAnswer: (iso: string, a: Answer | null) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <>
      <div className="evening-btns">
        {ANSWERS.map(([a, l]) => (
          <button
            key={a}
            type="button"
            className={'btn ghost ' + a + (c.answer === a ? ' on' : '')}
            aria-pressed={c.answer === a}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setErr('');
              try {
                await onAnswer(c.iso, c.answer === a ? null : a);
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
    </>
  );
}

function Report({ r, onAnswer, setMonth }: { r: Full; onAnswer: (iso: string, a: Answer | null) => Promise<void>; setMonth: (m: string) => void }) {
  const todayIdx = r.cells.findIndex((c) => c.iso === r.today);
  const [sel, setSel] = useState(todayIdx >= 0 ? todayIdx : r.cells.length - 1);
  const c = r.cells[Math.min(sel, r.cells.length - 1)];
  const today = todayIdx >= 0 ? r.cells[todayIdx] : null;
  const s = r.stats;

  return (
    <>
      {today && !today.answer && (
        <section className="card evening">
          <strong>Vận hôm nay có đúng với bạn không?</strong>
          <p className="small muted">Điểm hôm nay {today.score}/100 · {today.than}.</p>
          <Answers c={today} onAnswer={onAnswer} />
        </section>
      )}

      <section className="card">
        <div className="tk-head">
          <div>
            <strong>{r.profileName}</strong>
            <div className="small muted">{r.tuoi}</div>
          </div>
          <span className="pill">TB {r.avg}/100</span>
        </div>
        <div className="tk-stats">
          <div className="stat"><div className="stat-label">Ngày tốt</div><div className="stat-value good">{s.goodDays}</div></div>
          <div className="stat"><div className="stat-label">Cần cẩn trọng</div><div className="stat-value bad">{s.carefulDays}</div></div>
          <div className="stat"><div className="stat-label">Đã đánh giá</div><div className="stat-value">{s.answered}</div></div>
          <div className="stat"><div className="stat-label">Độ khớp</div><div className="stat-value">{s.answered ? `${s.accuracy}%` : '—'}</div></div>
        </div>
      </section>

      <section className="card">
        <div className="tk-cal" role="grid" aria-label={`Lịch vận ${r.title}`}>
          {WD.map((w) => <span key={w} className="tk-wd">{w}</span>)}
          {Array.from({ length: r.lead }, (_, i) => <span key={'e' + i} />)}
          {r.cells.map((x, i) => (
            <button
              key={x.iso}
              type="button"
              className={`tk-day ${x.level}${x.future ? ' future' : ''}${i === sel ? ' on' : ''}${x.iso === r.today ? ' today' : ''}`}
              aria-label={`${x.title}, ${x.score} điểm${x.answer ? ', đã đánh giá ' + r.answerLabels[x.answer] : ''}`}
              aria-pressed={i === sel}
              onClick={() => setSel(i)}
            >
              <span className="n">{x.d}</span>
              {x.answer ? <span className={'mk ' + x.answer}>{MARK[x.answer]}</span> : x.rel === 'Xung tuổi' ? <span className="mk xung">!</span> : null}
            </button>
          ))}
        </div>
        <div className="tk-legend small muted">
          <span><i className="lg good" /> Tốt ≥{r.goodAt}</span>
          <span><i className="lg mid" /> Trung bình</span>
          <span><i className="lg bad" /> Cẩn trọng ≤{r.carefulAt}</span>
          <span><b>!</b> Xung tuổi</span>
        </div>

        <div className="tk-detail">
          <div className="v7-title">
            <div>
              <strong>{c.title}</strong>
              <div className="small muted">{c.lunar}</div>
            </div>
            <span className={'pill ' + c.level}>{c.score}/100</span>
          </div>
          <div className="v7-pills">
            <span className={'pill ' + (c.good ? 'good' : 'bad')}>{c.than}</span>
            {c.rel !== 'Bình hòa' && <span className={'pill ' + c.relTone}>{c.rel}</span>}
          </div>
          {c.answerable ? (
            <>
              <p className="small muted" style={{ margin: '4px 0' }}>Ngày này có đúng với bạn không?</p>
              <Answers c={c} onAnswer={onAnswer} />
            </>
          ) : c.answer ? (
            <p className="small">Bạn đã đánh giá: <strong>{r.answerLabels[c.answer]}</strong></p>
          ) : c.future ? (
            <p className="small muted">Chưa tới ngày này.</p>
          ) : (
            <p className="small muted">Chỉ đánh giá được hôm nay và 7 ngày trước.</p>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Nhận xét</h2>
        {r.need > 0 ? (
          <>
            <p className="small">Cần thêm <strong>{r.need}</strong> câu trả lời trong tháng để có nhận xét loại ngày nào hợp với bạn.</p>
            <div className="tk-progress" aria-hidden><span style={{ width: `${(s.answered / r.minAnswers) * 100}%` }} /></div>
          </>
        ) : r.insights.length ? (
          <ul className="tk-insights">
            {r.insights.map((i) => (
              <li key={i.key} className={i.pct >= 70 ? 'good' : i.pct <= 40 ? 'bad' : 'mid'}>
                <span>{i.text}</span>
                <strong>{i.pct}%</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small muted">Chưa đủ ngày ở từng loại để so sánh.</p>
        )}
        {s.answered > 0 && (
          <p className="small muted">Tháng này: {s.dung} đúng · {s.motPhan} một phần · {s.chua} chưa đúng.</p>
        )}
        <button type="button" className="btn block" onClick={() => go('#/hoi-ai?q=' + encodeURIComponent(r.aiAsk))}>
          <Sparkles size={16} aria-hidden style={{ verticalAlign: -3 }} /> Hỏi AI nhận xét tháng này
        </button>
      </section>

      <section className="card">
        <h2>Công cụ đã dùng</h2>
        {r.tools.length ? (
          <div className="tk-tools">
            {r.tools.map((t) => {
              const def = findTool(t.id);
              return (
                <button key={t.id} type="button" className="tk-tool" onClick={() => def && go(toolHref(def))}>
                  <ToolIcon name={t.icon} size={22} />
                  <span>{t.title}</span>
                  <strong>{t.count}</strong>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="small muted">Chưa dùng công cụ nào trong tháng này.</p>
        )}
      </section>

      <section className="card">
        <h2>Đáng chú ý {r.nextTitle.toLowerCase()}</h2>
        <h3 className="good-t">Ngày đẹp với tuổi bạn</h3>
        <ul className="tk-next">
          {r.nextGood.map((d) => (
            <li key={d.iso}><span>{d.label}</span><span className="small muted">{d.note}</span><strong>{d.score}</strong></li>
          ))}
        </ul>
        {r.nextBad.length > 0 && (
          <>
            <h3 className="bad-t">Ngày xung tuổi — nên thận trọng</h3>
            <p className="small">{r.nextBad.map((d) => d.label).join(' · ')}</p>
          </>
        )}
        {r.next === null && (
          <button type="button" className="link-btn small" onClick={() => go('#/cc/lich-van-trinh')}>Xem lịch vận trình chi tiết ›</button>
        )}
      </section>
      {r.prev && (
        <p className="footer-note">
          <button type="button" className="link-btn" onClick={() => setMonth(r.prev!)}>‹ Xem tổng kết tháng trước</button>
        </p>
      )}
    </>
  );
}

export default function TongKet() {
  const { user, ready } = useAuth();
  const [month, setMonth] = useState('');
  const [r, setR] = useState<TongKetData | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async (m: string) => {
    setError('');
    try {
      setR(await api<TongKetData>('/api/me/tong-ket' + (m ? '?m=' + m : '')));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (user) load(month);
  }, [user, month, load]);

  if (!ready) return <div className="page"><div className="card muted">Đang tải…</div></div>;
  if (!user)
    return (
      <div className="page">
        <section className="card tk-empty">
          <h2>Tổng kết tháng</h2>
          <p>Đăng nhập để mỗi tối trả lời "vận hôm nay có đúng không". Cuối tháng app tổng kết loại ngày nào hợp với bạn, công cụ bạn đã dùng và ngày đáng chú ý tháng sau.</p>
          <button className="btn block" onClick={() => go('#/dang-nhap')}>Đăng nhập / Đăng ký</button>
        </section>
      </div>
    );

  const onAnswer = async (iso: string, a: Answer | null) => {
    await sendFeedback(iso, a);
    await load(month);
  };

  return (
    <div className="page">
      <div className="tk-nav">
        <button className="glass-btn" aria-label="Tháng trước" disabled={!r?.prev} onClick={() => r?.prev && setMonth(r.prev)}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <h2>{r?.title ?? 'Tổng kết'}</h2>
        <button className="glass-btn" aria-label="Tháng sau" disabled={!r?.next} onClick={() => r?.next && setMonth(r.next)}>
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
      {error && <div className="card error">{error}</div>}
      {!r && !error && <div className="card muted">Đang tổng kết…</div>}
      {r?.needProfile && (
        <section className="card tk-empty">
          <p>Chọn hồ sơ của bạn để tổng kết vận theo tuổi.</p>
          <button className="btn block" onClick={() => go('#/ho-so')}>Đến Hồ sơ</button>
        </section>
      )}
      {r && !r.needProfile && <Report key={r.month} r={r} onAnswer={onAnswer} setMonth={setMonth} />}
    </div>
  );
}
