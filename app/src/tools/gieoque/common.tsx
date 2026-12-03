import { fetchTool } from '../../lib/useTool';
import { findTool } from '../registry';
import ToolIcon from '../../components/ToolIcon';

export function ToolIntro({ id }: { id: string }) {
  const tool = findTool(id);
  if (!tool) return null;
  return (
    <div className="tool-intro">
      <span className="f-icon" aria-hidden><ToolIcon name={tool.icon} /></span>
      <div>
        <strong>{tool.title}</strong>
        <div className="muted small">{tool.desc}</div>
      </div>
    </div>
  );
}

/** URL đã có seed (?s=) chưa — có thì hiện kết quả (backend rút quẻ theo seed). */
export const hasSeed = (q: URLSearchParams) => /^\d+$/.test(q.get('s') ?? '');

/** Xin backend một seed mới để đặt vào URL (chia sẻ được). */
export async function newSeedFromBackend(toolId: 'xin-xam' | 'boi-bai-tay' | 'boi-kieu'): Promise<number> {
  const r = await fetchTool<{ seed: number }>(`${toolId}.seed`);
  return r.seed;
}
