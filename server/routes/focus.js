// Focus page: tasks and completed timer sessions (MySQL tables focus_*).
//   GET /api/focus/tasks            POST /api/focus/tasks
//   PUT /api/focus/tasks/:id        PATCH /api/focus/tasks/:id/complete     DELETE
// /api/focus/tasks/:id
//   GET /api/focus/categories
//   GET /api/focus/sessions         POST /api/focus/sessions
import { Router } from 'express';
import { query } from '../db.js';
import { handle } from '../helpers.js';

const router = Router();
const STUDENT_ID = 1; // the Focus page uses one demo student (see the students table)

// dates come from MySQL as "2026-12-08 10:30:00"; send them to React as ISO text
const toIso = (value) =>
  value ? new Date(String(value).replace(' ', 'T')).toISOString() : null;

// SQL that returns a task in the shape the React page uses
const TASK_SQL = `
  SELECT t.task_id AS id, t.title, c.category_name AS category, s.status_name AS status,
         t.created_at AS createdAt, t.completed_at AS completedAt
  FROM focus_tasks t
  JOIN focus_categories c ON c.category_id = t.category_id
  JOIN focus_task_statuses s ON s.status_id = t.status_id
  WHERE t.student_id = ? AND t.deleted_at IS NULL`;

const SESSION_SQL = `
  SELECT s.session_id AS id, s.task_id AS taskId, s.task_title_snapshot AS task,
         c.category_name AS type, s.session_type AS sessionType, s.duration_minutes AS duration,
         s.started_at AS startedAt, s.completed_at AS completedAt
  FROM focus_sessions s
  JOIN focus_tasks t ON t.task_id = s.task_id
  JOIN focus_categories c ON c.category_id = t.category_id
  WHERE t.student_id = ?`;

const showTask = (task) => ({
  ...task,
  createdAt: toIso(task.createdAt),
  completedAt: toIso(task.completedAt),
});
const showSession = (s) => ({
  ...s,
  startedAt: toIso(s.startedAt),
  completedAt: toIso(s.completedAt),
});
const fail = (res, code, message) =>
  res.status(code).json({ status: 'error', message });

async function findTask(id) {
  const rows = await query(`${TASK_SQL} AND t.task_id = ?`, [STUDENT_ID, id]);
  return rows[0] && showTask(rows[0]);
}

// Check the title and category sent by the page. Returns an error message or ''.
async function checkTask(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (title.length < 3 || title.length > 100)
    return 'Task title must contain 3 to 100 characters.';
  const found = await query(
    'SELECT category_id FROM focus_categories WHERE category_id = ?',
    [Number(body.categoryId)],
  );
  return found.length ? '' : 'Select a valid category.';
}

const duplicateMessage = (error) =>
  error.code === 'ER_DUP_ENTRY' ? 'A task with this title already exists.' : '';

router.get(
  '/tasks',
  handle(async (_req, res) => {
    const tasks = await query(
      `${TASK_SQL} ORDER BY t.created_at DESC, t.task_id DESC`,
      [STUDENT_ID],
    );
    res.json({ status: 'success', data: tasks.map(showTask) });
  }),
);

router.get(
  '/categories',
  handle(async (_req, res) => {
    const rows = await query(
      'SELECT category_id AS id, category_name AS name FROM focus_categories ORDER BY category_id',
    );
    res.json({ status: 'success', data: rows });
  }),
);

router.post(
  '/tasks',
  handle(async (req, res) => {
    const problem = await checkTask(req.body);
    if (problem) return fail(res, 400, problem);
    try {
      const result = await query(
        `INSERT INTO focus_tasks (student_id, category_id, status_id, title)
       VALUES (?, ?, (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Pending'), ?)`,
        [STUDENT_ID, Number(req.body.categoryId), req.body.title.trim()],
      );
      res.status(201).json({
        status: 'success',
        message: 'Task created successfully.',
        data: await findTask(result.insertId),
      });
    } catch (error) {
      const message = duplicateMessage(error);
      if (!message) throw error;
      fail(res, 409, message);
    }
  }),
);

