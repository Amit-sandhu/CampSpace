// Calendar app.   GET /api/events      POST /api/events      DELETE /api/events/:id
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';

const router = Router();

router.get(
  '/',
  handle(async (req, res) => {
    res.json(
      await query(
        `SELECT id, event_date AS eventDate, title, event_time AS eventTime
     FROM calendar_events WHERE user_email = ? ORDER BY event_date, id`,
        [userEmail(req)],
      ),
    );
  }),
);

router.post(
  '/',
  handle(async (req, res) => {
    const eventDate = cleanText(req.body.eventDate); // looks like 2026-12-31
    const title = cleanText(req.body.title).slice(0, 150);
    const eventTime = cleanText(req.body.eventTime, 'All Day').slice(0, 30);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || !title) {
      return res
        .status(400)
        .json({ error: 'Event date and title are required.' });
    }
    const result = await query(
      'INSERT INTO calendar_events (user_email, event_date, title, event_time) VALUES (?, ?, ?, ?)',
      [userEmail(req), eventDate, title, eventTime],
    );
    res.status(201).json({ id: result.insertId, eventDate, title, eventTime });
  }),
);

router.delete(
  '/:id',
  handle(async (req, res) => {
    await query('DELETE FROM calendar_events WHERE id = ? AND user_email = ?', [
      req.params.id,
      userEmail(req),
    ]);
    res.json({ ok: true });
  }),
);

export default router;
