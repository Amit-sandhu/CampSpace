/*
 * BEGINNER GUIDE: src/apps/dashboard/DashboardApp.jsx
 * This React file defines the DashboardApp component(s) and their visible UI.
 * Connected to the MySQL database through the Node server (tasks + calendar events),
 * with a localStorage fallback.
 */

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { createFocusTask } from '../focus/utils/focusApi.js';
import AppIcon from '../sidebar/AppIcons.jsx';
import './Dashboard.css';

const LOCAL_TASKS_KEY = 'campspace-dashboard-tasks';

const DEFAULT_TASKS = [
  {
    id: 1,
    title: 'Finish DBMS assignment',
    dueLabel: 'Due today',
    completed: false,
  },
  {
    id: 2,
    title: 'Review operating systems',
    dueLabel: 'Tomorrow',
    completed: false,
  },
  {
    id: 3,
    title: 'Prepare project presentation',
    dueLabel: 'Friday',
    completed: false,
  },
];

function readLocalTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_TASKS_KEY) || 'null');
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

function saveLocalTasks(tasks) {
  try {
    localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // ignore
  }
}

export default function DashboardApp() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.name || 'Student';

  const [tasks, setTasks] = useState(readLocalTasks);
  const [taskPage, setTaskPage] = useState(1);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [events, setEvents] = useState([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [focusSyncStatus, setFocusSyncStatus] = useState('');
  const TASKS_PER_PAGE = 4;

  const loadEvents = useCallback(async () => {
    try {
      const list = await api('/api/events', { timeoutMs: 4000 });
      if (Array.isArray(list)) {
        setEvents(list);
        setDbConnected(true);
      }
    } catch {
      try {
        const local = JSON.parse(
          localStorage.getItem('campspace-calendar-events') || '[]',
        );
        if (Array.isArray(local)) setEvents(local);
      } catch {
        setEvents([]);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const dbTasks = await api('/api/tasks', { timeoutMs: 4000 });
        if (cancelled) return;
        setDbConnected(true);
        if (Array.isArray(dbTasks) && dbTasks.length > 0) {
          setTasks(dbTasks);
          saveLocalTasks(dbTasks);
        }
      } catch {
        // Offline: keep local tasks
      }
    })();

    loadEvents();

    const onEventsUpdated = () => loadEvents();
    window.addEventListener('campspace:events-updated', onEventsUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('campspace:events-updated', onEventsUpdated);
    };
  }, [loadEvents]);

  async function toggleTask(task) {
    const nextCompleted = !task.completed;
    const updated = tasks.map((t) =>
      t.id === task.id ? { ...t, completed: nextCompleted } : t,
    );
    setTasks(updated);
    saveLocalTasks(updated);

    try {
      await api(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: { completed: nextCompleted },
      });
    } catch {
      // keep local update if backend is offline
    }
  }

  async function addTask(event) {
    event.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;

    setNewTaskTitle('');
    try {
      const created = await api('/api/tasks', {
        method: 'POST',
        body: { title, dueLabel: 'Today' },
      });
      const updated = [...tasks, created];
      setTasks(updated);
      saveLocalTasks(updated);
      setDbConnected(true);
      // Keep the dashboard task and Focus task in sync without changing Focus UI.
      try {
        await createFocusTask({ title, type: 'Study' });
        setFocusSyncStatus('Task added to your dashboard and Focus page.');
      } catch (focusError) {
        // The dashboard task remains saved even if Focus is temporarily unavailable.
        setFocusSyncStatus(
          `Dashboard task saved. Focus sync could not complete: ${focusError.message}`,
        );
      }
    } catch {
      const fallback = {
        id: Date.now(),
        title,
        dueLabel: 'Today',
        completed: false,
      };
      const updated = [...tasks, fallback];
      setTasks(updated);
      saveLocalTasks(updated);
    }
  }

  async function deleteTask(taskId) {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    saveLocalTasks(updated);

    try {
      await api(`/api/tasks/${taskId}`, { method: 'DELETE' });
    } catch {
      // keep local update if backend is offline
    }
  }

  const totalTaskPages = Math.max(1, Math.ceil(tasks.length / TASKS_PER_PAGE));
  const safeTaskPage = Math.min(taskPage, totalTaskPages);
  const pagedTasks = tasks.slice(
    (safeTaskPage - 1) * TASKS_PER_PAGE,
    safeTaskPage * TASKS_PER_PAGE,
  );

  const openTaskCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const APP_TILES = [
    {
      path: '/focus',
      icon: 'focus',
      color: 'teal',
      title: 'Focus',
      text: 'Timer, tasks and productivity insights',
    },
    {
      path: '/workspace',
      icon: 'workspace',
      color: 'indigo',
      title: 'Workspace',
      text: 'GitHub explorer and API task tools',
    },
    {
      path: '/calendar',
      icon: 'calendar',
      color: 'pink',
      title: 'Calendar',
      text: 'Plan classes, events and deadlines',
    },
    {
      path: '/notepad',
      icon: 'notepad',
      color: 'orange',
      title: 'Notepad',
      text: 'Quick notes saved to MySQL or a folder',
    },
    {
      path: '/calculator',
      icon: 'calculator',
      color: 'gray',
      title: 'Calculator',
      text: 'Fast everyday calculations',
    },
    {
      path: '/code',
      icon: 'code',
      color: 'teal',
      title: 'Code Editor',
      text: 'Write and run code in many languages',
    },
    {
      path: '/aichat',
      icon: 'aichat',
      color: 'indigo',
      title: 'AI Chat',
      text: 'Chat with Cami in a compact window',
    },
    {
      path: '/chat',
      icon: 'chat',
      color: 'orange',
      title: 'Campus Chat',
      text: 'Talk with classmates',
    },
    {
      path: '/merch',
      icon: 'merch',
      color: 'pink',
      title: 'Merch',
      text: 'Campus clothing and study essentials',
    },
  ];

  return (
    <section className="cd-dash" data-app="dashboard">
      <div className="cd-dash-inner">
        <p className="cd-dash-date" id="mainpage-dashboard-date">
          {todayLabel}
        </p>
        <h1 className="cd-dash-hero">
          Your campus.
          <br />
          All in one place.
        </h1>
        <p className="cd-dash-sub">
          Welcome back, <b>{displayName}</b>.{' '}
          {dbConnected
            ? 'Synced with MySQL (campspace_db).'
            : 'Here is a quick look at your campus day.'}
        </p>

        <form className="cd-pill-input" onSubmit={addTask}>
          <AppIcon name="plus" size={18} />
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a quick task..."
            maxLength={100}
            aria-label="Add a quick task"
          />
          <button type="submit">Add task</button>
        </form>
        <p className="cd-hint">
          Tasks sync to your account when the server is online.
        </p>
        {focusSyncStatus && (
          <p className="cd-hint" role="status">
            {focusSyncStatus}
          </p>
        )}

        <div className="cd-stats">
          <div className="cd-stat">
            <span className="cd-stat-label">Tasks due</span>
            <strong className="cd-stat-value">{openTaskCount}</strong>
            <span className="cd-stat-delta cd-stat-delta--up">
              {completedCount} completed
            </span>
          </div>
          <div className="cd-stat">
            <span className="cd-stat-label">Upcoming events</span>
            <strong className="cd-stat-value">{events.length}</strong>
            <span className="cd-stat-delta">In calendar</span>
          </div>
          <div className="cd-stat">
            <span className="cd-stat-label">Task progress</span>
            <strong className="cd-stat-value">
              {progressPct}
              <small>%</small>
            </strong>
            <div className="cd-bar" aria-hidden="true">
              <i style={{ width: `${progressPct}%` }} />
            </div>
            <span className="cd-stat-delta cd-stat-delta--up">
              {progressPct >= 50 ? 'On track' : 'Keep going'}
            </span>
          </div>
        </div>

        <div className="cd-grid">
          <section className="cd-card">
            <div className="cd-card-head">
              <h2>Tasks due soon</h2>
              <button type="button" onClick={() => navigate('/notepad')}>
                View notes
              </button>
            </div>
            {pagedTasks.map((task) => (
              <div
                className={`cd-task ${task.completed ? 'is-done' : ''}`}
                key={task.id}
              >
                <input
                  type="checkbox"
                  id={`dash-task-${task.id}`}
                  checked={Boolean(task.completed)}
                  onChange={() => toggleTask(task)}
                />
                <span className="cd-check" aria-hidden="true">
                  <AppIcon name="check" size={13} />
                </span>
                <label htmlFor={`dash-task-${task.id}`}>
                  <b>{task.title}</b>
                </label>
                <small>{task.dueLabel || 'Today'}</small>
                <button
                  type="button"
                  className="cd-task-del"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => deleteTask(task.id)}
                >
                  <AppIcon name="trash" size={15} />
                </button>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="cd-empty">No tasks yet. Add one above.</p>
            )}
            {totalTaskPages > 1 && (
              <div className="cd-pager">
                <button
                  type="button"
                  onClick={() => setTaskPage((p) => Math.max(1, p - 1))}
                  disabled={safeTaskPage === 1}
                >
                  Prev
                </button>
                <span>
                  Page {safeTaskPage} of {totalTaskPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTaskPage((p) => Math.min(totalTaskPages, p + 1))
                  }
                  disabled={safeTaskPage === totalTaskPages}
                >
                  Next
                </button>
              </div>
            )}
          </section>

          <section className="cd-card">
            <div className="cd-card-head">
              <h2>Upcoming schedule</h2>
              <button type="button" onClick={() => navigate('/calendar')}>
                Open
              </button>
            </div>
            {(() => {
              const datedTasks = tasks
                .filter((task) =>
                  /^\d{4}-\d{2}-\d{2}$/.test(String(task.dueLabel || '')),
                )
                .map((task) => ({
                  id: `task-${task.id}`,
                  title: task.title,
                  eventDate: task.dueLabel,
                  eventTime: 'Task',
                  kind: 'task',
                }));
              const upcomingItems = [
                ...events.map((event) => ({ ...event, kind: 'event' })),
                ...datedTasks,
              ]
                .sort((a, b) =>
                  `${a.eventDate} ${a.eventTime}`.localeCompare(
                    `${b.eventDate} ${b.eventTime}`,
                  ),
                )
                .slice(0, 4);
              return upcomingItems.length === 0 ? (
                <div className="cd-event">
                  <i className="cd-event-dot cd-event-dot--blue" />
                  <div>
                    <b>No upcoming items yet</b>
                    <span>Open Calendar to add a schedule or task</span>
                  </div>
                </div>
              ) : (
                upcomingItems.map((item, idx) => (
                  <div
                    className="cd-event"
                    key={`${item.kind}-${item.id || idx}`}
                  >
                    <i
                      className={`cd-event-dot cd-event-dot--${idx % 3 === 0 ? 'blue' : idx % 3 === 1 ? 'purple' : 'orange'}`}
                    />
                    <div>
                      <b>
                        {item.title}
                        {item.kind === 'task' ? ' · Task' : ''}
                      </b>
                      <span>
                        {item.eventDate} · {item.eventTime || 'All Day'}
                      </span>
                    </div>
                  </div>
                ))
              );
            })()}
          </section>
        </div>

        <h2 className="cd-section-title">Your apps</h2>
        <div className="cd-apps">
          {APP_TILES.map((app) => (
            <button
              type="button"
              className="cd-app"
              key={app.path}
              onClick={() => navigate(app.path)}
            >
              <span className={`cd-app-icon cs-icon--${app.color}`}>
                <AppIcon name={app.icon} size={22} />
              </span>
              <strong>{app.title}</strong>
              <span>{app.text}</span>
              <i className="cd-app-arrow">
                <AppIcon name="arrow" size={16} />
              </i>
            </button>
          ))}
        </div>

        <section className="cd-card cd-card--wide">
          <div className="cd-card-head">
            <h2>Quick jump</h2>
            <span className={`cd-status ${dbConnected ? 'is-on' : ''}`}>
              {dbConnected ? 'MySQL Connected' : 'Local Mode'}
            </span>
          </div>
          <div className="cd-activity">
            <b>Code</b>
            <span>Save snippets to MySQL or a custom folder</span>
            <time>Editor</time>
          </div>
          <div className="cd-activity">
            <b>Chat</b>
            <span>Campus Chat &amp; Cami AI save locations active</span>
            <time>Synced</time>
          </div>
        </section>
      </div>
    </section>
  );
}
