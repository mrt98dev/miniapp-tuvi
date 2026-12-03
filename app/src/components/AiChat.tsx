import { useEffect, useRef, useState } from 'react';
import { textOf, type ChatMessage } from '../lib/ai';

export function md(text: string): string {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/^#{1,4} (.+)$/gm, '<h4>$1</h4>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/^\s*(?:[-*•]|\d+\.) (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/<\/ul>\s*<ul>/g, '')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>').replace(/$/, '</p>')
    .replace(/<p>(<br>)*<\/p>/g, '')
    .replace(/<br>\s*(<\/?(ul|li|h4)>)/g, '$1')
    .replace(/(<\/?(ul|h4)>)\s*<br>/g, '$1');
}

const hasImage = (m: ChatMessage) => typeof m.content !== 'string' && m.content.some((p) => p.type === 'image_url');

/** Danh sách tin nhắn; hideFirst ẩn câu lệnh tự động đầu tiên. */
export function ChatMessages({
  messages, partial, streaming, hideFirst = false,
}: { messages: ChatMessage[]; partial: string; streaming: boolean; hideFirst?: boolean }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (streaming) bottomRef.current?.scrollIntoView({ block: 'nearest' });
  }, [partial, streaming, messages.length]);

  return (
    <div className="ai-messages">
      {messages.map((m, i) =>
        m.role === 'user' ? (
          hideFirst && i === 0 ? null : (
            <div key={i} className="ai-q">
              {hasImage(m) && <span className="badge">📷 Ảnh</span>} {textOf(m.content)}
            </div>
          )
        ) : m.role === 'assistant' ? (
          <div key={i} className="ai-a reading" dangerouslySetInnerHTML={{ __html: md(textOf(m.content)) }} />
        ) : null,
      )}
      {streaming && partial && <div className="ai-a reading" dangerouslySetInnerHTML={{ __html: md(partial) }} />}
      {streaming && !partial && (
        <div className="ai-loading">
          <span className="dot-pulse" /> Đang luận giải…
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

export function ChatInput({
  onSend, disabled, placeholder = 'Hỏi thêm về kết quả…', streaming, onStop,
}: { onSend: (q: string) => void; disabled?: boolean; placeholder?: string; streaming?: boolean; onStop?: () => void }) {
  const [q, setQ] = useState('');
  return (
    <form
      className="ai-input"
      onSubmit={(e) => {
        e.preventDefault();
        const t = q.trim();
        if (!t || disabled) return;
        onSend(t);
        setQ('');
      }}
    >
      <input className="input" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="send" />
      {streaming ? (
        <button className="btn ghost" type="button" onClick={onStop}>Dừng</button>
      ) : (
        <button className="btn" type="submit" disabled={disabled || !q.trim()}>Gửi</button>
      )}
    </form>
  );
}

export function SuggestChips({ items, onPick, disabled }: { items: string[]; onPick: (q: string) => void; disabled?: boolean }) {
  if (!items.length) return null;
  return (
    <div className="ai-suggest">
      {items.map((s) => (
        <button key={s} type="button" className="chip" disabled={disabled} onClick={() => onPick(s)}>{s}</button>
      ))}
    </div>
  );
}
