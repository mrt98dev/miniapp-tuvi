import { go } from '../lib/nav';
import { GROUPS, findGroup, listedTools, toolHref, type ToolDef } from '../tools/registry';
import { ChevronRight } from 'lucide-react';
import ToolIcon from './ToolIcon';

export function ToolCard({ t }: { t: ToolDef }) {
  return (
    <button className={'feature' + (t.ready ? '' : ' soon')} onClick={() => go(toolHref(t))}>
      <span className="f-icon" aria-hidden><ToolIcon name={t.icon} /></span>
      <strong>
        {t.title} {t.hot && <span className="badge hot">HOT</span>}
        {t.ai && <span className="badge ai">AI</span>}
        {!t.ready && <span className="badge">Sắp có</span>}
      </strong>
      <span>{t.desc}</span>
    </button>
  );
}

/** Lưới các nhóm công cụ. */
export function GroupGrid() {
  return (
    <div className="group-grid">
      {GROUPS.map((g) => {
        const list = listedTools().filter((t) => t.group === g.id);
        const ready = list.filter((t) => t.ready).length;
        return (
          <button key={g.id} className="group-card" onClick={() => go(`#/nhom/${g.id}`)}>
            <span className="g-icon" aria-hidden><ToolIcon name={g.icon} /></span>
            <span className="g-body">
              <strong>{g.title}</strong>
              <span className="muted small">{g.desc}</span>
              <span className="g-count">
                {list.length} công cụ{ready ? ` · ${ready === list.length ? 'đã mở đủ' : `${ready} đã mở`}` : ''}
              </span>
            </span>
            <ChevronRight className="g-arrow" size={20} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

export function CatalogPage() {
  return (
    <div className="page">
      <p className="muted" style={{ margin: 0 }}>
        {listedTools().length} công cụ chia theo {GROUPS.length} nhóm. Chạm vào một nhóm để xem các công cụ bên trong.
      </p>
      <GroupGrid />
    </div>
  );
}

export function GroupPage({ id }: { id: string }) {
  const g = findGroup(id);
  if (!g) return <div className="page"><div className="card error">Không tìm thấy nhóm công cụ.</div></div>;
  const list = listedTools().filter((t) => t.group === id);
  return (
    <div className="page">
      <div className="tool-intro">
        <span className="f-icon" aria-hidden><ToolIcon name={g.icon} /></span>
        <div>
          <strong>{g.title}</strong>
          <div className="muted small">{g.desc} · {list.length} công cụ</div>
        </div>
      </div>
      <div className="feature-grid">
        {list.map((t) => <ToolCard key={t.id} t={t} />)}
      </div>
      <h2 style={{ fontSize: 16, margin: '8px 0 0' }}>Nhóm khác</h2>
      <div className="chips">
        {GROUPS.filter((x) => x.id !== id).map((x) => (
          <button key={x.id} className="chip" onClick={() => go(`#/nhom/${x.id}`)}><ToolIcon name={x.icon} size={15} /> {x.title}</button>
        ))}
      </div>
    </div>
  );
}

export function ComingSoon({ t }: { t: ToolDef }) {
  const g = findGroup(t.group);
  return (
    <div className="page">
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="soon-icon"><ToolIcon name={t.icon} size={40} /></div>
        <h2>{t.title}</h2>
        <p className="muted">{t.desc}</p>
        <p>Công cụ này đang được xây dựng và sẽ sớm ra mắt.</p>
        <button className="btn" onClick={() => go(`#/nhom/${t.group}`)}>Xem các công cụ khác trong nhóm {g?.title}</button>
      </div>
    </div>
  );
}
