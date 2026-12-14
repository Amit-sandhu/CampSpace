// Shared light/dark theme helper used by the sidebar and the page header.
// The choice is stored in localStorage and mirrored as a class on <body>.
const KEY = 'campspace-theme';
const EVENT = 'campspace:theme-changed';

export function getTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark'; // ClipDock-style default
}

export function applyTheme(theme) {
  // data-theme on <html> drives the ClipDock variables; the body class keeps
  // the older page styles (workspace.css, Focus, Topbar) in sync.
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
  if (document.body) document.body.classList.toggle('mainpage-body--dark', theme === 'dark');
}

export function setTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // ignore
  }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: theme }));
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function subscribeTheme(callback) {
  const handler = () => callback(getTheme());
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

// Apply immediately so the first paint already has the right colours.
if (typeof document !== 'undefined') applyTheme(getTheme());
