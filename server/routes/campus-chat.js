// Campus Chat: cursor pagination, personal deletion, sender deletion and demo batches.
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';
import { DEFAULT_LOCATION, saveCopyToFolder } from '../save-to-folder.js';
const router = Router();
// The columns every message query returns (each piece ends with a space or comma on purpose).
const selectFields =
  'm.id, ' +
  'm.author_email AS authorEmail, ' +
  'm.author_name AS author, ' +
  'm.message_text AS text, ' +
  'm.storage_location AS storageLocation, ' +
  'm.created_at AS createdAt';

router.get(
  '/',
  handle(async (req, res) => {
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 15),
    );
    const beforeId = Number.parseInt(req.query.beforeId, 10);
    const cursor =
      Number.isFinite(beforeId) && beforeId > 0 ? 'AND m.id < ?' : '';
    const params = cursor
      ? [userEmail(req), beforeId, limit + 1]
      : [userEmail(req), limit + 1];
    const rows = await query(
      `SELECT ${selectFields} FROM campus_messages m ` +
        'WHERE NOT EXISTS (' +
        'SELECT 1 FROM campus_message_deletions d ' +
        'WHERE d.message_id=m.id AND d.user_email=?' +
        `) ${cursor} ORDER BY m.id DESC LIMIT ?`,
      params,
    );
    const hasMore = rows.length > limit;
    const batch = rows.slice(0, limit).reverse();
    const countRows = await query(
      'SELECT COUNT(*) AS totalCount FROM campus_messages m ' +
        'WHERE NOT EXISTS (' +
        'SELECT 1 FROM campus_message_deletions d ' +
        'WHERE d.message_id=m.id AND d.user_email=?' +
        ')',
      [userEmail(req)],
    );
    res.json({
      messages: batch,
      hasMore,
      nextBeforeId: batch.length ? batch[0].id : null,
      totalCount: Number(countRows[0]?.totalCount || 0),
    });
  }),
);

router.post(
  '/',
  handle(async (req, res) => {
    const email = userEmail(req);
    const author = cleanText(req.body.author, 'Student');
    const text = cleanText(req.body.text);
    const location = cleanText(req.body.storageLocation, DEFAULT_LOCATION);
    if (!text)
      return res.status(400).json({ error: 'Message text cannot be empty' });
    const result = await query(
      'INSERT INTO campus_messages ' +
        '(author_email, author_name, message_text, storage_location) ' +
        'VALUES (?, ?, ?, ?)',
      [email, author, text, location],
    );
    const savedToDisk = await saveCopyToFolder(
      location,
      'campus_chat_log.txt',
      `${author}: ${text}`,
      { append: true },
    );
    res
      .status(201)
      .json({ id: result.insertId, storageLocation: location, savedToDisk });
  }),
);

router.post(
  '/demo-batch',
  handle(async (req, res) => {
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    if (messages.length !== 100)
      return res
        .status(400)
        .json({ error: 'A demo batch must contain exactly 100 messages.' });
    const values = messages.map((item) => [
      cleanText(item.authorEmail, 'demo@dummyjson.local'),
      cleanText(item.author, 'Demo Student'),
      cleanText(item.text, 'Hello from campus.'),
      cleanText(item.storageLocation, DEFAULT_LOCATION),
    ]);
    await query(
      'INSERT INTO campus_messages ' +
        '(author_email, author_name, message_text, storage_location) ' +
        'VALUES ?',
      [values],
    );
    res
      .status(201)
      .json({ inserted: values.length, source: 'DummyJSON users API' });
  }),
);

// Hide a message only for the current user.
router.delete(
  '/:id/for-me',
  handle(async (req, res) => {
    const id = Number(req.params.id);
    await query(
      'INSERT IGNORE INTO campus_message_deletions (message_id, user_email) ' +
        'SELECT id, ? FROM campus_messages WHERE id = ?',
      [userEmail(req), id],
    );
    res.json({ deleted: true, scope: 'me' });
  }),
);

// Only the original sender can remove a message for everyone.
router.delete(
  '/:id/for-everyone',
  handle(async (req, res) => {
    const result = await query(
      'DELETE FROM campus_messages WHERE id = ? AND author_email = ?',
      [Number(req.params.id), userEmail(req)],
    );
    if (!result.affectedRows)
      return res.status(403).json({
        error: 'Only the sender can delete this message for everyone.',
      });
    res.json({ deleted: true, scope: 'everyone' });
  }),
);

// Clear this user's view of the board without deleting other users' history.
router.delete(
  '/clear',
  handle(async (req, res) => {
    await query(
      'INSERT IGNORE INTO campus_message_deletions (message_id, user_email) ' +
        'SELECT id, ? FROM campus_messages',
      [userEmail(req)],
    );
    res.json({ cleared: true });
  }),
);
export default router;
