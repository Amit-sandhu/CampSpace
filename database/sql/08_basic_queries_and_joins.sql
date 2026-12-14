/*
  CAMPSPACE FOCUS - PART 5A: BASIC SQL USE CASES
  Run after Part 4 database setup and demo data.
  These queries are read-only and use the existing sample student_id = 1.
*/

USE campspace_db;
SET @student_id := 1;

/* UC 01: Display all active tasks with their category and status. */
SELECT
    t.task_id,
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
WHERE t.student_id = @student_id
  AND t.deleted_at IS NULL
ORDER BY t.created_at DESC;

/* UC 02: Show only pending tasks. */
SELECT
    t.task_id,
    t.title,
    c.category_name,
    t.created_at
FROM focus_tasks AS t
INNER JOIN focus_categories AS c
    ON t.category_id = c.category_id
INNER JOIN focus_task_statuses AS s
    ON t.status_id = s.status_id
WHERE t.student_id = @student_id
  AND s.status_name = 'Pending'
  AND t.deleted_at IS NULL
ORDER BY t.created_at DESC;

/* UC 03: Search for tasks containing the word 'DBMS'. */
SELECT task_id, title, created_at
FROM focus_tasks
WHERE student_id = @student_id
  AND deleted_at IS NULL
  AND title LIKE '%DBMS%';

/* UC 04: Show tasks alphabetically by title. */
SELECT task_id, title, created_at
FROM focus_tasks
WHERE student_id = @student_id
  AND deleted_at IS NULL
ORDER BY title ASC;

/* UC 05: Count tasks under each status. */
SELECT
    s.status_name,
    COUNT(t.task_id) AS total_tasks
FROM focus_task_statuses AS s
LEFT JOIN focus_tasks AS t
    ON s.status_id = t.status_id
   AND t.student_id = @student_id
   AND t.deleted_at IS NULL
GROUP BY s.status_id, s.status_name
ORDER BY s.status_id;

/* UC 06: Count tasks under each category. */
SELECT
    c.category_name,
    COUNT(t.task_id) AS total_tasks
FROM focus_categories AS c
LEFT JOIN focus_tasks AS t
    ON c.category_id = t.category_id
   AND t.student_id = @student_id
   AND t.deleted_at IS NULL
GROUP BY c.category_id, c.category_name
ORDER BY total_tasks DESC, c.category_name;

/* UC 07: Calculate total focus minutes and average session duration. */
SELECT
    COUNT(*) AS total_sessions,
    SUM(fs.duration_minutes) AS total_focus_minutes,
    ROUND(AVG(fs.duration_minutes), 2) AS average_session_minutes,
    MAX(fs.duration_minutes) AS longest_session_minutes
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
WHERE t.student_id = @student_id;

/* UC 08: Calculate focus time day by day. */
SELECT
    DATE(fs.started_at) AS focus_date,
    COUNT(*) AS total_sessions,
    SUM(fs.duration_minutes) AS focus_minutes,
    ROUND(SUM(fs.duration_minutes) / 60, 2) AS focus_hours
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
WHERE t.student_id = @student_id
GROUP BY DATE(fs.started_at)
ORDER BY focus_date;

/* UC 09: Show tasks that have at least one focus session (GROUP BY + HAVING). */
SELECT
    t.task_id,
    t.title,
    COUNT(fs.session_id) AS session_count,
    COALESCE(SUM(fs.duration_minutes), 0) AS total_focus_minutes
FROM focus_tasks AS t
INNER JOIN focus_sessions AS fs
    ON t.task_id = fs.task_id
WHERE t.student_id = @student_id
GROUP BY t.task_id, t.title
HAVING COUNT(fs.session_id) >= 1
ORDER BY total_focus_minutes DESC;

/* UC 10: Show each focus session with the task on which the student worked. */
SELECT
    fs.session_id,
    t.title,
    fs.session_type,
    fs.duration_minutes,
    fs.started_at,
    fs.completed_at
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
WHERE t.student_id = @student_id
ORDER BY fs.started_at DESC;

/* UC 11: Show all active tasks, including tasks with no focus sessions (LEFT JOIN). */
SELECT
    t.task_id,
    t.title,
    COUNT(fs.session_id) AS session_count
FROM focus_tasks AS t
LEFT JOIN focus_sessions AS fs
    ON t.task_id = fs.task_id
WHERE t.student_id = @student_id
  AND t.deleted_at IS NULL
GROUP BY t.task_id, t.title
ORDER BY t.created_at DESC;

/* UC 12: Find the task(s) with the highest total focus time (nested query). */
SELECT
    t.task_id,
    t.title,
    SUM(fs.duration_minutes) AS total_focus_minutes
FROM focus_tasks AS t
INNER JOIN focus_sessions AS fs
    ON t.task_id = fs.task_id
WHERE t.student_id = @student_id
GROUP BY t.task_id, t.title
HAVING SUM(fs.duration_minutes) = (
    SELECT MAX(task_total.total_minutes)
    FROM (
        SELECT SUM(fs2.duration_minutes) AS total_minutes
        FROM focus_sessions AS fs2
        INNER JOIN focus_tasks AS t2
            ON fs2.task_id = t2.task_id
        WHERE t2.student_id = @student_id
        GROUP BY t2.task_id
    ) AS task_total
);

/* UC 13: Show the number of sessions for each task (correlated subquery). */
SELECT
    t.task_id,
    t.title,
    (
        SELECT COUNT(*)
        FROM focus_sessions AS fs
        WHERE fs.task_id = t.task_id
    ) AS session_count
FROM focus_tasks AS t
WHERE t.student_id = @student_id
  AND t.deleted_at IS NULL
ORDER BY t.task_id;

/* UC 14: Combine pending and completed task titles using UNION. */
SELECT t.title, 'Pending' AS task_status
FROM focus_tasks AS t
INNER JOIN focus_task_statuses AS s
    ON t.status_id = s.status_id
WHERE t.student_id = @student_id
  AND t.deleted_at IS NULL
  AND s.status_name = 'Pending'
UNION
SELECT t.title, 'Completed' AS task_status
FROM focus_tasks AS t
INNER JOIN focus_task_statuses AS s
    ON t.status_id = s.status_id
WHERE t.student_id = @student_id
  AND t.deleted_at IS NULL
  AND s.status_name = 'Completed'
ORDER BY task_status, title;

/* UC 15: Find completed tasks that also have focus sessions (INTERSECT). */
SELECT task_id
FROM focus_tasks
WHERE student_id = @student_id
  AND status_id = (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Completed')
INTERSECT
SELECT t.task_id
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
WHERE t.student_id = @student_id;

/* UC 16: Find active tasks that have no focus sessions (EXCEPT / MINUS equivalent). */
SELECT task_id
FROM focus_tasks
WHERE student_id = @student_id
  AND deleted_at IS NULL
EXCEPT
SELECT t.task_id
FROM focus_sessions AS fs
INNER JOIN focus_tasks AS t
    ON fs.task_id = t.task_id
WHERE t.student_id = @student_id;

/* UC 17: Display activity history for the student's tasks. */
SELECT
    a.activity_id,
    t.title,
    a.event_type,
    a.old_title,
    a.new_title,
    a.changed_at
FROM focus_task_activity AS a
INNER JOIN focus_tasks AS t
    ON a.task_id = t.task_id
WHERE t.student_id = @student_id
ORDER BY a.changed_at DESC;
