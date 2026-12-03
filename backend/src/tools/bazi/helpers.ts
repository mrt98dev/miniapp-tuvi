// Hàm/hook dùng chung (tách khỏi parts.tsx để giữ fast refresh).
import type { Hanh } from '../../engine/constants';
import { groupHanh, type BaziChart, type GodGroup, type GodRole } from './engine';

export function verdictLabel(score: number): string {
  if (score >= 70) return 'Thuận lợi';
  if (score >= 56) return 'Khá';
  if (score >= 45) return 'Bình hòa';
  if (score >= 32) return 'Cần thận trọng';
  return 'Nhiều thử thách';
}

export function roleHanh(chart: BaziChart, r: GodRole): Hanh {
  const g = chart.gods;
  return r === 'dụng' ? g.dung : r === 'hỷ' ? g.hy : r === 'kỵ' ? g.ky : r === 'cừu' ? g.cuu : g.nhan;
}

export function groupNameOf(chart: BaziChart, h: Hanh): GodGroup {
  const g = groupHanh(chart.dayMaster.hanh);
  return (Object.keys(g) as GodGroup[]).find((k) => g[k] === h)!;
}
