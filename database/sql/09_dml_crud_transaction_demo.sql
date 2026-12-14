/*
  CAMPSPACE FOCUS - PART 5B: SAFE DML / CRUD DEMONSTRATION
  This script inserts, reads, updates and deletes one temporary task.
  ROLLBACK restores the database to its original state at the end.
*/

USE campspace_db;
SET @student_id := 1;
SET @study_category_id := (
    SELECT category_id
    FROM focus_categories
    WHERE category_name = 'Study'
    LIMIT 1
);
SET @pending_status_id := (
    SELECT status_id
    FROM focus_task_statuses
    WHERE status_name = 'Pending'
    LIMIT 1
);

START TRANSACTION;

/* CREATE: insert a temporary task. */
INSERT INTO focus_tasks (student_id, category_id, status_id, title)
VALUES (@student_id, @study_category_id, @pending_status_id,
        'Practice - SQL CRUD transaction demo');

SET @practice_task_id := LAST_INSERT_ID();

/* READ: display the newly inserted task. */
SELECT task_id, title, status_id, created_at
FROM focus_tasks
WHERE task_id = @practice_task_id;

/* UPDATE: change the task title. */
UPDATE focus_tasks
SET title = 'Practice - SQL CRUD transaction updated'
WHERE task_id = @practice_task_id;

SELECT task_id, title, updated_at
FROM focus_tasks
WHERE task_id = @practice_task_id;

/* DELETE: delete the temporary task. */
DELETE FROM focus_tasks
WHERE task_id = @practice_task_id;

SELECT COUNT(*) AS rows_remaining_before_rollback
FROM focus_tasks
WHERE task_id = @practice_task_id;

/* ROLLBACK: undo the practice INSERT, UPDATE and DELETE. */
ROLLBACK;

/* Confirm that the temporary task does not remain in the database. */
SELECT COUNT(*) AS rows_remaining_after_rollback
FROM focus_tasks
WHERE title IN (
    'Practice - SQL CRUD transaction demo',
    'Practice - SQL CRUD transaction updated'
)
AND student_id = @student_id;
