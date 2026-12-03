import { Suspense, lazy, useEffect, useState } from 'react';
import { ChevronLeft, House, LayoutGrid, Settings2, Sparkles, UserRound, type LucideIcon } from 'lucide-react';
import Home from './components/Home';
import BirthForm from './components/BirthForm';
import ChartPage from './components/ChartPage';
import ProfilePage from './components/ProfilePage';
import AskAi from './components/AskAi';
import LoginPage from './components/LoginPage';
import { useAuth } from './lib/auth';
import { CatalogPage, ComingSoon, GroupPage } from './components/Catalog';
import { Boundary } from './components/ToolShell';
import { decodeInput } from './lib/params';
import { go } from './lib/nav';
import { findGroup, findTool } from './tools/registry';
import { TOOL_COMPONENTS } from './tools';

const AdminPage = lazy(() => import('./components/admin/AdminPage'));

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  useEffect(() => {
    let lastPath = (window.location.hash || '#/').split('?')[0];
    const on = () => {
      const h = window.location.hash || '#/';
      setHash(h);
      const path = h.split('?')[0];
      if (path !== lastPath) window.scrollTo(0, 0);
      lastPath = path;
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();
  const [path, qs = ''] = hash.slice(1).split('?');
  const seg = path.split('/').filter(Boolean); // ['cc', 'bat-tu']
  const { user } = useAuth();
  const tabs = user?.role === 'admin' ? [...TABS, ADMIN_TAB] : TABS;
  const isTab = tabs.some(([p]) => p === (path || '/'));

  let body: React.ReactNode;
  let title = 'Tử Vi Mini';
  let back: string | null = null;

  if (path === '/dang-nhap') {
    title = 'Tài khoản';
    back = '#/ho-so';
    body = <LoginPage />;
  } else if (path === '/quan-tri') {
    title = 'Quản trị';
    body = (
      <Boundary>
        <Suspense fallback={<div className="page"><div className="card muted">Đang tải…</div></div>}>
          <AdminPage />
        </Suspense>
      </Boundary>
    );
  } else if (path === '/hoi-ai') {
    title = 'Hỏi AI';
    body = <AskAi />;
  } else if (path === '/ho-so') {
    title = 'Hồ sơ';
    body = <ProfilePage />;
  } else if (path === '/tu-vi') {
    title = 'Lập lá số Tử Vi';
    back = '#/nhom/tu-vi';
    body = <BirthForm initial={decodeInput(qs)} />;
  } else if (path === '/la-so') {
    const input = decodeInput(qs);
    title = 'Lá số Tử Vi';
    back = '#/tu-vi?' + qs;
    body = input ? <ChartPage input={input} qs={qs} /> : <div className="page"><div className="card error">Link lá số không hợp lệ.</div></div>;
  } else if (path === '/cong-cu') {
    title = 'Tất cả công cụ';
    body = <CatalogPage />;
  } else if (seg[0] === 'nhom') {
    title = findGroup(seg[1])?.title ?? 'Công cụ';
    back = '#/cong-cu';
    body = <GroupPage id={seg[1]} />;
  } else if (seg[0] === 'cc') {
    const tool = findTool(seg[1]);
    title = tool?.title ?? 'Công cụ';
    back = tool ? `#/nhom/${tool.group}` : '#/cong-cu';
    const Comp = TOOL_COMPONENTS[seg[1]];
    body = !tool ? (
      <div className="page"><div className="card error">Không tìm thấy công cụ.</div></div>
    ) : Comp ? (
      <Boundary key={seg[1]}>
        <Suspense fallback={<div className="page"><div className="card muted">Đang tải…</div></div>}>
          <Comp />
        </Suspense>
      </Boundary>
    ) : (
      <ComingSoon t={tool} />
    );
  } else {
    body = <Home />;
  }

  return (
    <div className={'app' + (isTab ? ' has-tabbar' : '')}>
      <header className={'topbar' + (isTab ? ' is-root' : '')}>
        <div className="tb-side">
          {back && (
            <button className="glass-btn" aria-label="Quay lại" onClick={() => go(back!)}>
              <ChevronLeft size={22} strokeWidth={2.2} aria-hidden />
            </button>
          )}
        </div>
        <h1>{title}</h1>
        <div className="tb-side end">
          {!isTab && (
            <button className="glass-btn" aria-label="Trang chủ" onClick={() => go('#/')}>
              <House size={19} strokeWidth={2} aria-hidden />
            </button>
          )}
        </div>
      </header>
      {body}
      {isTab && <TabBar tabs={tabs} path={path || '/'} />}
    </div>
  );
}

type Tab = readonly [path: string, icon: LucideIcon, label: string];
const TABS: Tab[] = [
  ['/', House, 'Trang chủ'],
  ['/cong-cu', LayoutGrid, 'Công cụ'],
  ['/hoi-ai', Sparkles, 'Hỏi AI'],
  ['/ho-so', UserRound, 'Hồ sơ'],
];
/** Chỉ tài khoản quản trị mới thấy. */
const ADMIN_TAB: Tab = ['/quan-tri', Settings2, 'Quản trị'];

function TabBar({ tabs, path }: { tabs: Tab[]; path: string }) {
  const active = Math.max(0, tabs.findIndex(([p]) => p === path));
  return (
    <nav className="tabbar" aria-label="Điều hướng chính" style={{ '--n': tabs.length, '--i': active } as React.CSSProperties}>
      <span className="tb-lens" aria-hidden />
      {tabs.map(([p, Icon, label]) => (
        <button key={p} className={p === path ? 'on' : ''} aria-current={p === path ? 'page' : undefined} onClick={() => go('#' + p)}>
          <Icon className="tb-icon" size={22} strokeWidth={p === path ? 2.3 : 1.8} aria-hidden />
          <span className="tb-label">{label}</span>
        </button>
      ))}
    </nav>
  );
}
