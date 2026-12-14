// Dashboard "Tasks due soon".
//   GET /api/tasks     POST /api/tasks     PATCH /api/tasks/:id (tick / untick)
// DELETE /api/tasks/:id
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';

const router = Router();

router.get(
  '/',
  handle(async (req, res) => {
    const tasks = await query(
      'SELECT id, title, due_label AS dueLabel, completed FROM dashboard_tasks WHERE user_email = ? ORDER BY id',
      [userEmail(req)],
    );
    res.json(
      tasks.map((task) => ({ ...task, completed: Boolean(task.completed) })),
    ); // 1/0 -> true/false
  }),
);

router.post(
  '/',
  handle(async (req, res) => {
    const title = cleanText(req.body.title).slice(0, 150);
    const dueLabel = cleanText(req.body.dueLabel, 'Today').slice(0, 50);
    if (!title)
      return res.status(400).json({ error: 'Task title is required.' });

    const result = await query(
      'INSERT INTO dashboard_tasks (user_email, title, due_label) VALUES (?, ?, ?)',
      [userEmail(req), title, dueLabel],
    );
    res
      .status(201)
      .json({ id: result.insertId, title, dueLabel, completed: false });
  }),
);

const setCompleted = handle(async (req, res) => {
  const completed = Boolean(req.body.completed);
  await query(
    'UPDATE dashboard_tasks SET completed = ? WHERE id = ? AND user_email = ?',
    [completed ? 1 : 0, req.params.id, userEmail(req)],
  );
  res.json({ ok: true, completed });
});
router.patch('/:id', setCompleted);
router.put('/:id', setCompleted);

router.delete(
  '/:id',
  handle(async (req, res) => {
    await query('DELETE FROM dashboard_tasks WHERE id = ? AND user_email = ?', [
      req.params.id,
      userEmail(req),
    ]);
    res.json({ ok: true });
  }),
);

export default router;
