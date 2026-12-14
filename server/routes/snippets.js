// Code Editor: saved code.
//   GET /api/snippets        list      POST /api/snippets      create
//   GET /api/snippets/:id    open one  PUT /api/snippets/:id   update      DELETE /api/snippets/:id
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';
import { DEFAULT_LOCATION, saveCopyToFolder } from '../save-to-folder.js';
import { LANGUAGES } from '../code-runner/languages.js';
import { LIMITS } from '../code-runner/limits.js';

const router = Router();

// File ending for the optional folder copy, e.g. python -> "py"
const SPECIAL_ENDINGS = {
  mysql: 'sql',
  html: 'html',
  css: 'css',
  react: 'jsx',
};
const fileNameFor = (title, language) =>
  `${title}.${SPECIAL_ENDINGS[language] || LANGUAGES[language].file.split('.').pop()}`;

// Check what the browser sent. Returns { error } or the clean values.
function readSnippet(body) {
  const title = cleanText(body.title).slice(0, 120);
  const { language, code } = body;
  if (!title) return { error: 'Give the snippet a title' };
  if (!LANGUAGES[language]) return { error: 'Unknown language' };
  if (typeof code !== 'string' || Buffer.byteLength(code) > LIMITS.maxCode)
    return { error: 'Code missing or too large' };
  return {
    title,
    language,
    code,
    location: cleanText(body.storageLocation, DEFAULT_LOCATION),
  };
}

router.get(
  '/',
  handle(async (req, res) => {
    res.json(
      await query(
        `SELECT id, title, language, storage_location AS storageLocation, updated_at AS updatedAt
     FROM snippets WHERE user_email = ? ORDER BY updated_at DESC LIMIT 100`,
        [userEmail(req)],
      ),
    );
  }),
);

router.get(
  '/:id',
  handle(async (req, res) => {
    const [snippet] = await query(
      `SELECT id, title, language, code, storage_location AS storageLocation
     FROM snippets WHERE id = ? AND user_email = ?`,
      [req.params.id, userEmail(req)],
    );
    if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
    res.json(snippet);
  }),
);

router.post(
  '/',
  handle(async (req, res) => {
    const s = readSnippet(req.body);
    if (s.error) return res.status(400).json({ error: s.error });

    const result = await query(
      'INSERT INTO snippets (user_email, title, language, code, storage_location) VALUES (?, ?, ?, ?, ?)',
      [userEmail(req), s.title, s.language, s.code, s.location],
    );
    const savedToDisk = await saveCopyToFolder(
      s.location,
      fileNameFor(s.title, s.language),
      s.code,
    );
    res.status(201).json({
      id: result.insertId,
      title: s.title,
      language: s.language,
      storageLocation: s.location,
      savedToDisk,
    });
  }),
);

router.put(
  '/:id',
  handle(async (req, res) => {
    const s = readSnippet(req.body);
    if (s.error) return res.status(400).json({ error: s.error });

    const result = await query(
      'UPDATE snippets SET title = ?, language = ?, code = ?, storage_location = ? WHERE id = ? AND user_email = ?',
      [s.title, s.language, s.code, s.location, req.params.id, userEmail(req)],
    );
    if (!result.affectedRows)
      return res.status(404).json({ error: 'Snippet not found' });

    const savedToDisk = await saveCopyToFolder(
      s.location,
      fileNameFor(s.title, s.language),
      s.code,
    );
    res.json({
      id: Number(req.params.id),
      title: s.title,
      language: s.language,
      storageLocation: s.location,
      savedToDisk,
    });
  }),
);

router.delete(
  '/:id',
  handle(async (req, res) => {
    const result = await query(
      'DELETE FROM snippets WHERE id = ? AND user_email = ?',
      [req.params.id, userEmail(req)],
    );
    if (!result.affectedRows)
      return res.status(404).json({ error: 'Snippet not found' });
    res.json({ ok: true });
  }),
);

export default router;
