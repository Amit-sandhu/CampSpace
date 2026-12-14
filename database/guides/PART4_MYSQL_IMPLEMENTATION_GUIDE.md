# CampSpace DBMS - Part 4: MySQL implementation guide

## What this part builds

This part creates the actual MySQL 8.0.x schema for the Focus module. It creates only the shared database (if absent), the optional minimum `students.student_id` contract, and five Focus-owned tables. It does not create or modify friends' module tables.

## Before running the scripts

1. Open MySQL Workbench and connect to your local MySQL 8.0.x server.
2. If `campspace_db` already exists, use the group's existing database. Do not create a second database with a different name.
3. Run `00_database_setup.sql` first.
4. Check whether `students` already exists. If it exists, inspect `students.student_id`. It must be `BIGINT UNSIGNED` for the Focus foreign key in this schema. Do not alter a group-owned table without agreement.
5. Run `01_shared_students_contract_OPTIONAL.sql` only when no `students` table exists and the group agrees to this minimal shared key contract. If a table already exists, this script uses `CREATE TABLE IF NOT EXISTS` and does not replace it, but you must still verify the column type.
6. Run scripts 02 through 05 in numeric order.
7. Check that `students` contains at least one row. If you created the optional minimal contract and it is empty, ask the group to approve a demonstration student row; for that one-column contract, `INSERT INTO students () VALUES ();` creates a generated ID, which you can read with `SELECT LAST_INSERT_ID();`. If the group already owns a wider Students table, insert a test student using that table's required columns instead.
8. Run `06_demo_data.sql` only after setting `@demo_student_id` to an ID that actually exists in `students`. The supplied value `1` is a placeholder, not an assumption about your data.
9. Run `07_verify_schema.sql` and check that all five Focus-owned tables appear.

## How to run a script in MySQL Workbench

- Use File > Open SQL Script and select the numbered `.sql` file.
- Read the comments at the top of the file.
- Click the lightning bolt (Execute) to run the whole script, or highlight a statement and execute only the selection.
- Read the Action Output panel for errors and the Result Grid for SELECT output.
- Save the SQL script; the script is your reproducible source code.

## Script order and what each step means

| File | Purpose | Main concept |
|---|---|---|
| `00_database_setup.sql` | Creates/selects `campspace_db` and sets the session to UTC | CREATE DATABASE, USE, server version |
| `01_shared_students_contract_OPTIONAL.sql` | Optional minimum shared student key if the group has no Students table | Shared parent key and FK contract |
| `02_lookup_tables.sql` | Creates categories/statuses and inserts the five categories and two statuses | CREATE TABLE, PK, UNIQUE, INSERT |
| `03_focus_tasks.sql` | Creates the main task table and relationships | PK, FK, CHECK, generated column, UNIQUE, index |
| `04_focus_sessions.sql` | Stores only successfully completed focus sessions | PK, FK, CHECK, index |
| `05_focus_task_activity.sql` | Stores task lifecycle history | PK, FKs, CHECK, index |
| `06_demo_data.sql` | Adds fixed, repeatable test tasks, activity events and previous-week sessions | INSERT, SELECT, NOT EXISTS, JOIN |
| `07_verify_schema.sql` | Verifies tables, columns, engine and record counts | INFORMATION_SCHEMA, SHOW, SELECT, UNION ALL |

## Key design explanations for viva

### Why InnoDB?
InnoDB supports foreign keys and transactions. Those are needed to protect task/session relationships and later demonstrate ACID transactions.

### Why primary keys?
Each row needs a stable, unique identifier. Auto-increment BIGINT identifiers are used for task/session/activity records; lookup IDs use SMALLINT because their sets are small.

### Why lookup tables?
Categories and statuses are stored once. Tasks store category_id and status_id rather than repeating category/status text in every row. This reduces inconsistent spelling and supports foreign-key validation.

### Why foreign keys?
They prevent a task from referring to a student, category or status that does not exist, and prevent a session/activity event from referring to a missing task.

### Why CHECK constraints?
They enforce basic business rules at database level, not only in React: title length, allowed session type, duration range, valid activity event and valid time ordering.

### Why a generated active_title_key?
It normalizes case and surrounding spaces for duplicate checking. It is NULL after logical deletion. A UNIQUE key on `(student_id, active_title_key)` therefore blocks duplicate active titles for one student while allowing a title to be reused after the original task is soft-deleted.

### Why logical deletion?
The task row remains available for historical focus sessions and activity logs. `deleted_at` marks it as inactive without breaking foreign keys.

### Why no student_id in focus_sessions or focus_task_activity?
Both rows link to a task, and the task links to its student. Keeping student_id only in focus_tasks avoids redundant ownership data that could become inconsistent.

### Why store task_title_snapshot in focus_sessions?
If a task is renamed later, the session history still shows the title that was used when the session happened.

### Why store DATETIME in UTC?
It gives the backend one consistent time standard. The user interface can convert UTC to the student's local time for display.

## Important safety points

- Do not run `DROP DATABASE` or `DROP TABLE` as part of this setup.
- Do not create a second `students` table if the group already has one.
- Do not run demo inserts until `@demo_student_id` points to a valid row in `students`.
- Do not physically delete tasks; use `deleted_at` in later CRUD procedures.
- The sample history is demonstration data and must be identified as such in the report.
- Run these scripts in the group's agreed MySQL 8.0.x Workbench environment and retain the actual Action Output and Result Grid screenshots for the DBMS report. Execution on one developer's computer does not automatically create the schema on another teammate's machine.

## CHO coverage

This part directly supports CHO lectures 3-5 and 7-8 (entities, keys, relational mapping, DDL, constraints and INSERT). It prepares the tables for later DML/DQL, joins, aggregates, views, indexes and stored programs in subsequent parts.
