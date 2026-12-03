import { Component, useEffect, useState, type ReactNode } from 'react';
import type { BirthInput } from '@be/engine/chart';
import { GIO_RANGES, CHI } from '../lib/labels';
import { decodeInput, encodeInput, loadLastInput, saveLastInput } from '../lib/params';
import { useTool } from '../lib/useTool';
import ToolStatus from './ToolStatus';
import { getActiveProfile, profileToBirthInput } from '../lib/profiles';
import { go } from '../lib/nav';
import { findTool } from '../tools/registry';
import PersonForm, { type PersonFormOptions } from './PersonForm';
import ProfilePicker from './ProfilePicker';
import AiReading from './AiReading';
import ToolIcon from './ToolIcon';

/** Đọc query string sau dấu ? trong hash (#/cc/<id>?a=1). */
export function useHashQuery(): URLSearchParams {
  const read = () => new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  const [q, setQ] = useState(read);
  useEffect(() => {
    const on = () => setQ(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return q;
}

/** Đổi query string của trang hiện tại (giữ nguyên đường dẫn). */
export function setHashQuery(params: URLSearchParams | Record<string, string>) {
  const path = window.location.hash.split('?')[0] || '#/';
  const qs = params instanceof URLSearchParams ? params.toString() : new URLSearchParams(params).toString();
  go(qs ? `${path}?${qs}` : path);
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) return <div className="card error" role="alert">Không tính được: {this.state.error.message}</div>;
    return this.props.children;
  }
}

function summary(i: BirthInput): string {
  const d = `${i.day}/${i.month}${i.leapMonth ? ' nhuận' : ''}/${i.year}${i.calendar === 'lunar' ? ' (âm lịch)' : ''}`;
  const h =
    i.hour !== undefined
      ? `, ${String(i.hour).padStart(2, '0')}:${String(i.minute ?? 0).padStart(2, '0')}`
      : i.hourChi !== undefined && i.hourChi >= 0
        ? `, giờ ${CHI[i.hourChi]} (${GIO_RANGES[i.hourChi]})`
        : '';
  return `${i.name ? i.name + ' · ' : ''}${i.gender === 'nam' ? 'Nam' : 'Nữ'} · ${d}${h}`;
}

/**
 * Khung chung cho công cụ cần ngày sinh: hiện form khi chưa có dữ liệu,
 * lưu dữ liệu vào URL (để chia sẻ), gửi query cho backend tính (POST /api/tool/<dataKey>)
 * rồi gọi children(data, input) để hiện kết quả.
 */
export default function ToolShell<T = unknown>({
  toolId,
  dataKey,
  extra,
  options,
  intro,
  submitLabel,
  ai = true,
  aiSuggest,
  children,
}: {
  toolId: string;
  /** Mã handler ở backend (mặc định = toolId). */
  dataKey?: string;
  /** Dữ liệu thêm gửi kèm cho handler. */
  extra?: Record<string, unknown>;
  options?: PersonFormOptions;
  intro?: ReactNode;
  submitLabel?: string;
  /** Hiện khung AI luận giải dưới kết quả (backend tự tính lại kết quả làm ngữ cảnh). */
  ai?: boolean;
  aiSuggest?: string[];
  children: (data: T, input: BirthInput) => ReactNode;
}) {
  const q = useHashQuery();
  const input = q.get('d') ? decodeInput(q.toString()) : null;
  const [editing, setEditing] = useState(false);
  const [picked, setPicked] = useState<{ input: BirthInput; id: string } | null>(null);
  const tool = findTool(toolId);
  const key = dataKey ?? toolId;
  const res = useTool<T>(key, q, { skip: !input || editing, extra });

  if (!input || editing) {
    const saved = input ?? loadLastInput();
    const activeProfile = getActiveProfile();
    const initial = picked?.input ?? saved ?? (activeProfile ? profileToBirthInput(activeProfile) : null);

    return (
      <div className="page">
        {tool && (
          <div className="tool-intro">
            <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
            <div>
              <strong>{tool.title}</strong>
              <div className="muted small">{tool.desc}</div>
            </div>
          </div>
        )}
        {intro}
        <ProfilePicker selectedId={picked?.id} onPick={(i, p) => setPicked({ input: i, id: p.id })} />
        <PersonForm
          key={picked?.id ?? 'form'}
          initial={initial}
          options={options}
          submitLabel={submitLabel}
          onSubmit={(i) => {
            setEditing(false);
            saveLastInput(i);
            setHashQuery(new URLSearchParams(encodeInput(i)));
          }}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="input-bar">
        <span className="small">{summary(input)}</span>
        <button className="btn ghost small" style={{ padding: '4px 12px' }} onClick={() => setEditing(true)}>
          Sửa
        </button>
      </div>
      <div className="result-stack">
        {res.data !== undefined ? (
          <Boundary key={q.toString()}>{children(res.data, input)}</Boundary>
        ) : (
          <ToolStatus loading={res.loading} error={res.error} />
        )}
      </div>
      {ai && tool && res.data !== undefined && (
        <AiReading key={q.toString()} toolName={tool.title} toolId={toolId} dataKey={key} query={q.toString()} extra={extra} suggestions={aiSuggest} />
      )}
    </div>
  );
}

export { Boundary };
