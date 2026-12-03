import { useCallback, useEffect, useRef, useState } from 'react';
import { chat, NeedLogin, type AiMeta, type ChatMessage, type ContentPart } from './ai';
import { api, getToken } from './api';

/** Lưu cuộc hỏi vào tài khoản (không lưu ảnh). */
function persist(saved: boolean | undefined, msgs: ChatMessage[]) {
  if (!saved || !getToken()) return;
  const slim = msgs.map((m) => (typeof m.content === 'string' ? m : { ...m, content: m.content.filter((p) => p.type === 'text') }));
  api('/api/me/chat', { method: 'PUT', body: { messages: slim } }).catch(() => undefined);
}

/**
 * Hội thoại với AI qua backend (cần đăng nhập): backend tự tính ngữ cảnh, trả lời dạng stream.
 * saved: lưu/khôi phục cuộc hỏi từ tài khoản (trang Hỏi AI).
 */
export function useAiChat(getMeta: () => AiMeta, saved?: boolean) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partial, setPartial] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const [needLogin, setNeedLogin] = useState(false);
  const [loaded, setLoaded] = useState(!saved || !getToken());

  useEffect(() => {
    if (!saved || !getToken()) return;
    let live = true;
    api<{ messages: ChatMessage[] }>('/api/me/chat')
      .then((r) => {
        // Không ghi đè nếu người dùng đã bắt đầu hỏi trong lúc chờ.
        if (live && msgsRef.current.length === 0) setMessages(r.messages);
      })
      .catch(() => undefined)
      .finally(() => live && setLoaded(true));
    return () => {
      live = false;
    };
  }, [saved]);
  const abortRef = useRef<AbortController | null>(null);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;

  const send = useCallback(
    async (content: string | ContentPart[]) => {
      if (abortRef.current) return;
      const history = [...msgsRef.current, { role: 'user' as const, content }];
      setMessages(history);
      setError('');
      setNeedLogin(false);
      setPartial('');
      setStreaming(true);
      const abort = new AbortController();
      abortRef.current = abort;
      let full = '';
      try {
        const result = await chat(getMeta(), history, {
          signal: abort.signal,
          onToken(t) {
            full += t;
            setPartial(full);
          },
        });
        const next = [...history, { role: 'assistant' as const, content: full || result }];
        setMessages(next);
        persist(saved, next);
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          if (full) {
            const next = [...history, { role: 'assistant' as const, content: full }];
            setMessages(next);
            persist(saved, next);
          }
        } else {
          if (err instanceof NeedLogin) setNeedLogin(true);
          setError((err as Error).message);
          setMessages(history.slice(0, -1));
        }
      } finally {
        setPartial('');
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [getMeta, saved],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => {
    abortRef.current?.abort();
    msgsRef.current = [];
    setMessages([]);
    setError('');
    persist(saved, []);
  }, [saved]);

  return { messages, partial, streaming, error, needLogin, loaded, send, stop, reset };
}
