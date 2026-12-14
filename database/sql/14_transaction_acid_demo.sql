/*
  CAMPSPACE FOCUS - PART 6C: TRANSACTION / COMMIT / ROLLBACK DEMO
  Uses one existing demo task and restores its original title at the end.
  The trigger may add activity rows during the transaction; ROLLBACK
  removes those rows too because all project tables use InnoDB.
*/

USE campspace_db;

SET @transaction_demo_task_id := (
    SELECT task_id
    FROM focus_tasks
    WHERE student_id = 1
      AND deleted_at IS NULL
    ORDER BY task_id
    LIMIT 1
);

SET @original_task_title := (
    SELECT title
    FROM focus_tasks
    WHERE task_id = @transaction_demo_task_id
);

/* Check which task will be used for the demonstration. */
SELECT
    @transaction_demo_task_id AS demo_task_id,
    @original_task_title AS original_title;

/* ROLLBACK example: update the title, then undo the change. */
START TRANSACTION;

UPDATE focus_tasks
SET title = CONCAT(LEFT(@original_task_title, 75), ' [ROLLBACK TEST]')
WHERE task_id = @transaction_demo_task_id;

SELECT task_id, title
FROM focus_tasks
WHERE task_id = @transaction_demo_task_id;

ROLLBACK;

SELECT task_id, title AS title_after_rollback
FROM focus_tasks
WHERE task_id = @transaction_demo_task_id;

/* COMMIT example: make a temporary title change and save it. */
START TRANSACTION;

UPDATE focus_tasks
SET title = CONCAT(LEFT(@original_task_title, 75), ' [COMMIT TEST]')
WHERE task_id = @transaction_demo_task_id;

COMMIT;

SELECT task_id, title AS title_after_commit
FROM focus_tasks
WHERE task_id = @transaction_demo_task_id;

/* Restore the original title and commit the restoration. */
START TRANSACTION;

UPDATE focus_tasks
SET title = @original_task_title
WHERE task_id = @transaction_demo_task_id;

COMMIT;

SELECT task_id, title AS final_restored_title
FROM focus_tasks
WHERE task_id = @transaction_demo_task_id;

/* The original task title is restored; the audit trail keeps the changes. */
SELECT
    activity_id,
    event_type,
    old_title,
    new_title,
    changed_at
FROM focus_task_activity
WHERE task_id = @transaction_demo_task_id
ORDER BY activity_id DESC
LIMIT 5;
