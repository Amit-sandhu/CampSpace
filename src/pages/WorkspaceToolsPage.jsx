import { Suspense, lazy, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { LayoutGridIcon } from '../apps/focus/components/common/Icons.jsx';
import '../apps/focus/FocusPage.css';
import './WorkspaceToolsPage.css';

const ApiTasksPanel = lazy(() => import('../apps/workspace-tools/ApiTasksPanel.jsx'));
const GitHubExplorer = lazy(() => import('../apps/workspace-tools/GitHubExplorer.jsx'));

function WorkspaceLoading({ label }) {
  return (
    <div className="workspace-loading" role="status" aria-live="polite">
      <span className="workspace-loading__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function WorkspaceTopbar({ user }) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const name = user?.name || 'Student';
  const email = user?.email || 'College Student';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'CS';

  return (
    <header className="workspace-topbar">
      <div className="workspace-topbar__left">
        <h2>Workspace</h2>
        <span className="workspace-topbar__divider" aria-hidden="true">|</span>
        <time>{formattedDate}</time>
      </div>
      <div className="workspace-topbar__profile" title={user?.email || 'College Student'}>
        <span className="workspace-topbar__avatar">{initials}</span>
        <span className="workspace-topbar__user-copy">
          <strong>{name}</strong>
          <small>{email}</small>
        </span>
      </div>
    </header>
  );
}

export default function WorkspaceToolsPage() {
  const { user } = useAuth();

  useEffect(() => {
    // Keep the same global theme classes used by the integrated Focus page.
    document.body.classList.add('mainpage-body');
    const isDark = localStorage.getItem('campspace-theme') === 'dark';
    document.body.classList.toggle('mainpage-body--dark', isDark);

    return () => {
      document.body.classList.remove('mainpage-body', 'mainpage-body--dark');
    };
  }, []);

  return (
    <div className="focus-layout workspace-layout">
      <div className="focus-main workspace-main">
        <WorkspaceTopbar user={user} />

        <main className="focus-page workspace-page">
          <header className="focus-header workspace-header">
            <div className="focus-main-icon workspace-main-icon" aria-hidden="true">
              <LayoutGridIcon />
            </div>
            <div>
              <h1>Workspace</h1>
              <p>Manage your tasks and explore GitHub profiles.</p>
            </div>
          </header>

          <section className="workspace-section" aria-label="Task manager">
            <Suspense fallback={<WorkspaceLoading label="Loading tasks…" />}>
              <ApiTasksPanel />
            </Suspense>
          </section>

          <section className="workspace-section" aria-label="GitHub explorer">
            <Suspense fallback={<WorkspaceLoading label="Loading GitHub Explorer…" />}>
              <GitHubExplorer />
            </Suspense>
          </section>
        </main>
      </div>
    </div>
  );
}
