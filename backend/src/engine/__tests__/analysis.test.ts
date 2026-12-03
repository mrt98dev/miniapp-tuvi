import { describe, expect, it } from 'vitest';
import { buildChart } from '../chart';
import { analyze } from '../analysis';
import { AUX_STARS, MAIN_STARS } from '../../data/interpret';

describe('Luận giải trên lá số ngẫu nhiên', () => {
  it('không lỗi, không có chuỗi undefined, mọi sao đều có nghĩa', () => {
    let seed = 42;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    for (let k = 0; k < 2000; k++) {
      const chart = buildChart({
        calendar: 'solar', year: 1920 + rnd(110), month: 1 + rnd(12), day: 1 + rnd(28),
        hour: rnd(24), minute: rnd(60), gender: rnd(2) ? 'nam' : 'nu', viewYear: 2026,
      });
      const r = analyze(chart);
      const text = JSON.stringify(r);
      expect(text).not.toMatch(/undefined|NaN/);
      for (const p of chart.palaces) {
        for (const s of p.chinhTinh) expect(MAIN_STARS[s.name], s.name).toBeTruthy();
        for (const s of [...p.catTinh, ...p.hungTinh]) expect(AUX_STARS[s.name], s.name).toBeTruthy();
        expect(p.truongSinh).toBeTruthy();
      }
      expect(chart.palaces.filter((p) => p.tuan).length).toBe(2);
      expect(chart.palaces.filter((p) => p.triet).length).toBe(2);
      expect(new Set(chart.palaces.map((p) => p.name)).size).toBe(12);
    }
  });
});
