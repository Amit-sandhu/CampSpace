# Database Deliverables — CampSpace Focus Module

This folder contains the reproducible MySQL scripts and written DBMS design evidence for the Focus module.

## Contents

- `sql/` — executable MySQL scripts from Parts 4, 5 and 6 (numbered 00–14).
- `reports/` — case study, initial/refined ERDs, relational schema and normalization reports.
- `guides/` — MySQL Workbench execution instructions and SQL use-case register.
- `../docs/DBMS_INTEGRATION.md` — Focus API architecture, relations and SQL execution order.

## Recommended execution sequence

Read `../docs/DBMS_INTEGRATION.md` and the Part 4 guide first. In summary:

1. Part 4: scripts 00, optional 01 only if needed, then 02–07.
2. Part 5: scripts 08–10; 11 is optional.
3. Part 6: scripts 12–14.

Run `09_dml_crud_transaction_demo.sql` before installing `13_task_activity_triggers.sql`. The CRUD demonstration performs a physical delete within a rollback transaction; the activity table's foreign key can prevent that delete after an insert trigger has recorded its audit event. Follow the execution guide for the exact sequence.

## Shared student-table dependency

The Focus schema references `students.student_id`; that shared table is not owned by the Focus module. Before running `03_focus_tasks.sql`, verify that `students.student_id` is a `BIGINT UNSIGNED` primary key and that the demo student ID exists. The server's application schema creates a minimal row with ID `1` for the local demo. When running the SQL scripts manually, follow the Part 4 guide to verify or create an approved demonstration student row.

Run `01_shared_students_contract_OPTIONAL.sql` only when the group has agreed to the minimal shared key and no group-owned Students table exists. Do not use it to replace or alter a table owned by another module.

## Application boundary

The Focus page uses the MySQL-backed `TodayTasks` and Focus Timer APIs. The Workspace Dashboard's summary tasks use `dashboard_tasks`. The Workspace page's Task Manager uses a separate `workspace_api_tasks` table and `/api/workspace-tasks` endpoints. Neither Workspace task source writes to the Focus `focus_tasks` table.

GitHub Explorer requests public data directly from GitHub and uses a browser cache; it does not write to MySQL.

## Reports

Use the refined ERD, relational-schema report and normalization analysis as the primary design evidence. The case study establishes the Focus scope and shared-table boundary.
