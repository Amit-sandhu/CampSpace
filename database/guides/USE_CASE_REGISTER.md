# CampSpace Focus – Part 5 SQL Use Case Register

These use cases are linked to the Focus module's existing schema and sample records. Execute the matching script section to produce the output evidence required in the college report.

| UC | Use case / problem statement | Concepts demonstrated | Script |
|---|---|---|---|
| 01 | Display a student's active tasks with category and status. | SELECT, INNER JOIN, WHERE, ORDER BY | 08 |
| 02 | List only pending tasks for a student. | SELECT, JOIN, WHERE, subquery-ready lookup data, ORDER BY | 08 |
| 03 | Search tasks by a keyword in the title. | LIKE, WHERE | 08 |
| 04 | Sort a student's tasks alphabetically. | ORDER BY ASC | 08 |
| 05 | Count active tasks by status, including statuses with zero tasks. | LEFT JOIN, COUNT, GROUP BY | 08 |
| 06 | Count active tasks by category. | LEFT JOIN, COUNT, GROUP BY, ORDER BY | 08 |
| 07 | Calculate session count, total focus time, average and longest session. | COUNT, SUM, AVG, MAX | 08 |
| 08 | Calculate daily focus time. | DATE, COUNT, SUM, GROUP BY | 08 |
| 09 | Find tasks with at least one completed focus session. | INNER JOIN, GROUP BY, HAVING | 08 |
| 10 | Display each session with its associated task. | INNER JOIN | 08 |
| 11 | Display tasks even when no focus session exists. | LEFT JOIN, COUNT | 08 |
| 12 | Find the task with the highest total focus time. | Nested query, aggregate functions, HAVING | 08 |
| 13 | Count focus sessions for each task using a correlated subquery. | Correlated subquery | 08 |
| 14 | Combine pending and completed task lists. | UNION | 08 |
| 15 | Find tasks that are both completed and have sessions. | INTERSECT | 08 |
| 16 | Find active tasks without sessions. | EXCEPT (MySQL equivalent of Oracle MINUS) | 08 |
| 17 | Display task lifecycle history. | JOIN, WHERE, ORDER BY | 08 |
| 18 | Demonstrate safe task creation, reading, updating and deletion. | INSERT, SELECT, UPDATE, DELETE, transaction, ROLLBACK | 09 |
| 19 | Reuse task and productivity queries through saved views. | CREATE VIEW, SELECT from VIEW | 10 |
| 20 | Inspect indexes and query execution plans. | SHOW INDEX, EXPLAIN | 10 |
| 21 | Demonstrate read-only permission assignment and removal. | CREATE ROLE, GRANT, REVOKE, DROP ROLE | 11 (optional) |

## Set-operation note for MySQL 8.0.44

MySQL supports `UNION`, `INTERSECT`, and `EXCEPT`. Oracle's `MINUS` operator is not supported by MySQL; the corresponding MySQL operation is `EXCEPT`. This is compatible with the user's MySQL 8.0.44 installation.

## Execution evidence

For the final report, capture the Workbench result grid and Action Output for each important use case. The SQL script is the implementation; screenshots of actual output are still required as evidence.
