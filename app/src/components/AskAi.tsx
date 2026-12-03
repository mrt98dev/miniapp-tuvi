import { useCallback, useEffect, useRef, useState } from 'react';
import { getActiveProfile, listProfiles } from '../lib/profiles';
import { useAuth } from '../lib/auth';
import { loginHref } from './LoginPage';
import { useAiChat } from '../lib/useAiChat';
import { go } from '../lib/nav';
import { ChatInput, ChatMessages, SuggestChips } from './AiChat';
import { useHashQuery } from './ToolShell';

export const SAMPLE_QUESTIONS = [
  'Hôm nay tôi có thuận lợi không?',
  'Năm nay sự nghiệp của tôi thế nào?',
  'Tháng này có nên đầu tư, mua bán lớn không?',
  'Tôi hợp với người tuổi gì?',
  'Màu sắc và con số may mắn của tôi?',
  'Tuần này ngày nào tốt để ký hợp đồng?',
];

export default function AskAi() {
  const q = useHashQuery();
  const active = getActiveProfile();
  const family = listProfiles().filter((p) => p.id !== active?.id);
  const [withFamily, setWithFamily] = useState(false);

  const { user, ready } = useAuth();
  // Backend dùng hồ sơ trong tài khoản để làm ngữ cảnh.
  const getMeta = useCallback(() => ({ tool: 'hoi-ai', withFamily }), [withFamily]);
  const { messages, partial, streaming, error, loaded, send, stop, reset } = useAiChat(getMeta, true);

  const sentRef = useRef(false);
  const initial = q.get('q');
  useEffect(() => {
    if (initial && user && loaded && !sentRef.current) {
      sentRef.current = true;
      if (messages.length) reset();
      send(initial);
      go('#/hoi-ai');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, user, loaded]);

  if (ready && !user) {
    return (
      <div className="page ask-page">
        <section className="ask-empty">
          <div className="ask-orb" aria-hidden>✨</div>
          <h2>Hỏi AI về vận mệnh của bạn</h2>
          <p className="small muted">Đăng nhập để AI trả lời theo hồ sơ ngày sinh của bạn và người thân, lưu lại cuộc hỏi trên mọi thiết bị.</p>
          {initial && <p className="small">Câu hỏi của bạn: “{initial}”</p>}
          <a className="btn gold" href={loginHref()}>Đăng nhập</a>
          <a className="link-btn small" href={loginHref('register')}>Chưa có tài khoản? Đăng ký</a>
        </section>
      </div>
    );
  }

  const empty = messages.length === 0 && !streaming;

  return (
    <div className="page ask-page">
      <div className="ask-who card">
        {active ? (
          <span className="small">
            AI trả lời theo hồ sơ <strong>{active.name}</strong> ({active.day}/{active.month}/{active.year}).{' '}
            <button className="link-btn small" onClick={() => go('#/ho-so')}>Đổi</button>
          </span>
        ) : (
          <span className="small">
            Chưa có hồ sơ — AI sẽ trả lời chung.{' '}
            <button className="link-btn small" onClick={() => go('#/ho-so')}>Thêm ngày sinh</button>
          </span>
        )}
        {family.length > 0 && (
          <label className="check small">
            <input type="checkbox" checked={withFamily} onChange={(e) => setWithFamily(e.target.checked)} /> Kèm hồ sơ người thân ({family.length})
          </label>
        )}
      </div>

      {empty ? (
        <section className="ask-empty">
          <div className="ask-orb" aria-hidden>✨</div>
          <h2>Bạn muốn hỏi gì?</h2>
          <p className="small muted">Hỏi bằng lời của bạn — AI kết hợp tử vi, bát tự, thần số học, xem ngày để trả lời.</p>
          <SuggestChips items={SAMPLE_QUESTIONS} onPick={send} />
          {error && <p className="error small">{error}</p>}
        </section>
      ) : (
        <section className="card ask-thread">
          <ChatMessages messages={messages} partial={partial} streaming={streaming} />
          {error && <p className="error small">{error}</p>}
          {!streaming && (
            <button className="link-btn small" onClick={reset}>+ Cuộc hỏi mới</button>
          )}
        </section>
      )}

      <div className="ask-bar">
        <ChatInput onSend={send} disabled={streaming} streaming={streaming} onStop={stop} placeholder="Nhập câu hỏi của bạn…" />
      </div>
      <p className="footer-note">Câu trả lời của AI mang tính tham khảo, chiêm nghiệm.</p>
    </div>
  );
}
