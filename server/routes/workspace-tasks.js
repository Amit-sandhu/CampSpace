// Workspace Task Manager REST API.
// This table is separate from both dashboard_tasks and the Focus DBMS tables.
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';

const router = Router();
const CATEGORIES = new Set(['Study', 'Academic', 'Learning', 'Personal']);
const SORT_COLUMNS = {
  createdAt: 'created_at',
  title: 'title',
};

function positiveInteger(value, fallback, maximum) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, maximum);
}

function validateTask(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const category = cleanText(body.category, 'Study');

  if (title.length < 3 || title.length > 100) {
    return { error: 'Task title must contain between 3 and 100 characters.' };
  }
  if (!CATEGORIES.has(category)) {
    return { error: 'Select a valid task category.' };
  }
  return { title, category };
}

async function findTask(id, email) {
  const rows = await query(
    `SELECT id, title, category, completed, created_at AS createdAt
     FROM workspace_api_tasks
     WHERE id = ? AND user_email = ?`,
    [id, email]
  );
  if (!rows.length) return null;
  return { ...rows[0], completed: Boolean(rows[0].completed) };
}

async function isDuplicate(title, email, exceptId = null) {
  const rows = await query(
    `SELECT id FROM workspace_api_tasks
     WHERE user_email = ? AND LOWER(title) = LOWER(?) AND (? IS NULL OR id <> ?)
     LIMIT 1`,
    [email, title, exceptId, exceptId]
  );
  return rows.length > 0;
}

router.get('/', handle(async (req, res) => {
  const email = userEmail(req);
  const page = positiveInteger(req.query.page, 1, 100000);
  const limit = positiveInteger(req.query.limit, 5, 100);
  const offset = (page - 1) * limit;
  const search = cleanText(req.query.search).slice(0, 100);
  const category = cleanText(req.query.category, 'all');
  const status = cleanText(req.query.status, 'all');
  const sort = SORT_COLUMNS[req.query.sort] || SORT_COLUMNS.createdAt;
  const direction = String(req.query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const conditions = ['user_email = ?'];
  const values = [email];

  if (search) {
    conditions.push('title LIKE ?');
    values.push(`%${search}%`);
  }
  if (category !== 'all' && CATEGORIES.has(category)) {
    conditions.push('category = ?');
    values.push(category);
  }
  if (status === 'completed') conditions.push('completed = 1');
  if (status === 'pending') conditions.push('completed = 0');

  const where = conditions.join(' AND ');
  const [countRows, tasks] = await Promise.all([
    query(`SELECT COUNT(*) AS total FROM workspace_api_tasks WHERE ${where}`, values),
    query(
      `SELECT id, title, category, completed, created_at AS createdAt
       FROM workspace_api_tasks
       WHERE ${where}
       ORDER BY ${sort} ${direction}, id DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    ),
  ]);

  res.json({
    data: tasks.map((task) => ({ ...task, completed: Boolean(task.completed) })),
    total: Number(countRows[0]?.total || 0),
  });
}));

router.post('/', handle(async (req, res) => {
  const checked = validateTask(req.body || {});
  if (checked.error) return res.status(400).json({ error: checked.error });

  const email = userEmail(req);
  if (await isDuplicate(checked.title, email)) {
    return res.status(409).json({ error: 'A task with this title already exists.' });
  }

  const result = await query(
    `INSERT INTO workspace_api_tasks (user_email, title, category)
     VALUES (?, ?, ?)`,
    [email, checked.title, checked.category]
  );
  res.status(201).json(await findTask(result.insertId, email));
}));

router.put('/:id', handle(async (req, res) => {
  const checked = validateTask(req.body || {});
  if (checked.error) return res.status(400).json({ error: checked.error });

  const email = userEmail(req);
  const existing = await findTask(req.params.id, email);
  if (!existing) return res.status(404).json({ error: 'Task not found.' });
  if (await isDuplicate(checked.title, email, req.params.id)) {
    return res.status(409).json({ error: 'A task with this title already exists.' });
  }

  await query(
    `UPDATE workspace_api_tasks
     SET title = ?, category = ?, completed = ?
     WHERE id = ? AND user_email = ?`,
    [checked.title, checked.category, req.body.completed ? 1 : 0, req.params.id, email]
  );
  res.json(await findTask(req.params.id, email));
}));

router.patch('/:id/complete', handle(async (req, res) => {
  if (typeof req.body.completed !== 'boolean') {
    return res.status(400).json({ error: 'Completed must be true or false.' });
  }
  const result = await query(
    `UPDATE workspace_api_tasks SET completed = ?
     WHERE id = ? AND user_email = ?`,
    [req.body.completed ? 1 : 0, req.params.id, userEmail(req)]
  );
  if (!result.affectedRows) return res.status(404).json({ error: 'Task not found.' });
  res.json(await findTask(req.params.id, userEmail(req)));
}));

router.delete('/:id', handle(async (req, res) => {
  const result = await query(
    'DELETE FROM workspace_api_tasks WHERE id = ? AND user_email = ?',
    [req.params.id, userEmail(req)]
  );
  if (!result.affectedRows) return res.status(404).json({ error: 'Task not found.' });
  res.json({ success: true });
}));

export default router;
