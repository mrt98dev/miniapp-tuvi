// Danh mục công cụ do backend quản lý (GET /api/catalog). Client chỉ giữ bản tải về để hiển thị.
import type { ToolDef, ToolGroup } from '@be/catalog';
import { api } from '../lib/api';

export type { ToolDef, ToolGroup };

/** Được điền tại chỗ bởi loadCatalog() trước khi ứng dụng hiển thị. */
export const GROUPS: ToolGroup[] = [];
export const TOOLS: ToolDef[] = [];

let pending: Promise<void> | null = null;

export function loadCatalog(): Promise<void> {
  if (TOOLS.length) return Promise.resolve();
  pending ??= api<{ groups: ToolGroup[]; tools: ToolDef[] }>('/api/catalog')
    .then((r) => {
      GROUPS.splice(0, GROUPS.length, ...r.groups);
      TOOLS.splice(0, TOOLS.length, ...r.tools);
    })
    .finally(() => (pending = null));
  return pending;
}

export const toolHref = (t: ToolDef) => t.href ?? `#/cc/${t.id}`;
export const findTool = (id: string) => TOOLS.find((t) => t.id === id);
export const findGroup = (id: string) => GROUPS.find((g) => g.id === id);
