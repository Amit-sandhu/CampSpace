/*
  CAMPSPACE FOCUS - PART 5C: VIEWS AND INDEXING
  Creates simple reusable views and demonstrates existing indexes.
*/

USE campspace_db;

/* View 1: active task details with category and status names. */
CREATE OR REPLACE VIEW v_focus_task_details AS
SELECT
    t.task_id,
    t.student_id,
    t.title,
    c.category_name,
    s.status_name,
    t.created_at,
    t.completed_at
FROM focus_tasks AS t
INNER JOIN focus_categories AS c
    ON t.category_id = c.category_id
INNER JOIN focus_task_statuses AS s
    ON t.status_id = s.status_id
WHERE t.deleted_at IS NULL;

/* View 2: focus-session totals for each task. */
CREATE OR REPLACE VIEW v_focus_task_session_summary AS
SELECT
    t.task_id,
    t.student_id,
    t.title,
    COUNT(fs.session_id) AS session_count,
    COALESCE(SUM(fs.duration_minutes), 0) AS total_focus_minutes
FROM focus_tasks AS t
LEFT JOIN focus_sessions AS fs
    ON t.task_id = fs.task_id
WHERE t.deleted_at IS NULL
GROUP BY t.task_id, t.student_id, t.title;

/* View 3: daily focus totals for each student. */
CREATE OR REPLACE VIEW v_daily_focus_summary AS
SELECT
    t.student_id,
    DATE(fs.started_at) AS focus_date,
    COUNT(fs.session_id) AS session_count,
    SUM(fs.duration_minutes) AS total_focus_minutes
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
GROUP BY t.student_id, DATE(fs.started_at);

/* Use the views. */
SELECT * FROM v_focus_task_details WHERE student_id = 1 ORDER BY created_at DESC;
SELECT * FROM v_focus_task_session_summary WHERE student_id = 1 ORDER BY total_focus_minutes DESC;
SELECT * FROM v_daily_focus_summary WHERE student_id = 1 ORDER BY focus_date;

/* Display indexes already defined on the project tables. */
SHOW INDEX FROM focus_tasks;
SHOW INDEX FROM focus_sessions;
SHOW INDEX FROM focus_task_activity;

/* Show the query plan for a task search/filter. */
EXPLAIN
SELECT task_id, title
FROM focus_tasks
WHERE student_id = 1
  AND deleted_at IS NULL
  AND status_id = 1
  AND category_id = 2
ORDER BY created_at DESC;

/* Show the query plan for session retrieval by task and completion time. */
EXPLAIN
SELECT session_id, duration_minutes, completed_at
FROM focus_sessions
WHERE task_id = 1
  AND completed_at >= '2026-11-30 00:00:00'
ORDER BY completed_at;
