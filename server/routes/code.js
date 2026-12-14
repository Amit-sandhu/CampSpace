// Code Editor: run code on the server.
//   GET  /api/languages   which languages this computer can run
//   POST /api/run         { language, code, stdin }  ->  { stdout, stderr, exitCode, ... }
//   GET  /api/runs        the user's recent runs
import { Router } from 'express';
import { query } from '../db.js';
import { handle, userEmail } from '../helpers.js';
import { detectLanguages } from '../code-runner/languages.js';
import { runCode } from '../code-runner/run-process.js';
import {
  runSql,
  sandboxConfigured,
  getSandboxPool,
} from '../code-runner/run-sql.js';
import { LIMITS } from '../code-runner/limits.js';

const router = Router();

let languages = {}; // filled in by prepareCodeRunner() when the server starts
let runsInProgress = 0;

// Called once at startup: finds out which compilers / interpreters are installed.
export async function prepareCodeRunner() {
  let sqlReady = false;
  if (sandboxConfigured()) {
    try {
      await getSandboxPool().query('SELECT 1');
      sqlReady = true;
    } catch (error) {
      console.warn(
        `MYSQL language disabled - sandbox user could not connect: ${error.message}`,
      );
    }
  }

  languages = detectLanguages({ sqlReady });
  const all = Object.values(languages);
  console.log(
    `Runnable languages: ${all
      .filter((l) => l.runnable)
      .map((l) => l.id)
      .join(', ')}`,
  );
  const missing = all
    .filter((l) => l.mode !== 'preview' && !l.runnable)
    .map((l) => l.id);
  if (missing.length)
    console.log(`Not installed / unavailable: ${missing.join(', ')}`);
}

// A simple limit of requests per minute for each visitor (no extra package needed)
const recentHits = new Map();
function rateLimit(maxRequests, windowMs) {
  return (req, res, next) => {
    const now = Date.now();
    const hits = (recentHits.get(req.ip) || []).filter(
      (time) => now - time < windowMs,
    );
    if (hits.length >= maxRequests)
      return res
        .status(429)
        .json({ error: 'Too many requests, slow down a little.' });
    recentHits.set(req.ip, [...hits, now]);
    next();
  };
}

router.get('/languages', (_req, res) => {
  res.json(
    Object.values(languages).map(({ tools, ...publicInfo }) => publicInfo),
  );
});

router.post(
  '/run',
  rateLimit(30, 60_000),
  handle(async (req, res) => {
    const { language, code, stdin = '' } = req.body;
    const lang = languages[language];

    if (!lang)
      return res.status(400).json({ error: `Unknown language "${language}"` });
    if (typeof code !== 'string' || !code.trim())
      return res.status(400).json({ error: 'No code to run' });
    if (Buffer.byteLength(code) > LIMITS.maxCode)
      return res.status(413).json({ error: 'Code is too large' });
    if (lang.mode === 'preview')
      return res.status(400).json({
        error: `${lang.label} is previewed in the browser, not run on the server`,
      });
    if (!lang.runnable)
      return res
        .status(501)
        .json({ error: `${lang.label} is not available: ${lang.reason}` });
    if (runsInProgress >= LIMITS.maxConcurrent)
      return res
        .status(503)
        .json({ error: 'Server is busy, try again in a moment.' });

    const email = userEmail(req);
    runsInProgress++;
    try {
      const result =
        lang.mode === 'sql'
          ? await runSql({ code, email, timeoutMs: LIMITS.timeoutMs })
          : await runCode({
              language,
              code,
              stdin: String(stdin).slice(0, 10000),
              tools: lang.tools,
              limits: LIMITS,
            });

      // Keep a history of runs. If this fails, the user still gets their output.
      query(
        `INSERT INTO runs (user_email, language, code, stdin_text, stdout_text, stderr_text, exit_code, timed_out, duration_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          email,
          language,
          code,
          stdin || null,
          result.stdout,
          result.stderr,
          result.exitCode,
          result.timedOut ? 1 : 0,
          result.durationMs,
        ],
      ).catch((error) =>
        console.error('Could not save run history:', error.message),
      );

      res.json(result);
    } finally {
      runsInProgress--;
    }
  }),
);

router.get(
  '/runs',
  handle(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    res.json(
      await query(
        `SELECT id, language, exit_code AS exitCode, timed_out AS timedOut, duration_ms AS durationMs, created_at AS createdAt
     FROM runs WHERE user_email = ? ORDER BY id DESC LIMIT ?`,
        [userEmail(req), limit],
      ),
    );
  }),
);

export default router;
