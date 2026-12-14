// Cami AI / AI Chat: saved conversations.
//   GET /api/ai-chats      POST /api/ai-chats (create or update one)      DELETE /api/ai-chats/:id
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';
import { DEFAULT_LOCATION, saveCopyToFolder } from '../save-to-folder.js';

const router = Router();

router.get(
  '/',
  handle(async (req, res) => {
    const chats = await query(
      `SELECT session_key AS id, title, messages_json AS messages, storage_location AS storageLocation
     FROM ai_chats WHERE user_email = ? ORDER BY updated_at DESC LIMIT 50`,
      [userEmail(req)],
    );
    // messages are stored as JSON text; turn them back into a real list
    res.json(
      chats.map((chat) => ({ ...chat, messages: parseList(chat.messages) })),
    );
  }),
);

function parseList(text) {
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

router.post(
  '/',
  handle(async (req, res) => {
    const sessionKey = cleanText(
      String(req.body.id ?? ''),
      String(Date.now()),
    ).slice(0, 64);
    const title = cleanText(req.body.title, 'Cami Chat').slice(0, 150);
    const messagesJson = JSON.stringify(
      Array.isArray(req.body.messages) ? req.body.messages : [],
    );
    const location = cleanText(req.body.storageLocation, DEFAULT_LOCATION);

    // Same user + same chat id -> update the saved chat instead of adding a second one
    await query(
      `INSERT INTO ai_chats (user_email, session_key, title, messages_json, storage_location)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE title = VALUES(title), messages_json = VALUES(messages_json),
                             storage_location = VALUES(storage_location)`,
      [userEmail(req), sessionKey, title, messagesJson, location],
    );
    const savedToDisk = await saveCopyToFolder(
      location,
      `cami_chat_${sessionKey}.json`,
      messagesJson,
    );
    res.json({ ok: true, storageLocation: location, savedToDisk });
  }),
);

router.delete(
  '/:sessionKey',
  handle(async (req, res) => {
    await query(
      'DELETE FROM ai_chats WHERE user_email = ? AND session_key = ?',
      [userEmail(req), req.params.sessionKey],
    );
    res.json({ ok: true });
  }),
);

export default router;
