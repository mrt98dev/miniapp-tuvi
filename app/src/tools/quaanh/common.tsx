import type { ReactNode } from 'react';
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

export interface KnowledgeItem {
  title: string;
  sub?: string;
  body: string[];
}

export function Knowledge({ title, items, children }: { title: string; items: KnowledgeItem[]; children?: ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
      {items.map((k) => (
        <details key={k.title} className="acc">
          <summary>
            <span className="t">{k.title}</span>
            {k.sub && <span className="s">{k.sub}</span>}
          </summary>
          <div className="body reading small">
            {k.body.map((p) => <p key={p}>{p}</p>)}
          </div>
        </details>
      ))}
    </section>
  );
}

export function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button type="button" role="radio" aria-checked={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}
