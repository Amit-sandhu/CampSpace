/*
 * BEGINNER GUIDE: src/pages/WorkspacePage.jsx
 * This React file defines the WorkspacePage component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */

import { useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import './workspace.css';
import { runAuthScript } from '../lib/auth.js';

import {
  DashboardApp,
  CalendarApp,
  NotepadApp,
  CalculatorApp,
  CodeEditorApp,
  AIChatApp,
  CampusChatApp,
} from '../apps/index.js';

import FocusApp from '../apps/focus/FocusApp.jsx';

// BEGINNER: WorkspaceDashboard()
// This component controls the WorkspaceDashboard part of the application structure.
// It connects the current route/layout with the child React components shown to the user.
// FEE topics: React components, JSX, routing, and component composition.
function WorkspaceDashboard() {
  const location = useLocation();

  useEffect(() => {
    document.body.className = 'mainpage-body';
    const cleanupAuth = runAuthScript();
    return () => {
      if (typeof cleanupAuth === 'function') cleanupAuth();
      document.body.className = '';
    };
  }, []);

  // Map routes to app components
  const appComponents = {
    '/dashboard': DashboardApp,
    '/calendar': CalendarApp,
    '/notepad': NotepadApp,
    '/calculator': CalculatorApp,
    '/code': CodeEditorApp,
    '/aichat': AIChatApp,
    '/chat': CampusChatApp,
    '/focus': FocusApp,
  };

  // We use Outlet for nested routes, but for now we'll render based on path
  // The actual routing is handled in App.jsx

  return (
    <div className="mainpage-app-root">
      <main className="mainpage-canvas-viewport mainpage-canvas-viewport--page">
        {/* Main semantic container for the primary page content. — FEE topics: JSX + semantic HTML; className connects this structure to the CSS styling. */}
        <Outlet />
      </main>
    </div>
  );
}

// BEGINNER: WorkspacePage()
// This component controls the WorkspacePage part of the application structure.
// It connects the current route/layout with the child React components shown to the user.
// FEE topics: React components, JSX, routing, and component composition.
export default function WorkspacePage() {
  return <WorkspaceDashboard />;
}