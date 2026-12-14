// Notepad app. Each user has one note.   GET /api/notes      POST /api/notes (save)
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';
import { DEFAULT_LOCATION, saveCopyToFolder } from '../save-to-folder.js';

const router = Router();

router.get(
  '/',
  handle(async (req, res) => {
    const [note] = await query(
      `SELECT id, title, content, storage_location AS storageLocation, updated_at AS updatedAt
     FROM notes WHERE user_email = ? ORDER BY updated_at DESC LIMIT 1`,
      [userEmail(req)],
    );
    res.json(note || { content: '', storageLocation: DEFAULT_LOCATION });
  }),
);

const saveNote = handle(async (req, res) => {
  const email = userEmail(req);
  const title = cleanText(req.body.title, 'Quick Note');
  const content = typeof req.body.content === 'string' ? req.body.content : '';
  const location = cleanText(req.body.storageLocation, DEFAULT_LOCATION);

  const [existing] = await query(
    'SELECT id FROM notes WHERE user_email = ? LIMIT 1',
    [email],
  );
  if (existing) {
    await query(
      'UPDATE notes SET title = ?, content = ?, storage_location = ? WHERE id = ?',
      [title, content, location, existing.id],
    );
  } else {
    await query(
      'INSERT INTO notes (user_email, title, content, storage_location) VALUES (?, ?, ?, ?)',
      [email, title, content, location],
    );
  }

  const savedToDisk = await saveCopyToFolder(
    location,
    'campspace_note.txt',
    content,
  );
  res.json({ ok: true, storageLocation: location, savedToDisk });
});
router.post('/', saveNote);
router.put('/', saveNote);

export default router;
