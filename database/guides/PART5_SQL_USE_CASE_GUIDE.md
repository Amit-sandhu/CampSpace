# Part 5 – Quick execution guide

## Before starting

- Use the connected MySQL Workbench tab.
- Confirm the schema `campspace_db` exists.
- Part 4 sample data should be present (1 student, 5 categories, 2 statuses, 4 tasks, 7 sessions, 6 activity rows).
- Do not execute the optional DCL script unless you want to demonstrate GRANT/REVOKE and your account has permission to create roles.

## Execution order

### 1. `08_basic_queries_and_joins.sql`
Copy the whole file into the connected Workbench editor and execute it. It is read-only. It runs 17 query use cases covering filters, joins, sorting, aggregate functions, GROUP BY, HAVING, nested/correlated subqueries and set operations.

### 2. `09_dml_crud_transaction_demo.sql`
Execute as a whole. It inserts one temporary task, reads it, updates it, deletes it, and then uses ROLLBACK to undo the entire practice transaction. The final count should be 0. It should not leave the temporary task in the database.

### 3. `10_views_and_indexes.sql`
Execute as a whole. It creates/replaces three views, displays their results, lists indexes, and runs EXPLAIN. Creating/replacing views changes database metadata but does not alter base task/session records.

### 4. `11_dcl_role_demo_OPTIONAL.sql`
Optional. It creates a temporary read-only role, grants SELECT on `campspace_db`, displays the grant, revokes it, displays the revised grant, and drops the temporary role. Use only if your local account is permitted to manage roles.

## Notes

- The sample student ID in the scripts is `1`, matching the demonstration record created in Part 4.
- Part 5 query examples do not create or modify friends' tables.
- In MySQL, `EXCEPT` is the set-operation equivalent of Oracle `MINUS`.
- Do not capture screenshots until each script has executed successfully. Capture the relevant result grid and Action Output for report evidence.
