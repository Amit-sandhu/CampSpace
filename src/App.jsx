/*
 * BEGINNER GUIDE: src/App.jsx
 * This React file defines the App component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */

<<<<<<< HEAD
import { Suspense, lazy, useEffect } from 'react';
=======
import { useEffect } from 'react';
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
import { Provider } from 'react-redux';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

<<<<<<< HEAD
// CODE SPLITTING & LAZY LOADING: each route chunk loads only when visited.
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const WorkspacePage = lazy(() => import('./pages/WorkspacePage.jsx'));
const WorkspaceToolsPage = lazy(() => import('./pages/WorkspaceToolsPage.jsx'));
const WorkspaceToolPage = lazy(() => import('./pages/WorkspaceToolPage.jsx'));
const FocusApp = lazy(() => import('./apps/focus/FocusApp.jsx'));
const FeeSyllabusPage = lazy(
  () => import('./fee-syllabus/FeeSyllabusPage.jsx'),
);
const SyllabusTopic = lazy(() =>
  import('./fee-syllabus/FeeSyllabusPage.jsx').then((mod) => ({
    default: mod.SyllabusTopic,
  })),
);
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
=======
import LoginPage from './pages/LoginPage.jsx';
import WorkspacePage from './pages/WorkspacePage.jsx';
import WorkspaceToolPage from './pages/WorkspaceToolPage.jsx';
import FocusApp from './apps/focus/FocusApp.jsx';
import CamiAI from './apps/cami/CamiAI.jsx';
import FeeSyllabusPage, { SyllabusTopic } from './fee-syllabus/FeeSyllabusPage.jsx';
import Sidebar, { getLastRoute, rememberRoute } from './apps/sidebar/Sidebar.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { chatStore } from './store/chatStore.js';
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

// App components
const DashboardApp = lazy(() => import('./apps/dashboard/DashboardApp.jsx'));
const CalendarApp = lazy(() => import('./apps/calendar/CalendarApp.jsx'));
const NotepadApp = lazy(() => import('./apps/notepad/NotepadApp.jsx'));
const CalculatorApp = lazy(() => import('./apps/calculator/CalculatorApp.jsx'));
const CodeEditorApp = lazy(
  () => import('./apps/code-editor/CodeEditorApp.jsx'),
);
const AIChatApp = lazy(() => import('./apps/ai-chat/AIChatApp.jsx'));
const CampusChatApp = lazy(
  () => import('./apps/campus-chat/CampusChatApp.jsx'),
);
const MerchPage = lazy(() => import('./apps/merch/MerchPage.jsx'));

import Sidebar, {
  getLastRoute,
  rememberRoute,
} from './apps/sidebar/Sidebar.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { chatStore } from './store/chatStore.js';

const WORKSPACE_ROUTES = [
  '/dashboard',
  '/focus',
  '/workspace',
  '/calendar',
  '/notepad',
  '/calculator',
  '/code',
  '/aichat',
  '/chat',
  '/merch',
];

// BEGINNER: hasSession()
// This component/function is responsible for the hasSession part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
function hasSession() {
  try {
    return Boolean(localStorage.getItem('campspace_session'));
  } catch {
    return false;
  }
}

function getInitialPath() {
  const params = new URLSearchParams(window.location.search);
  // FIX: the GitHub OAuth redirect comes back as /?page=github-callback&code=...&state=...
  // Redirecting to a bare '/login' threw the code/state away, so keep the query string.
<<<<<<< HEAD
  if (params.get('page') === 'github-callback')
    return '/login' + window.location.search;
=======
  if (params.get('page') === 'github-callback') return '/login' + window.location.search;
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  if (params.get('page') === 'login') return '/login';
  if (params.get('page') === 'workspace') return getLastRoute();
  if (WORKSPACE_ROUTES.includes(window.location.pathname))
    return window.location.pathname;
  return hasSession() ? getLastRoute() : '/login';
}

