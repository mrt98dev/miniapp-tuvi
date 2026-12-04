// "Xem thêm cho bạn" ở cuối màn kết quả: gợi ý 3 công cụ liên quan (backend chọn sẵn trong /api/catalog).
import { ChevronRight } from 'lucide-react';
import { go } from '../lib/nav';
import { findTool, RELATED, toolHref } from '../tools/registry';
import ToolIcon from './ToolIcon';

/** Mã công cụ đang mở, lấy từ địa chỉ #/cc/<id>. */
export const currentToolId = () => window.location.hash.match(/^#\/cc\/([a-z0-9-]+)/)?.[1];

export default function RelatedTools({ toolId }: { toolId?: string }) {
  const id = toolId ?? currentToolId();
  const list = (id ? RELATED[id] ?? [] : [])
    .map((r) => ({ ...r, def: findTool(r.id) }))
    .filter((r) => r.def);
  if (!list.length) return null;
  return (
    <section className="related no-print" aria-labelledby="related-title">
      <h2 id="related-title" className="related-title">Xem thêm cho bạn</h2>
      <div className="related-list">
        {list.map(({ id: rid, hook, def }) => (
          <button key={rid} type="button" className="related-item" onClick={() => go(toolHref(def!))}>
            <span className="related-icon" aria-hidden><ToolIcon name={def!.icon} size={20} /></span>
            <span className="related-text">
              <b>{def!.title}</b>
              <small>{hook}</small>
            </span>
            <ChevronRight size={18} aria-hidden className="related-go" />
          </button>
        ))}
      </div>
    </section>
  );
}
