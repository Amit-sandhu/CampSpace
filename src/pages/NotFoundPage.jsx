/*
 * BEGINNER GUIDE: src/pages/NotFoundPage.jsx
 * Shown when the user visits a URL that does not match any route (404 Not Found).
 * Syllabus topics: React Router, Semantic HTML5, Web Accessibility (ARIA).
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const target = isAuthenticated ? '/dashboard' : '/login';
  const label = isAuthenticated ? 'Back to Dashboard' : 'Go to Login';

  return (
    <main
      role="main"
      aria-labelledby="not-found-heading"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        background: '#f8fafc',
        color: '#0f172a',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <p style={{ fontSize: '14px', fontWeight: 700, color: '#2563eb', margin: '0 0 8px' }}>
        404 ERROR
      </p>
      <h1 id="not-found-heading" style={{ fontSize: '36px', margin: '0 0 12px' }}>
        Page not found
      </h1>
      <p style={{ maxWidth: '420px', color: '#475569', margin: '0 0 24px', lineHeight: 1.5 }}>
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to={target}
        style={{
          padding: '10px 20px',
          borderRadius: '10px',
          background: '#2563eb',
          color: '#ffffff',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        {label}
      </Link>
    </main>
  );
}