router.put(
  '/tasks/:id',
  handle(async (req, res) => {
    const problem = await checkTask(req.body);
    if (problem) return fail(res, 400, problem);
    try {
      const result = await query(
        'UPDATE focus_tasks SET title = ?, category_id = ? WHERE task_id = ? AND student_id = ? AND deleted_at IS NULL',
        [
          req.body.title.trim(),
          Number(req.body.categoryId),
          req.params.id,
          STUDENT_ID,
        ],
      );
      if (!result.affectedRows) return fail(res, 404, 'Task not found.');
      res.json({
        status: 'success',
        message: 'Task updated successfully.',
        data: await findTask(req.params.id),
      });
    } catch (error) {
      const message = duplicateMessage(error);
      if (!message) throw error;
      fail(res, 409, message);
    }
  }),
);

// Tick or untick a task
router.patch(
  '/tasks/:id/complete',
  handle(async (req, res) => {
    if (typeof req.body.completed !== 'boolean')
      return fail(res, 400, 'Completed must be true or false.');
    const statusName = req.body.completed ? 'Completed' : 'Pending';
    const result = await query(
      `UPDATE focus_tasks
     SET status_id = (SELECT status_id FROM focus_task_statuses WHERE status_name = ?),
         completed_at = ${req.body.completed ? 'NOW()' : 'NULL'}
     WHERE task_id = ? AND student_id = ? AND deleted_at IS NULL`,
      [statusName, req.params.id, STUDENT_ID],
    );
    if (!result.affectedRows) return fail(res, 404, 'Task not found.');
    res.json({
      status: 'success',
      message: 'Task status updated.',
      data: await findTask(req.params.id),
    });
  }),
);

// Soft delete: the row stays in MySQL, only deleted_at is filled
router.delete(
  '/tasks/:id',
  handle(async (req, res) => {
    const result = await query(
      'UPDATE focus_tasks SET deleted_at = NOW() WHERE task_id = ? AND student_id = ? AND deleted_at IS NULL',
      [req.params.id, STUDENT_ID],
    );
    if (!result.affectedRows) return fail(res, 404, 'Task not found.');
    res.json({ status: 'success', message: 'Task deleted successfully.' });
  }),
);

router.get(
  '/sessions',
  handle(async (_req, res) => {
    const sessions = await query(
      `${SESSION_SQL} ORDER BY s.completed_at DESC, s.session_id DESC`,
      [STUDENT_ID],
    );
    res.json({ status: 'success', data: sessions.map(showSession) });
  }),
);

router.post(
  '/sessions',
  handle(async (req, res) => {
    const duration = Number(req.body.duration);
    const sessionType = String(req.body.sessionType || '').toUpperCase();
    if (!Number.isInteger(duration) || duration < 1 || duration > 180)
      return fail(res, 400, 'Duration must be between 1 and 180 minutes.');
    if (!['POMODORO', 'CUSTOM'].includes(sessionType))
      return fail(res, 400, 'Invalid focus session type.');

    const tasks = await query(
      'SELECT title FROM focus_tasks WHERE task_id = ? AND student_id = ? AND deleted_at IS NULL',
      [Number(req.body.taskId), STUDENT_ID],
    );
    if (!tasks.length) return fail(res, 404, 'Selected task was not found.');

    const startedAt = req.body.startedAt
      ? new Date(req.body.startedAt)
      : new Date(Date.now() - duration * 60000);
    if (Number.isNaN(startedAt.getTime()) || startedAt.getTime() > Date.now())
      return fail(res, 400, 'Invalid session start time.');

    const result = await query(
      `INSERT INTO focus_sessions (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
     VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        Number(req.body.taskId),
        tasks[0].title,
        sessionType,
        duration,
        startedAt,
      ],
    );
    const saved = await query(`${SESSION_SQL} AND s.session_id = ?`, [
      STUDENT_ID,
      result.insertId,
    ]);
    res.status(201).json({
      status: 'success',
      message: 'Focus session saved successfully.',
      data: showSession(saved[0]),
    });
  }),
);

export default router;
