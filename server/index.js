// CampSpace backend: starts the web server (Express) and connects it to MySQL.
//
//   npm run server   ->   http://127.0.0.1:5000
//
// Each feature has its own small file in server/routes/. The URL a file answers to is listed below.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectToDatabase, query } from './db.js';
import { handle } from './helpers.js';

import authRoutes from './routes/auth.js';
import notesRoutes from './routes/notes.js';
import snippetsRoutes from './routes/snippets.js';
import eventsRoutes from './routes/events.js';
import tasksRoutes from './routes/tasks.js';
import workspaceTasksRoutes from './routes/workspace-tasks.js';
import campusChatRoutes from './routes/campus-chat.js';
import aiChatsRoutes from './routes/ai-chats.js';
import layoutsRoutes from './routes/layouts.js';
import focusRoutes from './routes/focus.js';
import codeRoutes, { prepareCodeRunner } from './routes/code.js';
import merchRoutes from './merch/routes.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '127.0.0.1';

const app = express();
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((url) => url.trim()),
  }),
);
app.use(express.json({ limit: '2mb' }));

// URL -> file that handles it
app.use('/api/auth', authRoutes); //                 sign up, log in
app.use('/api/notes', notesRoutes); //               Notepad
app.use('/api/snippets', snippetsRoutes); //         Code Editor: saved code
app.use('/api/events', eventsRoutes); //             Calendar
app.use('/api/tasks', tasksRoutes); //               Dashboard tasks
app.use('/api/workspace-tasks', workspaceTasksRoutes); // Workspace Task Manager
app.use('/api/campus-chat', campusChatRoutes); //    Campus Chat
app.use('/api/merch', merchRoutes); //                 Merch store and order history
app.use('/api/ai-chats', aiChatsRoutes); //          Cami AI chats
app.use('/api/layouts', layoutsRoutes); //           saved window layouts
app.use('/api/focus', focusRoutes); //               Focus page: tasks and timer sessions
app.use('/api', codeRoutes); //                      /api/run, /api/languages, /api/runs

// Is the server (and MySQL) alive?
app.get(
  '/api/health',
  handle(async (_req, res) => {
    await query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  }),
);

// Unknown /api/... address -> JSON (not Express's default HTML page)
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'API route not found' }),
);

// Any error thrown by a route ends up here, so one bad query never crashes the server
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Server error' });
});

try {
  await connectToDatabase();
  console.log('MySQL connected.');
  await prepareCodeRunner();
  app.listen(PORT, HOST, () =>
    console.log(`CampSpace API running at http://${HOST}:${PORT}`),
  );
} catch (error) {
  console.error('Failed to start:', error.message);
  console.error(
    'Is MySQL running, and are DB_USER / DB_PASSWORD in the .env file correct?',
  );
  process.exit(1);
}
