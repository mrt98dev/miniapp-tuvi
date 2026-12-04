import { useCallback } from 'react';
import type { ContentPart } from '../lib/ai';
import { useAuth } from '../lib/auth';
import { useAiChat } from '../lib/useAiChat';
import { ChatInput, ChatMessages, SuggestChips } from './AiChat';
import { loginHref } from './LoginPage';
import RelatedTools from './RelatedTools';

export interface AiReadingProps {
  toolName: string;
  /** Mã công cụ để backend chọn prompt; mặc định lấy từ URL #/cc/<id>. */
  toolId?: string;
  /** Mã handler backend dùng để tính lại kết quả làm ngữ cảnh (mặc định = toolId). */
  dataKey?: string;
  /** Query của trang (mặc định: query hiện tại trong hash). */
  query?: string;
  /** Dữ liệu thêm gửi kèm handler. */
  extra?: Record<string, unknown>;
  /** Ảnh (data URL) gửi kèm lần luận giải đầu, cho công cụ xem bói qua ảnh. */
  image?: string;
  /** Câu hỏi của người dùng (vd. câu hỏi khi rút Tarot). */
  question?: string;
  ctaLabel?: string;
  suggestions?: string[];
}

const DEFAULT_SUGGEST = ['Điều tôi cần lưu ý nhất là gì?', 'Tóm tắt ngắn gọn giúp tôi', 'Tôi nên làm gì trong thời gian tới?'];

export default function AiReading({
  toolId, dataKey, query, extra, image, question, ctaLabel = 'Nhờ AI luận giải', suggestions = DEFAULT_SUGGEST,
}: AiReadingProps) {
  const { user } = useAuth();
  const getMeta = useCallback(() => {
    const id = toolId ?? window.location.hash.match(/^#\/cc\/([a-z0-9-]+)/)?.[1] ?? 'khac';
    const q = query ?? window.location.hash.split('?')[1] ?? '';
    return { tool: id, key: dataKey ?? id, q, extra };
  }, [toolId, dataKey, query, extra]);
  const { messages, partial, streaming, error, send, stop, reset } = useAiChat(getMeta);

  const start = () => {
    const ask = question
      ? `Câu hỏi của tôi: "${question}". Hãy luận giải kết quả trên để trả lời câu hỏi này.`
      : 'Hãy luận giải chi tiết kết quả trên cho tôi.';
    const content: string | ContentPart[] = image
      ? [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: image } }]
      : ask;
    send(content);
  };

  const started = messages.length > 0 || streaming;

  return (
    <>
    <section className="card ai-reading">
      <h2>✨ AI luận giải</h2>
      {!user ? (
        <div className="ai-cta">
          <p className="small muted">Đăng nhập để AI giải thích ý nghĩa kết quả và trả lời câu hỏi của bạn.</p>
          <a className="btn gold" href={loginHref()}>Đăng nhập để dùng AI</a>
        </div>
      ) : !started ? (
        <div className="ai-cta">
          <p className="small muted">AI đọc kết quả ở trên, giải thích ý nghĩa và trả lời câu hỏi của bạn.</p>
          <button className="btn gold" onClick={start}>{ctaLabel}</button>
          {error && <p className="error small">{error}</p>}
        </div>
      ) : (
        <>
          <ChatMessages messages={messages} partial={partial} streaming={streaming} hideFirst />
          {error && <p className="error small">{error}</p>}
          {!streaming && messages.length > 1 && <SuggestChips items={suggestions} onPick={send} />}
          <ChatInput onSend={send} disabled={streaming} streaming={streaming} onStop={stop} />
          {!streaming && messages.length > 1 && (
            <button className="link-btn small" style={{ marginTop: 8 }} onClick={reset}>Luận giải lại</button>
          )}
        </>
      )}
    </section>
    <RelatedTools toolId={toolId} />
    </>
  );
}
