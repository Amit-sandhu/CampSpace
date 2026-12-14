/*
 * BEGINNER GUIDE: src/apps/sidebar/Sidebar.jsx
 * This React file defines the Sidebar component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */
import logo_img from '../../assets/octopus.png';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
<<<<<<< HEAD
import {
  applyTheme,
  getTheme,
  subscribeTheme,
  toggleTheme,
} from '../../lib/theme.js';
import AppIcon from './AppIcons.jsx';
// workspace.css holds the shared app-window styles; the ClipDock theme sits on top of it.
import '../../pages/workspace.css';
=======
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
import './Sidebar.css';
import '../../theme/clipdock.css';
import '../../theme/clipdock-pages.css';

// Each item keeps its original id/label/path. `icon` is now an SVG name and
// `color` is the pastel tile colour used for the app icon (ClipDock style).
export const SIDEBAR_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: 'dashboard',
    color: 'coral',
    group: 'Overview',
  },
  {
    id: 'focus',
    label: 'Focus',
    path: '/focus',
    icon: 'focus',
    color: 'teal',
    group: 'Overview',
  },
  {
    id: 'workspace',
    label: 'Workspace',
    path: '/workspace',
    icon: 'workspace',
    color: 'indigo',
    group: 'Overview',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    path: '/calendar',
    icon: 'calendar',
    color: 'pink',
    group: 'Apps',
  },
  {
    id: 'notepad',
    label: 'Notepad',
    path: '/notepad',
    icon: 'notepad',
    color: 'orange',
    group: 'Apps',
  },
  {
    id: 'calculator',
    label: 'Calculator',
    path: '/calculator',
    icon: 'calculator',
    color: 'gray',
    group: 'Apps',
  },
  {
    id: 'code',
    label: 'Code Editor',
    path: '/code',
    icon: 'code',
    color: 'teal',
    group: 'Apps',
  },
  {
    id: 'aichat',
    label: 'AI Chat',
    path: '/aichat',
    icon: 'aichat',
    color: 'indigo',
    group: 'Apps',
  },
  {
    id: 'chat',
    label: 'Campus Chat',
    path: '/chat',
    icon: 'chat',
    color: 'orange',
    group: 'Apps',
  },
  {
    id: 'merch',
    label: 'Merch',
    path: '/merch',
    icon: 'merch',
    color: 'pink',
    group: 'Apps',
  },
];

const LAST_ROUTE_KEY = 'campspace_last_route';
const COLLAPSE_KEY = 'campspace-sidebar-collapsed';
// These pages ship their own top bar, so the shared header is not drawn on them.
const OWN_HEADER_ROUTES = [
  '/focus',
  '/workspace',
  '/dashboard',
  '/calendar',
  '/notepad',
  '/calculator',
  '/code',
  '/aichat',
  '/chat',
  '/merch',
];

export function rememberRoute(path) {
  if (SIDEBAR_ITEMS.some((item) => item.path === path)) {
    localStorage.setItem(LAST_ROUTE_KEY, path);
  }
}

