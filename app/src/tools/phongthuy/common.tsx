import type { Hanh } from '../../lib/labels';
import { findTool } from '../registry';
import ToolIcon from '../../components/ToolIcon';

export function ToolIntro({ id }: { id: string }) {
  const t = findTool(id);
  if (!t) return null;
  return (
    <div className="tool-intro">
      <span className="f-icon" aria-hidden><ToolIcon name={t.icon} /></span>
      <div>
        <strong>{t.title}</strong>
        <div className="muted small">{t.desc}</div>
      </div>
    </div>
  );
}

const YEARS = Array.from({ length: 2025 - 1930 + 1 }, (_, i) => 2025 - i);

export function YearField({ value, onChange, label = 'Năm sinh âm lịch (để xét hợp mệnh)' }: {
  value: number | undefined;
  onChange: (y: number | undefined) => void;
  label?: string;
}) {
  return (
    <div className="field">
      <label htmlFor="pt-year">{label}</label>
      <select id="pt-year" className="select" value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}>
        <option value="">Không xét</option>
        {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}

export function HanhTag({ h }: { h: Hanh }) {
  return <span className={`pt-hanh h-${h}`}>{h}</span>;
}

export function ScoreBadge({ score, verdict, tone }: { score: number; verdict: string; tone: string }) {
  return (
    <div className={`pt-score ${tone}`}>
      <span className="pt-score-num">{score}<small>/10</small></span>
      <span className="pt-score-label">{verdict}</span>
    </div>
  );
}
