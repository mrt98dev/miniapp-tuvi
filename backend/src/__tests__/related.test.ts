import { describe, expect, it } from 'vitest';
import { TOOLS } from '../catalog';
import { RELATED, RELATED_SOURCE } from '../related';

const byId = new Map(TOOLS.map((t) => [t.id, t]));

describe('gợi ý "Xem thêm"', () => {
  it('mọi mã trong bảng gốc đều có thật và không tự gợi ý chính nó', () => {
    for (const [id, list] of Object.entries(RELATED_SOURCE)) {
      expect(byId.has(id), id).toBe(true);
      for (const [rid, hook] of list) {
        expect(byId.has(rid), `${id} → ${rid}`).toBe(true);
        expect(rid).not.toBe(id);
        expect(hook.length).toBeGreaterThan(5);
      }
      expect(new Set(list.map((r) => r[0])).size, id).toBe(list.length);
    }
  });

  it('mọi công cụ đang hiện đều có ít nhất 2 gợi ý tới công cụ đang mở', () => {
    for (const t of TOOLS.filter((x) => !x.hidden && x.ready)) {
      expect(RELATED[t.id]?.length ?? 0, t.id).toBeGreaterThanOrEqual(2);
      for (const r of RELATED[t.id]) expect(byId.get(r.id)?.hidden, r.id).toBeFalsy();
    }
  });

  it('công cụ con đã gộp dùng gợi ý của công cụ cha', () => {
    expect(RELATED['tu-vi-tuan']?.map((r) => r.id)).toEqual(RELATED['tu-vi-hang-ngay'].map((r) => r.id));
  });
});
