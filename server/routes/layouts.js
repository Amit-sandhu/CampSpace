// Saved window layouts of the workspace.
//   GET /api/layouts      POST /api/layouts { name, layout }      DELETE /api/layouts/:name
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle, userEmail } from '../helpers.js';

const router = Router();

// Answers with an object like { "My layout": { ...windows }, "Study": { ... } }
router.get(
  '/',
  handle(async (req, res) => {
    const rows = await query(
      'SELECT layout_name, layout_json FROM workspace_layouts WHERE user_email = ? ORDER BY updated_at DESC',
      [userEmail(req)],
    );
    const layouts = {};
    for (const row of rows) {
      try {
        layouts[row.layout_name] = JSON.parse(row.layout_json);
      } catch {
        layouts[row.layout_name] = {};
      }
    }
    res.json(layouts);
  }),
);

router.post(
  '/',
  handle(async (req, res) => {
    const name = cleanText(req.body.name).slice(0, 60);
    if (!name) return res.status(400).json({ error: 'Layout name required' });

    const layoutJson = JSON.stringify(req.body.layout ?? {});
    await query(
      `INSERT INTO workspace_layouts (user_email, layout_name, layout_json) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE layout_json = VALUES(layout_json)`,
      [userEmail(req), name, layoutJson],
    );
    res.json({ ok: true });
  }),
);

router.delete(
  '/:name',
  handle(async (req, res) => {
    await query(
      'DELETE FROM workspace_layouts WHERE user_email = ? AND layout_name = ?',
      [userEmail(req), req.params.name],
    );
    res.json({ ok: true });
  }),
);

export default router;