export function getLastRoute() {
  try {
    const saved = localStorage.getItem(LAST_ROUTE_KEY);
    return SIDEBAR_ITEMS.some((item) => item.path === saved)
      ? saved
      : '/dashboard';
  } catch {
    return '/dashboard';
  }
}

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function Sidebar() {
  // CONTEXT API: the signed-in user and logout come from AuthContext (global state).
<<<<<<< HEAD
  const { user, logout: signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(readCollapsed); // desktop: icon rail vs. full sidebar
  const [mobileOpen, setMobileOpen] = useState(false); // small screens: slide-in drawer
  const [theme, setThemeState] = useState(getTheme);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
=======
  // `open` below is LOCAL state because only the sidebar itself needs it.
  const { user, logout: signOut } = useAuth();
  const [open, setOpen] = useState(false);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  const location = useLocation();
  const navigate = useNavigate();

  // Theme: apply on mount and stay in sync with the header toggle.
  useEffect(() => {
    applyTheme(getTheme());
    return subscribeTheme(setThemeState);
  }, []);

  // The layout reads this class to offset the page content next to the sidebar.
  useEffect(() => {
    document.body.classList.toggle('campspace-sidebar-collapsed', collapsed);
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore
    }
    return () => document.body.classList.remove('campspace-sidebar-collapsed');
  }, [collapsed]);

  useEffect(() => {
    document.body.classList.toggle('campspace-sidebar-open', mobileOpen);
    return () => document.body.classList.remove('campspace-sidebar-open');
  }, [mobileOpen]);

  useEffect(() => {
    const fullScreenToolRoutes = [
      '/calendar',
      '/notepad',
      '/calculator',
      '/code',
      '/aichat',
      '/chat',
      '/merch',
    ];
    document.body.classList.toggle(
      'campspace-fullscreen-tool',
      fullScreenToolRoutes.includes(location.pathname),
    );
    return () => document.body.classList.remove('campspace-fullscreen-tool');
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function goTo(path) {
    rememberRoute(path);
    navigate(path);
    setMobileOpen(false);
  }

  function logout() {
    signOut();
    localStorage.removeItem(LAST_ROUTE_KEY);
    window.location.href = '/?page=login';
  }

  const notifications = [
    {
      title: 'MySQL Connected',
      message: 'Database campspace_db is connected.',
    },
    {
      title: 'Storage Locations',
      message: 'Choose Save Location inside Notes, Code, or Chat.',
    },
  ];

  const current = SIDEBAR_ITEMS.find((item) => item.path === location.pathname);
  const showHeader = !OWN_HEADER_ROUTES.includes(location.pathname);
  const groups = ['Overview', 'Apps'];

  return (
    <>
      <div
        className={`cs-backdrop ${mobileOpen ? 'is-visible' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Floating menu button: only shown on small screens and on pages with their own top bar. */}
      {!showHeader && (
        <button
          className="cs-float-menu"
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Show navigation"
        >
          <AppIcon name="menu" size={20} />
        </button>
      )}

      <aside
        className={`cs-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-open' : ''}`}
        aria-label="CampSpace sidebar"
      >
        <div className="cs-brand">
          <button
            type="button"
            className="cs-brand-logo"
            onClick={() => goTo('/dashboard')}
            aria-label="CampSpace home"
          >
            <img
              style={{
                marginTop: '-2.4px',
                marginLeft: '-6px',
                height: '2.5rem',
              }}
              src={logo_img}
              alt="C"
            ></img>
          </button>
          <span className="cs-brand-name">CAMPSPACE</span>
          <button
            type="button"
            className="cs-collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <AppIcon name="panel" size={18} />
          </button>
        </div>

<<<<<<< HEAD
        <nav className="cs-nav" aria-label="CampSpace navigation">
          {groups.map((group) => (
            <div className="cs-nav-group" key={group}>
              <span className="cs-nav-label">{group}</span>
              {SIDEBAR_ITEMS.filter((item) => item.group === group).map(
                (item) => {
                  const active = location.pathname === item.path;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`cs-item ${active ? 'active' : ''}`}
                      onClick={() => goTo(item.path)}
                      data-tip={item.label}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className={`cs-icon cs-icon--${item.color}`}>
                        <AppIcon name={item.icon} size={17} />
                      </span>
                      <span className="cs-item-label">{item.label}</span>
                    </button>
                  );
                },
              )}
            </div>
          ))}
=======
        <nav className="campspace-sidebar-nav" aria-label="CampSpace navigation">
          {/* Navigation area containing links or controls for moving around the app. — FEE topics: JSX + semantic HTML; className connects this structure to the CSS styling. */}
          {SIDEBAR_ITEMS.map((item) => {
            // FIX: /workspace/notes|calendar|code are dashboard tool windows, so keep Dashboard highlighted.
            const active =
              location.pathname === item.path ||
              (item.path === '/dashboard' && location.pathname.startsWith('/workspace/'));
            return (
              <button
                key={item.id}
                type="button"
                className={`campspace-sidebar-item ${active ? 'active' : ''}`}
                onClick={() => goTo(item.path)}
                tabIndex={open ? 0 : -1}
              >
                <span className="campspace-sidebar-icon">{item.icon}</span>
                <span className="campspace-sidebar-label">{item.label}</span>
              </button>
            );
          })}
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
        </nav>

        <div className="cs-footer">
          <button
            type="button"
            className="cs-merch-cta"
            onClick={() => goTo('/merch')}
            data-tip="Merch"
            aria-label="Open Merch"
          >
            <span className="cs-icon cs-icon--pink">
              <AppIcon name="merch" size={17} />
            </span>
            <span className="cs-item-label">Merch Store</span>
          </button>
          <button
            type="button"
            className="cs-item cs-item--plain"
            onClick={toggleTheme}
            data-tip={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            <span className="cs-icon cs-icon--plain">
              <AppIcon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
            </span>
            <span className="cs-item-label">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>

<<<<<<< HEAD
          <div className="cs-pop-wrap">
            <button
              type="button"
              className="cs-item cs-item--plain"
              onClick={() => {
                setNotificationsOpen((v) => !v);
                setProfileOpen(false);
              }}
              data-tip="Notifications"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
            >
              <span className="cs-icon cs-icon--plain">
                <AppIcon name="bell" size={17} />
                <i className="cs-dot" />
              </span>
              <span className="cs-item-label">Notifications</span>
            </button>
            {notificationsOpen && (
              <div className="cs-pop" role="status">
                <div className="cs-pop-title">Notifications</div>
                {notifications.map((notif, idx) => (
                  <div key={idx} className="cs-pop-item">
                    <strong>{notif.title}</strong>
                    <span>{notif.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {user && (
            <div className="cs-pop-wrap">
              <button
                type="button"
                className="cs-item cs-item--plain"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                data-tip={user.name || 'Profile'}
                aria-label="Profile"
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                <span className="cs-icon cs-icon--avatar">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <span className="cs-item-label">
                  {user.name || 'Signed in'}
                </span>
              </button>
              {profileOpen && (
                <div className="cs-pop" role="menu">
                  <div className="cs-pop-title">{user.name || 'Signed in'}</div>
                  <div className="cs-pop-email">{user.email}</div>
                  <button
                    type="button"
                    className="cs-pop-action"
                    onClick={logout}
                    role="menuitem"
                  >
                    <AppIcon name="logout" size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          )}

          {!user ? (
            <button
              type="button"
              className="cs-logout"
              onClick={() => navigate('/login')}
              data-tip="Sign In"
            >
              <AppIcon name="arrow" size={17} />
              <span className="cs-item-label">Sign In</span>
            </button>
          ) : (
            <button
              type="button"
              className="cs-logout"
              onClick={logout}
              data-tip="Logout"
            >
              <AppIcon name="logout" size={17} />
              <span className="cs-item-label">Logout</span>
            </button>
          )}
        </div>
=======
        {user && (
          <div className="campspace-sidebar-user" title={user.email}>
            <span className="campspace-sidebar-user-name">{user.name || 'Signed in'}</span>
            <span className="campspace-sidebar-user-email">{user.email}</span>
          </div>
        )}

        <button
          type="button"
          className="campspace-sidebar-item campspace-sidebar-logout"
          onClick={logout}
          tabIndex={open ? 0 : -1}
        >
          <span className="campspace-sidebar-icon">↪</span>
          <span className="campspace-sidebar-label">Logout</span>
        </button>
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
      </aside>

      {showHeader && (
        <header className="cs-header">
          <button
            type="button"
            className="cs-header-btn cs-header-menu"
            onClick={() => {
              if (window.matchMedia('(max-width: 900px)').matches)
                setMobileOpen(true);
              else setCollapsed((v) => !v);
            }}
            aria-label="Toggle navigation"
          >
            <AppIcon name="menu" size={18} />
          </button>
          <nav className="cs-crumbs" aria-label="Breadcrumb">
            <span>{current?.group === 'Apps' ? 'Apps' : 'Dashboard'}</span>
            <i aria-hidden="true" />
            <strong>
              {current
                ? current.id === 'dashboard'
                  ? 'Home'
                  : current.label
                : 'CampSpace'}
            </strong>
          </nav>
          <div className="cs-header-right">
            <button
              type="button"
              className="cs-header-btn"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
            >
              <AppIcon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </button>
            <span className="cs-pill">Student Edition</span>
          </div>
        </header>
      )}
    </>
  );
}