// BEGINNER: RouteMemory()
// This component controls the RouteMemory part of the application structure.
// It connects the current route/layout with the child React components shown to the user.
// FEE topics: React components, JSX, routing, and component composition.
function RouteMemory() {
  const location = useLocation();

  useEffect(() => {
    if (WORKSPACE_ROUTES.includes(location.pathname)) {
      rememberRoute(location.pathname);
      // Remember the page, not the previous scroll offset. Each route opens
      // at its own top; a reload still stays on the same route.
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        document.querySelector('.focus-layout')?.scrollTo({ top: 0, left: 0 });
      });
    }

    document.title =
      location.pathname === '/merch' ? 'Merch - CampSpace' : 'CampSpace';
  }, [location.pathname]);

  return null;
}

// BEGINNER: WorkspaceLayout()
// This component controls the WorkspaceLayout part of the application structure.
// It connects the current route/layout with the child React components shown to the user.
// FEE topics: React components, JSX, routing, and component composition.
function WorkspaceLayout() {
  useEffect(() => {
    // Ensure the mainpage-body class is set for all workspace routes
    // so CSS variables (--mainpage-bg, --mainpage-text, etc.) and backgrounds work
    document.body.classList.add('mainpage-body');
    const savedTheme = localStorage.getItem('campspace-theme');
    const isDark = savedTheme ? savedTheme === 'dark' : true;
    document.body.classList.toggle('mainpage-body--dark', isDark);

    return () => {
      document.body.classList.remove('mainpage-body', 'mainpage-body--dark');
    };
  }, []);

  return (
    <div className="campspace-route-shell">
      <Sidebar />
      <main className="campspace-route-content">
        {/*
           Main semantic container for the primary page content. — FEE topics: JSX +
           semantic HTML; className connects this structure to the CSS styling.
        */}
        <Outlet />
      </main>
    </div>
  );
}

// BEGINNER: ProtectedWorkspace()
// This component controls the ProtectedWorkspace part of the application structure.
// It connects the current route/layout with the child React components shown to the user.
// FEE topics: React components, JSX, routing, and component composition.
function ProtectedWorkspace() {
  // CONTEXT API: read "is someone signed in?" from AuthContext instead of
  // re-reading localStorage inside every component that needs it.
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <WorkspaceLayout />;
}

function RouterApp() {
  const initialPath = getInitialPath();

  return (
    <BrowserRouter>
      <RouteMemory />
      <Suspense
        fallback={
          <div style={{ padding: '24px', textAlign: 'center' }}>
            Loading CampSpace...
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedWorkspace />}>
            <Route path="/dashboard" element={<DashboardApp />} />
            <Route path="/focus" element={<FocusApp />} />
            <Route path="/workspace" element={<WorkspaceToolsPage />} />
            {/*
               Legacy links to Notes, Calendar and Code Editor still open their
               dashboard windows.
            */}
            <Route path="/workspace/:tool" element={<WorkspaceToolPage />} />
            {/*
               FEE syllabus lab: isolated practice route; existing CampSpace pages are
               unchanged.
            */}
            <Route path="/fee-syllabus" element={<FeeSyllabusPage />}>
              <Route path=":topic" element={<SyllabusTopic />} />
            </Route>
            {/* Individual app routes */}
            <Route path="/calendar" element={<CalendarApp />} />
            <Route path="/notepad" element={<NotepadApp />} />
            <Route path="/calculator" element={<CalculatorApp />} />
            <Route path="/code" element={<CodeEditorApp />} />
            <Route path="/aichat" element={<AIChatApp />} />
            <Route path="/chat" element={<CampusChatApp />} />
            <Route path="/merch" element={<MerchPage />} />
          </Route>

          <Route path="/" element={<Navigate to={initialPath} replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

// BEGINNER: App()
// This is the React entry component for the application or router.
// It decides which page/component React should render for the current route.
<<<<<<< HEAD
// FEE topics: React components, JSX, React Router, Context API, Redux Toolkit provider,
// and component composition.
=======
// FEE topics: React components, JSX, React Router, Context API, Redux Toolkit provider, and component composition.
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
export default function App() {
  // Two global providers wrap the whole app:
  //   AuthProvider -> Context API: signed-in user + logout (src/context/AuthContext.jsx)
  //   Provider     -> Redux Toolkit: shared chat store used by Cami AI and the AI Chat window
  // (The Focus page keeps its own separate store and context.)
  return (
    <AuthProvider>
      <Provider store={chatStore}>
        <RouterApp />
      </Provider>
    </AuthProvider>
  );
}
