import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api.js';
import './CalendarApp.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const pad = (value) => String(value).padStart(2, '0');
const dateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (value) => {
  if (!value) return new Date();
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
};
const readableDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

export default function CalendarApp() {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [entryType, setEntryType] = useState('schedule');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  const loadCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const [eventRows, taskRows] = await Promise.all([
        api('/api/events', { timeoutMs: 5000 }),
        api('/api/tasks', { timeoutMs: 5000 }),
      ]);
      if (Array.isArray(eventRows)) setEvents(eventRows);
      if (Array.isArray(taskRows)) setTasks(taskRows);
      try {
        localStorage.setItem(
          'campspace-calendar-events',
          JSON.stringify(eventRows || []),
        );
      } catch {
        /* local cache is optional */
      }
    } catch {
      try {
        const cachedEvents = JSON.parse(
          localStorage.getItem('campspace-calendar-events') || '[]',
        );
        if (Array.isArray(cachedEvents)) setEvents(cachedEvents);
      } catch {
        setEvents([]);
      }
      setStatus(
        'Showing saved calendar data. Start the server to sync changes.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalendarData();
  }, [loadCalendarData]);

  const selectedKey = dateKey(selectedDate);
  const dayEvents = events.filter(
    (event) => String(event.eventDate).slice(0, 10) === selectedKey,
  );
  const dayTasks = tasks.filter(
    (task) => String(task.dueLabel || '').slice(0, 10) === selectedKey,
  );
  const monthCells = useMemo(() => {
    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [viewDate]);

  const itemCounts = (date) => {
    const key = dateKey(date);
    return {
      events: events.filter(
        (event) => String(event.eventDate).slice(0, 10) === key,
      ).length,
      tasks: tasks.filter(
        (task) => String(task.dueLabel || '').slice(0, 10) === key,
      ).length,
    };
  };

  function changeMonth(offset) {
    setViewDate(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  }

  async function addEntry(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || saving) return;
    setSaving(true);
    setStatus('');
    try {
      if (entryType === 'task') {
        const created = await api('/api/tasks', {
          method: 'POST',
          body: { title: cleanTitle, dueLabel: selectedKey },
        });
        setTasks((current) => [...current, created]);
      } else {
        const created = await api('/api/events', {
          method: 'POST',
          body: {
            eventDate: selectedKey,
            title: cleanTitle,
            eventTime: time.trim() || 'All Day',
          },
        });
        setEvents((current) => [...current, created]);
        window.dispatchEvent(new Event('campspace:events-updated'));
      }
      setTitle('');
      setTime('');
      setStatus(
        entryType === 'task'
          ? 'Task added to your upcoming tasks.'
          : 'Schedule added to your calendar.',
      );
    } catch (error) {
      setStatus(
        error.message ||
          'Could not save this item. Check that the server is running.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    const nextCompleted = !task.completed;
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, completed: nextCompleted } : item,
      ),
    );
    try {
      await api(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: { completed: nextCompleted },
      });
    } catch {
      setStatus(
        'Task status changed locally but could not sync to the server.',
      );
    }
  }

  async function deleteTask(task) {
    setTasks((current) => current.filter((item) => item.id !== task.id));
    try {
      await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
    } catch {
      setStatus(
        'Task removed from this view but could not sync to the server.',
      );
    }
  }

  async function deleteEvent(event) {
    setEvents((current) => current.filter((item) => item.id !== event.id));
    try {
      await api(`/api/events/${event.id}`, { method: 'DELETE' });
      window.dispatchEvent(new Event('campspace:events-updated'));
    } catch {
      setStatus(
        'Schedule removed from this view but could not sync to the server.',
      );
    }
  }

  return (
    <main className="cs-calendar-page">
      <section className="cs-calendar-main">
        <header className="cs-calendar-header">
          <div>
            <p className="cs-calendar-eyebrow">PLAN YOUR CAMPUS LIFE</p>
            <h1>Calendar</h1>
            <p className="cs-calendar-subtitle">
              Keep track of classes, deadlines, study sessions and everything in
              between.
            </p>
          </div>
          <button
            className="cs-calendar-today"
            type="button"
            onClick={() => {
              setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
              setSelectedDate(
                new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate(),
                ),
              );
            }}
          >
            Today
          </button>
        </header>

        <div className="cs-calendar-toolbar">
          <div className="cs-calendar-month-nav">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
            >
              ›
            </button>
            <h2>
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </h2>
          </div>
          <div className="cs-calendar-legend">
            <span>
              <i className="schedule-dot" /> Schedules
            </span>
            <span>
              <i className="task-dot" /> Tasks
            </span>
          </div>
        </div>

        <div className="cs-calendar-grid">
          {WEEKDAYS.map((day) => (
            <div className="cs-calendar-weekday" key={day}>
              {day}
            </div>
          ))}
          {monthCells.map((date) => {
            const counts = itemCounts(date);
            const isCurrentMonth = date.getMonth() === viewDate.getMonth();
            const isToday = dateKey(date) === dateKey(today);
            const isSelected = dateKey(date) === selectedKey;
            return (
              <button
                type="button"
                key={dateKey(date)}
                onClick={() => setSelectedDate(date)}
                className={`cs-calendar-day ${!isCurrentMonth ? 'is-muted' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
              >
                <span className="cs-calendar-day-number">{date.getDate()}</span>
                <span className="cs-calendar-day-dots">
                  {counts.events > 0 && <i className="schedule-dot" />}
                  {counts.tasks > 0 && <i className="task-dot" />}
                </span>
                {counts.events + counts.tasks > 0 && (
                  <small>
                    {counts.events + counts.tasks} item
                    {counts.events + counts.tasks === 1 ? '' : 's'}
                  </small>
                )}
              </button>
            );
          })}
        </div>
        {loading && (
          <p className="cs-calendar-status">Loading your calendar…</p>
        )}
      </section>

      <aside className="cs-calendar-sidebar">
        <div className="cs-calendar-selected-date">
          <span>SELECTED DAY</span>
          <h2>
            {selectedDate.toLocaleDateString(undefined, { day: 'numeric' })}
          </h2>
          <p>
            {selectedDate.toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        <form className="cs-calendar-form" onSubmit={addEntry}>
          <h3>Add to your day</h3>
          <div className="cs-calendar-type-switch">
            <button
              type="button"
              className={entryType === 'schedule' ? 'active' : ''}
              onClick={() => setEntryType('schedule')}
            >
              Schedule
            </button>
            <button
              type="button"
              className={entryType === 'task' ? 'active' : ''}
              onClick={() => setEntryType('task')}
            >
              Task
            </button>
          </div>
          <label htmlFor="cs-calendar-title">Title</label>
          <input
            id="cs-calendar-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={
              entryType === 'task'
                ? 'e.g. Submit assignment'
                : 'e.g. Data Structures lecture'
            }
            maxLength={150}
            required
          />
          {entryType === 'schedule' && (
            <>
              <label htmlFor="cs-calendar-time">Time</label>
              <input
                id="cs-calendar-time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                placeholder="e.g. 10:30 AM or All Day"
                maxLength={30}
              />
            </>
          )}
          <button className="cs-calendar-add" type="submit" disabled={saving}>
            {saving
              ? 'Saving…'
              : `Add ${entryType === 'task' ? 'task' : 'schedule'}`}
          </button>
        </form>

        <div className="cs-calendar-agenda">
          <div className="cs-calendar-agenda-head">
            <h3>Agenda</h3>
            <span>{dayEvents.length + dayTasks.length} items</span>
          </div>
          {dayEvents.length === 0 && dayTasks.length === 0 ? (
            <p className="cs-calendar-empty">
              Nothing planned for this day. Add a schedule or task above.
            </p>
          ) : (
            <>
              {dayEvents.map((event) => (
                <div
                  className="cs-calendar-agenda-item"
                  key={`event-${event.id}`}
                >
                  <i className="schedule-dot" />
                  <div>
                    <b>{event.title}</b>
                    <span>{event.eventTime || 'All Day'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEvent(event)}
                    aria-label={`Delete ${event.title}`}
                  >
                    ×
                  </button>
                </div>
              ))}
              {dayTasks.map((task) => (
                <div
                  className={`cs-calendar-agenda-item ${task.completed ? 'is-complete' : ''}`}
                  key={`task-${task.id}`}
                >
                  <i className="task-dot" />
                  <div>
                    <b>{task.title}</b>
                    <span>Task {task.completed ? 'completed' : 'to do'}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(task.completed)}
                    onChange={() => toggleTask(task)}
                    aria-label={`Complete ${task.title}`}
                  />
                  <button
                    type="button"
                    onClick={() => deleteTask(task)}
                    aria-label={`Delete ${task.title}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
        {status && (
          <p className="cs-calendar-status" role="status">
            {status}
          </p>
        )}
        <p className="cs-calendar-sync-note">
          Your schedules and dated tasks are saved to your CampSpace account.
          Tasks also appear on the dashboard under upcoming schedule.
        </p>
      </aside>
    </main>
  );
}
