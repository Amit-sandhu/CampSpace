# Focus Module — DBMS Integration Notes

## Purpose and boundary

The Focus contribution persists tasks, completed timer sessions and task lifecycle history in MySQL. Its REST API is isolated under `/api/focus` and its DBMS tables are separate from the Workspace's general task data.

The integrated CampSpace application also contains the Workspace Dashboard and a Workspace Task Manager. Those features use their own tables (`dashboard_tasks` and `workspace_api_tasks`) and do not share the Focus task rows. This keeps the Focus DBMS scope clear while allowing the complete application to run through one Express/MySQL backend.

## Database and relations

Database: `campspace_db`.

| Table | Role | Main relationships |
|---|---|---|
| `students` | Group-level shared student identity key | Parent of `focus_tasks`; not owned by the Focus module |
| `focus_categories` | Category lookup (Academic, Study, Project, Learning, Personal) | One category can label many tasks; activity rows can refer to old/new category values |
| `focus_task_statuses` | Status lookup (Pending, Completed) | One status can apply to many tasks; activity rows can refer to old/new status values |
| `focus_tasks` | Student task records, completion timestamps and soft-delete marker | References `students`, `focus_categories` and `focus_task_statuses` |
| `focus_sessions` | Successfully completed timer sessions | Each session references a task and stores a title snapshot, timer mode, duration and timestamps |
| `focus_task_activity` | Audit history of task lifecycle changes | Each event references a task and may refer to old/new category and status values |

The Focus scripts expect `students.student_id` to be a `BIGINT UNSIGNED` primary key. The current Focus API uses demonstration student ID `1`; it does not yet resolve a signed-in CampSpace account to a student record.

`focus_tasks.deleted_at` implements logical deletion. The generated `active_title_key` and unique key prevent duplicate active titles for the same student while allowing a title to be reused after soft deletion. `focus_sessions` stores completed timer sessions only. Triggers populate `focus_task_activity` when a task is created or changed.

## Application/API integration

Express default port: `5000`. The Focus router is `server/routes/focus.js`, mounted in `server/index.js`; it uses the shared `query()` helper from `server/db.js`.

Health endpoint:

- `GET /api/health` — checks the MySQL connection.

Focus endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/focus/tasks` | Retrieve active tasks for demo student 1 |
| GET | `/api/focus/categories` | Retrieve category lookup values |
| POST | `/api/focus/tasks` | Create a task using `title` and `categoryId` |
| PUT | `/api/focus/tasks/:id` | Update task title/category |
| PATCH | `/api/focus/tasks/:id/complete` | Complete/reopen a task and maintain `completed_at` |
| DELETE | `/api/focus/tasks/:id` | Soft-delete a task by setting `deleted_at` |
| GET | `/api/focus/sessions` | Retrieve completed sessions for demo student 1 |
| POST | `/api/focus/sessions` | Insert a completed session for an active task |

A session request contains `taskId`, `duration`, `sessionType` (`POMODORO` or `CUSTOM`) and `startedAt`. The API verifies that the task is active and belongs to the configured demo student, obtains the task title from MySQL, then stores a title snapshot and completion timestamp.

## Database features demonstrated

- DDL: database/table creation, primary and foreign keys, UNIQUE and CHECK constraints, generated column and indexes.
- DML: INSERT, SELECT, UPDATE and DELETE in a controlled transaction demonstration.
- Queries: filtering, joins, aggregation, GROUP BY/HAVING, nested/correlated subqueries, UNION, INTERSECT and EXCEPT.
- Transactions: COMMIT and ROLLBACK examples.
- Views: `v_focus_task_details`, `v_focus_task_session_summary`, `v_daily_focus_summary`.
- Index inspection and query plans: `SHOW INDEX` and `EXPLAIN`.
- Optional DCL: temporary read-only role using CREATE ROLE, GRANT and REVOKE.
- Stored programs: `sp_get_student_tasks`, `fn_task_focus_minutes`, `sp_count_student_tasks_cursor`.
- Triggers: `trg_focus_tasks_after_insert`, `trg_focus_tasks_after_update`.

The `database/guides/USE_CASE_REGISTER.md` connects SQL examples to the use cases.

## SQL execution order

Use MySQL Workbench connected to `campspace_db`. Read `database/README.md` and the guide files first.

### Part 4 — schema and sample data

1. `00_database_setup.sql`
2. Verify the shared `students` table. Run `01_shared_students_contract_OPTIONAL.sql` only if the group agrees to the minimum key contract and no group-owned `students` table exists.
3. `02_lookup_tables.sql`
4. `03_focus_tasks.sql`
5. `04_focus_sessions.sql`
6. `05_focus_task_activity.sql`
7. Ensure a valid student row exists. `06_demo_data.sql` defaults to `@demo_student_id := 1`; change it if needed.
8. `07_verify_schema.sql`

### Part 5 — SQL use cases

9. `08_basic_queries_and_joins.sql`
10. `09_dml_crud_transaction_demo.sql`
11. `10_views_and_indexes.sql`
12. `11_dcl_role_demo_OPTIONAL.sql` (optional; requires role privileges).

Run the CRUD/ROLLBACK demonstration before installing task activity triggers. The guide explains why this order matters for the physical delete used by that demonstration.

### Part 6 — stored programs, triggers and ACID demo

13. `12_procedures_functions_cursors.sql`
14. `13_task_activity_triggers.sql`
15. `14_transaction_acid_demo.sql`

Run scripts containing `DELIMITER` as complete scripts in MySQL Workbench. The trigger script drops/recreates the two named Focus triggers.

## Local verification context and constraints

The Focus API and DBMS scripts were previously exercised in the user's local MySQL Workbench environment, including task CRUD, completed timer session persistence, views/indexes, stored procedures/functions/cursor and trigger scripts. The current packaged archive still needs a fresh local build and browser smoke-test after dependency installation.

This is a local academic demonstration, not a hosted production deployment. The API currently uses one fixed demo student ID and does not implement per-student authorization.
