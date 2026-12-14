# CampSpace — Final Team Integration Notes

## Integrated structure

The final project uses the original CampSpace application shell and the shared `server/` Express backend. The Focus module is located under `src/apps/focus/`; its MySQL implementation is isolated in `server/routes/focus.js` and the Focus-owned tables in `database/sql/` and `server/schema.sql`.

## Module ownership and data boundaries

| Feature | Frontend | Data source |
|---|---|---|
| Main Workspace apps | `src/apps/` | Shared Express/MySQL backend, browser APIs or local state as implemented by each app |
| Workspace Task Manager | `src/apps/workspace-tools/ApiTasksPanel.jsx` | MySQL `workspace_api_tasks` through `/api/workspace-tasks` |
| GitHub Explorer | `src/apps/workspace-tools/GitHubExplorer.jsx` | GitHub public API and browser cache |
| Focus tasks | `src/apps/focus/` | MySQL Focus tables through `/api/focus/tasks` |
| Focus sessions | `src/apps/focus/` | MySQL `focus_sessions` through `/api/focus/sessions` |
| Focus task history | Database triggers | MySQL `focus_task_activity` |

The Workspace Task Manager, Workspace Dashboard task summary and Focus task list use separate tables. Do not redirect the Workspace Task Manager to Focus tables or mix Workspace CRUD into `server/routes/focus.js`.

## Important shared files

Coordinate changes to these files with the team:

- `src/App.jsx` — route tree, authentication provider and top-level layout.
- `src/apps/index.js` — Workspace app exports.
- `src/pages/WorkspacePage.jsx` and `src/pages/workspace.css` — desktop-style Workspace and dock.
- `server/index.js` — Express route mounting.
- `server/db.js` and `server/schema.sql` — shared database setup and application table definitions.
- `.env.example` — documented local configuration only; never add the real `.env` file to a shared ZIP.

## Local handoff procedure

1. Extract the project and open a terminal in the folder containing `package.json`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set the local MySQL username/password.
4. Start MySQL Server.
5. Run `npm run dev:all`.
6. Open Vite's local URL (normally `http://localhost:5173`).
7. Verify `/dashboard`, `/focus` and the full `/workspace` page before presenting.

## Demonstration ownership

The Focus contribution can be shown in `src/apps/focus/`, `server/routes/focus.js`, `server/schema.sql` and `database/`. Workspace can be shown in `src/pages/WorkspaceToolsPage.jsx`, `src/apps/workspace-tools/` and `server/routes/workspace-tasks.js`. The sidebar route is configured in `src/apps/sidebar/Sidebar.jsx` and `src/App.jsx`. The main Workspace shell and app dock are in `src/pages/WorkspacePage.jsx` and `src/lib/main.js`.

## Current limitations

The Focus API uses demonstration student ID `1`. The browser email header is not secure authorization. The local code runner is not a production sandbox. The current run configuration is local development and does not claim a hosted deployment.
