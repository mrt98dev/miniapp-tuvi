// Danh mục công cụ do backend quản lý (GET /api/catalog). Client chỉ giữ bản tải về để hiển thị.
import type { ToolDef, ToolGroup } from '@be/catalog';
import type { RelatedTool } from '@be/related';
import { api } from '../lib/api';

export type { ToolDef, ToolGroup };

/** Được điền tại chỗ bởi loadCatalog() trước khi ứng dụng hiển thị. */
export const GROUPS: ToolGroup[] = [];
export const TOOLS: ToolDef[] = [];
/** Công cụ gợi ý mặc định ở trang chủ (khi chưa đăng nhập / chưa có lượt dùng). */
export const HOME_DEFAULT: string[] = [];
/** Gợi ý "Xem thêm" theo công cụ (backend chọn sẵn). */
export const RELATED: Record<string, RelatedTool[]> = {};

let pending: Promise<void> | null = null;

export function loadCatalog(): Promise<void> {
  if (TOOLS.length) return Promise.resolve();
  pending ??= api<{ groups: ToolGroup[]; tools: ToolDef[]; homeDefault: string[]; related?: Record<string, RelatedTool[]> }>('/api/catalog')
    .then((r) => {
      GROUPS.splice(0, GROUPS.length, ...r.groups);
      TOOLS.splice(0, TOOLS.length, ...r.tools);
      HOME_DEFAULT.splice(0, HOME_DEFAULT.length, ...r.homeDefault);
      Object.assign(RELATED, r.related ?? {});
    })
    .finally(() => (pending = null));
  return pending;
}

/** Công cụ hiện trong danh mục (bỏ các công cụ con đã gộp vào công cụ khác). */
export const listedTools = () => TOOLS.filter((t) => !t.hidden);

export const toolHref = (t: ToolDef) => t.href ?? `#/cc/${t.id}`;
export const findTool = (id: string) => TOOLS.find((t) => t.id === id);
export const findGroup = (id: string) => GROUPS.find((g) => g.id === id);
