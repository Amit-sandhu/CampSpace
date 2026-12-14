# CampSpace — Project Architecture

## 1. Application overview

CampSpace is a React/Vite single-page application. React Router selects the top-level Dashboard, Focus and Workspace pages. The Dashboard retains the friends’ desktop-style app windows; the new Workspace page presents the Task Manager and GitHub Explorer as full-page sections.

```text
React + Vite frontend (:5173)
  ├── Dashboard (`/dashboard`)
  │     ├── Dashboard, Calendar, Notepad, Calculator
  │     └── Code Editor, AI Chat, Campus Chat, Class Session, Chalkpad
  ├── Focus (`/focus`)
  │     ├── Today Tasks -> /api/focus/tasks
  │     ├── Focus Timer -> /api/focus/sessions
  │     └── Recent Sessions, Productivity Overview, Focus Insights
  └── Workspace (`/workspace`)
        ├── Task Manager -> /api/workspace-tasks
        └── GitHub Explorer -> GitHub public REST API

                         HTTP / JSON
                              |
                              v
                    Express server (:5000)
                              |
                              v
                    MySQL campspace_db
```

## 2. Frontend structure

- `src/main.jsx` mounts React.
- `src/App.jsx` declares routes, protected workspace layout, authentication context and Redux provider.
- `src/apps/` contains the Workspace applications and Focus module.
- `src/apps/focus/` owns Focus components, state, date helpers and API clients.
- `src/pages/WorkspaceToolsPage.jsx` renders the full-page Workspace route.
- `src/apps/workspace-tools/` contains the API Task Manager and GitHub Explorer components.
- `src/lib/api.js` is the shared frontend client for the Express backend. It sends JSON and the current prototype user email header.

## 3. Backend structure

- `server/index.js` creates the Express app and mounts feature-specific route modules.
- `server/db.js` creates the MySQL database if it does not exist, runs `server/schema.sql`, and exposes the shared connection pool/query helper.
- `server/helpers.js` contains small request helpers for text cleanup, demo user identification and async error forwarding.
- `server/routes/` contains independent routes for authentication, notes, snippets, calendar events, dashboard tasks, Workspace Task Manager, Focus, chats, layouts and class sessions.
- `server/code-runner/` contains local code execution support.

## 4. MySQL data ownership

The main application tables support CampSpace's Workspace applications. The Focus module has a separate set of five DBMS-owned tables:

| Table | Purpose |
|---|---|
| `focus_categories` | Category lookup values |
| `focus_task_statuses` | Pending/Completed lookup values |
| `focus_tasks` | Student-owned Focus tasks and soft-delete state |
| `focus_sessions` | Completed timer sessions linked to Focus tasks |
| `focus_task_activity` | Audit trail for Focus task changes |

The group-level `students` table is a shared dependency. The Focus module expects `students.student_id` to be a `BIGINT UNSIGNED` primary key and currently uses demo student ID `1`.

The Workspace Task Manager uses its own `workspace_api_tasks` table. It does not read or write `focus_tasks`. The Workspace Dashboard's task list uses `dashboard_tasks`, also separately from Focus tasks. This separation avoids one page changing another page's task records or schema assumptions.

## 5. Key data flows

### Focus tasks

1. `FocusApp.jsx` requests active tasks from `GET /api/focus/tasks`.
2. `TodayTasks.jsx` calls the Focus API helper for create, edit, completion and soft deletion.
3. `server/routes/focus.js` validates the request and uses parameterized SQL against `focus_tasks` and lookup tables.
4. The database stores deletion with `deleted_at`, while triggers record lifecycle changes in `focus_task_activity`.

### Focus timer sessions

1. The user chooses a task and runs Pomodoro or Custom mode.
2. On successful completion, `FocusPage.jsx` calls `POST /api/focus/sessions`.
3. The API verifies the selected active task and writes a completed session to `focus_sessions`.
4. The saved row is returned to the frontend and shown in the session history/analytics.

### Workspace Task Manager

1. `ApiTasksPanel.jsx` calls `taskApi.js`.
2. `taskApi.js` uses the shared `src/lib/api.js` client.
3. `server/routes/workspace-tasks.js` performs REST CRUD and server-side search, category/status filtering, sorting and pagination against `workspace_api_tasks`.
4. Data is scoped by the prototype user email header.

### GitHub Explorer

The component requests public user and repository data from `https://api.github.com`. It supports repository pagination and keeps a time-limited profile/repository cache in browser localStorage. GitHub data is not stored in CampSpace's MySQL database.

## 6. Local-development boundaries

The application is configured for localhost development: Vite on port `5173`, Express on port `5000`, and MySQL on port `3306`. The server-provided email header is a prototype ownership mechanism, not production-grade authentication. The Focus API's fixed student ID and the local code runner should be explained as demonstration constraints during evaluation.
