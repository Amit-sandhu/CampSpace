# CampSpace — Project Evaluation Checklist

This checklist identifies the implementation areas that can be demonstrated from the source. Complete the local run/build checks on the presentation machine before claiming those checks as passed.

## Focus module and MySQL integration

- [x] Focus task list loads through the Express API.
- [x] Create, edit, complete/reopen and soft-delete Focus tasks.
- [x] Task title/category validation and duplicate-active-title protection.
- [x] Task lifecycle events are recorded in `focus_task_activity` by database triggers.
- [x] Completed Focus sessions are inserted into and retrieved from `focus_sessions`.
- [x] Pomodoro and custom timer modes are linked to a selected Focus task.
- [x] Productivity Overview and Focus Insights use Focus session/activity data.

## Workspace implementation

- [x] Existing CampSpace Workspace apps and window/dock interactions are retained.
- [x] The full Workspace page contains both Task Manager and GitHub Explorer sections.
- [x] Task Manager supports REST create/edit/complete/delete, search, category/status filters, sorting, pagination and infinite scroll.
- [x] Workspace Task Manager uses the independent `workspace_api_tasks` table.
- [x] GitHub Explorer supports public-profile lookup, repository pagination and a local fallback cache.
- [x] Quick Tools contains one shortcut to the Workspace page.

## DBMS deliverables

- [x] Case study and problem statement included.
- [x] Initial and refined Focus ER diagrams included.
- [x] Relational schema report included.
- [x] Normalization analysis included.
- [x] MySQL DDL, lookup data, demo data and schema verification scripts included.
- [x] SQL queries/joins, CRUD transaction, views, indexes and EXPLAIN scripts included.
- [x] Optional DCL role demonstration included.
- [x] Stored procedures, function, cursor, activity triggers and transaction demonstration included.

## Local checks to complete before submission

- [ ] `npm install` completes successfully on the presentation machine.
- [ ] `npm run build` completes successfully.
- [ ] MySQL starts and `GET /api/health` returns a successful response.
- [ ] `/workspace` opens as a full page from the shared sidebar, immediately below Focus.
- [ ] Workspace Task Manager create/edit/complete/delete persists after refresh.
- [ ] GitHub Explorer can load a known public profile while internet access is available.
- [ ] `/focus` can load tasks from MySQL and save one completed timer session.

## Suggested demonstration order

1. Open `/dashboard` and show the existing CampSpace workspace and app dock.
2. Open Workspace from the sidebar. Verify Task Manager and GitHub Explorer both appear on the page. Add, edit, complete and delete a Workspace Task Manager task; demonstrate search/filter/sort and pagination.
3. Open GitHub Explorer and search a public username; show profile statistics and repository links.
4. Open `/focus`. Add or edit a Focus task, complete/reopen it, then show its records in `focus_tasks` and `focus_task_activity`.
5. Complete a short custom timer and show the inserted row in `focus_sessions`.
6. Show the refined ERD, relational schema, normalization report and key SQL scripts under `database/`.
7. Show `server/routes/focus.js`, `server/routes/workspace-tasks.js` and `server/db.js` to explain the frontend/API/database flow.

## Scope constraints to disclose

- The Focus API currently uses the fixed demonstration student ID `1`; it is not yet connected to authenticated student identity.
- CampSpace's browser email header is a prototype user identifier, not production-grade authorization.
- The code runner is for localhost demonstration only.
- GitHub's unauthenticated API can apply rate limits; the UI has a cached fallback.
- Hosted deployment of the Express/MySQL backend has not been verified in this package.
