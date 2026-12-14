<div align="center">

<img src="public/images/readme_logo.png" alt="CampSpace Logo" width="450" />

# CampSpace
**Organize. Collaborate. Achieve more.**

A student workspace that brings productivity, communication, study tools and project work into one application.

</div>

---

## Overview

CampSpace is a React single-page application with a Node.js/Express backend and MySQL database. The workspace provides student tools such as a dashboard, calendar, notes, code editor, chats and a dedicated Workspace page. The Focus module provides a MySQL-backed task manager, Pomodoro/custom timer, session history and productivity insights.

## Main features

- **Dashboard:** dashboard, calendar, notepad, calculator, code editor, AI chat, campus chat, class sessions and Chalkpad.
- **Workspace page:** a dedicated full page, linked directly below Focus in the sidebar, with Task Manager and GitHub Explorer displayed as separate sections. The Task Manager supports create, edit, complete, delete, search, category/status filters, sorting, pagination and infinite scroll. GitHub Explorer supports public profile and repository lookup.
- **Focus:** MySQL-backed task CRUD, duplicate-title validation, categories, completion status, soft deletion and task activity history.
- **Focus Timer:** Pomodoro and custom sessions linked to a selected Focus task. Completed sessions are saved to MySQL.
- **Productivity:** recent sessions, date-aware weekly overview and focus insights.
- **FEE learning lab:** isolated React examples at `/fee-syllabus`.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Redux Toolkit, JavaScript, HTML and CSS |
| Backend | Node.js and Express 4 |
| Database | MySQL 8, using `mysql2/promise` |
| External API | GitHub public REST API |
| Code execution | Local Node server code runner; see the security warning in `README_BACKEND.md` |

## Project structure

```text
index.html
src/
  App.jsx                         Routes and application providers
  apps/                           Workspace apps and Focus module
    focus/                        Focus dashboard and MySQL API clients
    workspace-tools/              Task Manager and GitHub Explorer components
  pages/                          Login, Dashboard, full Workspace and legacy tool routes
  lib/api.js                      Shared Express API client
  fee-syllabus/                   FEE syllabus learning lab
server/
  index.js                        Express entry point and API routes
  db.js                           Shared MySQL connection pool
  schema.sql                      Application database schema
  routes/                         One route module per feature
  code-runner/                    Code execution support
  save-to-folder.js               Local file-saving helper
database/
  sql/                            MySQL scripts (Parts 4, 5 and 6)
  reports/                        Case study, ERDs, schema and normalization
  guides/                         Workbench instructions and SQL use cases
docs/                             Architecture, setup, evaluation and handoff notes
public/                            Application images, videos and static assets
```

## Run locally

### Requirements

- Node.js 22 or newer and npm.
- MySQL Server 8.0.x.
- MySQL Workbench is recommended for reviewing the DBMS scripts.

### 1. Configure MySQL

Copy `.env.example` to `.env`, then enter your local MySQL connection details. Keep `.env` private; it is excluded from the submission archive.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux**

```bash
cp .env.example .env
```

The Express server creates the `campspace_db` database and application tables from `server/schema.sql` when it starts. The Focus DBMS SQL scripts in `database/sql/` are included separately for Workbench execution and academic demonstration.

### 2. Install and start

```bash
npm install
npm run dev:all
```

This starts the Vite frontend on port `5173` and the Express/MySQL API on port `5000`. Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

To run them separately, use two terminals:

```bash
npm run server
```

```bash
npm run dev
```

## Useful routes and API endpoints

| Route | Purpose |
|---|---|
| `/login` | Login page |
| `/dashboard` | Main CampSpace workspace |
| `/focus` | Focus dashboard |
| `/cami` | Cami AI |
| `/fee-syllabus` | FEE learning lab |

The most relevant backend endpoints are documented in [`README_BACKEND.md`](README_BACKEND.md) and [`docs/DBMS_INTEGRATION.md`](docs/DBMS_INTEGRATION.md).

## DBMS evidence

The Focus DBMS contribution includes a case study, initial/refined ERDs, relational schema, normalization analysis, SQL scripts for schema creation and queries, transactions, views, indexes, stored programs, triggers and ACID behaviour. Begin with [`database/README.md`](database/README.md), then use the step-by-step guides under `database/guides/`.

## Code walkthrough for evaluation

For a practical code demonstration, start with:

1. `src/App.jsx` — React entry routing, protected workspace route and providers.
2. `src/apps/focus/FocusApp.jsx` and `FocusPage.jsx` — Focus state and component composition.
3. `src/apps/focus/utils/focusApi.js` — Focus task REST calls.
4. `src/apps/focus/components/focus/focusSessionApi.js` — saving completed timer sessions.
5. `server/routes/focus.js` — Focus API validation and SQL queries.
6. `server/schema.sql` and `database/sql/` — relational database design and implementation.
7. `src/apps/workspace-tools/ApiTasksPanel.jsx` and `taskApi.js` — REST CRUD, filtering and pagination.
8. `src/apps/workspace-tools/GitHubExplorer.jsx` — external API requests, pagination and browser caching.
9. `server/index.js` and `server/db.js` — backend routing and the shared database connection.

## Important limitations

- The Focus API currently uses demonstration student ID `1`; it is not yet connected to a full student-identity/authentication model.
- CampSpace authentication is a student prototype. The browser-provided user email is not a secure authorization token.
- The code runner executes programs on the local server and is intended for localhost demonstration only. Do not expose it publicly as-is; see `README_BACKEND.md`.
- GitHub's unauthenticated public API can apply rate limits. GitHub Explorer keeps a browser-side cache to support a fallback view.
- The supplied backend and database configuration is for local development; hosted backend deployment is not included in the verification scope.

---

Private academic project — CampSpace Team.
