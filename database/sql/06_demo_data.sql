/*
  DEMONSTRATION DATA - run after all Focus tables exist.
  Change @demo_student_id to an existing students.student_id value.
  These records are clearly dated demo records for report/testing purposes.
  The inserts use fixed task titles/timestamps so the script can be re-run
  without creating duplicate active tasks or duplicate demo sessions/events.
*/

USE campspace_db;
SET time_zone = '+00:00';

-- IMPORTANT: replace 1 with a real student_id already present in students.
SET @demo_student_id := 1;

SELECT
  @demo_student_id AS selected_demo_student_id,
  CASE
    WHEN EXISTS (
      SELECT 1 FROM students WHERE student_id = @demo_student_id
    ) THEN 'Student ID found - demo inserts can run'
    ELSE 'Student ID not found - change @demo_student_id before continuing'
  END AS precheck_result;

-- Create sample tasks only when the same active title does not already exist.
INSERT INTO focus_tasks
  (student_id, category_id, status_id, title, created_at, completed_at)
SELECT
  @demo_student_id,
  (SELECT category_id FROM focus_categories WHERE category_name = 'Study'),
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Completed'),
  'Demo - Prepare DBMS normalization notes',
  '2026-11-30 08:30:00',
  '2026-12-01 18:00:00'
FROM DUAL
WHERE EXISTS (SELECT 1 FROM students WHERE student_id = @demo_student_id)
  AND NOT EXISTS (
    SELECT 1 FROM focus_tasks
    WHERE student_id = @demo_student_id
      AND active_title_key = LOWER('Demo - Prepare DBMS normalization notes')
  );

INSERT INTO focus_tasks
  (student_id, category_id, status_id, title, created_at, completed_at)
SELECT
  @demo_student_id,
  (SELECT category_id FROM focus_categories WHERE category_name = 'Academic'),
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Completed'),
  'Demo - Revise SQL joins',
  '2026-11-30 09:00:00',
  '2026-12-03 17:00:00'
FROM DUAL
WHERE EXISTS (SELECT 1 FROM students WHERE student_id = @demo_student_id)
  AND NOT EXISTS (
    SELECT 1 FROM focus_tasks
    WHERE student_id = @demo_student_id
      AND active_title_key = LOWER('Demo - Revise SQL joins')
  );

INSERT INTO focus_tasks
  (student_id, category_id, status_id, title, created_at)
SELECT
  @demo_student_id,
  (SELECT category_id FROM focus_categories WHERE category_name = 'Project'),
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Pending'),
  'Demo - Implement Focus database schema',
  '2026-12-01 09:00:00'
FROM DUAL
WHERE EXISTS (SELECT 1 FROM students WHERE student_id = @demo_student_id)
  AND NOT EXISTS (
    SELECT 1 FROM focus_tasks
    WHERE student_id = @demo_student_id
      AND active_title_key = LOWER('Demo - Implement Focus database schema')
  );

INSERT INTO focus_tasks
  (student_id, category_id, status_id, title, created_at)
SELECT
  @demo_student_id,
  (SELECT category_id FROM focus_categories WHERE category_name = 'Learning'),
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Pending'),
  'Demo - Review React API integration',
  '2026-12-02 10:00:00'
FROM DUAL
WHERE EXISTS (SELECT 1 FROM students WHERE student_id = @demo_student_id)
  AND NOT EXISTS (
    SELECT 1 FROM focus_tasks
    WHERE student_id = @demo_student_id
      AND active_title_key = LOWER('Demo - Review React API integration')
  );

-- Add one CREATED event for each demo task if it does not already exist.
INSERT INTO focus_task_activity
  (task_id, event_type, new_title, new_category_id, new_status_id, changed_at)
SELECT
  t.task_id,
  'CREATED',
  t.title,
  t.category_id,
  CASE
    WHEN t.completed_at IS NOT NULL THEN
      (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Pending')
    ELSE t.status_id
  END,
  t.created_at
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title LIKE 'Demo - %'
  AND NOT EXISTS (
    SELECT 1
    FROM focus_task_activity AS a
    WHERE a.task_id = t.task_id
      AND a.event_type = 'CREATED'
  );

-- Add a STATUS_CHANGED event for the two completed demo tasks.
INSERT INTO focus_task_activity
  (task_id, event_type, old_status_id, new_status_id, changed_at)
SELECT
  t.task_id,
  'STATUS_CHANGED',
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Pending'),
  (SELECT status_id FROM focus_task_statuses WHERE status_name = 'Completed'),
  t.completed_at
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title IN (
    'Demo - Prepare DBMS normalization notes',
    'Demo - Revise SQL joins'
  )
  AND t.completed_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM focus_task_activity AS a
    WHERE a.task_id = t.task_id
      AND a.event_type = 'STATUS_CHANGED'
      AND a.new_status_id = (
        SELECT status_id
        FROM focus_task_statuses
        WHERE status_name = 'Completed'
      )
  );

-- Fixed previous-week demo sessions (UTC). Each insert is idempotent.
INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'POMODORO', 25,
       '2026-11-30 09:00:00', '2026-11-30 09:25:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Prepare DBMS normalization notes'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-11-30 09:00:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'CUSTOM', 35,
       '2026-12-01 10:00:00', '2026-12-01 10:35:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Prepare DBMS normalization notes'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-01 10:00:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'POMODORO', 25,
       '2026-12-02 11:00:00', '2026-12-02 11:25:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Revise SQL joins'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-02 11:00:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'POMODORO', 25,
       '2026-12-03 14:00:00', '2026-12-03 14:25:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Revise SQL joins'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-03 14:00:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'CUSTOM', 40,
       '2026-12-04 15:00:00', '2026-12-04 15:40:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Implement Focus database schema'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-04 15:00:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'POMODORO', 25,
       '2026-12-05 09:30:00', '2026-12-05 09:55:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Implement Focus database schema'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-05 09:30:00'
  );

INSERT INTO focus_sessions
  (task_id, task_title_snapshot, session_type, duration_minutes, started_at, completed_at)
SELECT t.task_id, t.title, 'POMODORO', 25,
       '2026-12-06 16:00:00', '2026-12-06 16:25:00'
FROM focus_tasks AS t
WHERE t.student_id = @demo_student_id
  AND t.title = 'Demo - Review React API integration'
  AND NOT EXISTS (
    SELECT 1 FROM focus_sessions
    WHERE task_id = t.task_id AND started_at = '2026-12-06 16:00:00'
  );

-- Review inserted demonstration data.
SELECT task_id, student_id, title, status_id, created_at, completed_at
FROM focus_tasks
WHERE student_id = @demo_student_id
  AND title LIKE 'Demo - %'
ORDER BY created_at;

SELECT s.session_id, t.title, s.session_type, s.duration_minutes,
       s.started_at, s.completed_at
FROM focus_sessions AS s
INNER JOIN focus_tasks AS t ON t.task_id = s.task_id
WHERE t.student_id = @demo_student_id
  AND s.started_at >= '2026-11-30 00:00:00'
  AND s.started_at <  '2026-12-07 00:00:00'
ORDER BY s.started_at;
