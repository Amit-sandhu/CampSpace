/*
  CAMPSPACE FOCUS - PART 6A: STORED PROCEDURES, FUNCTION AND CURSOR
  Target: MySQL 8.0.x
  Run after Parts 4 and 5.
*/

USE campspace_db;

DROP PROCEDURE IF EXISTS sp_get_student_tasks;
DROP PROCEDURE IF EXISTS sp_count_student_tasks_cursor;
DROP FUNCTION IF EXISTS fn_task_focus_minutes;

DELIMITER //

/* Procedure 1: list active tasks for one student. */
CREATE PROCEDURE sp_get_student_tasks(IN p_student_id BIGINT UNSIGNED)
BEGIN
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
    WHERE t.student_id = p_student_id
      AND t.deleted_at IS NULL
    ORDER BY t.created_at DESC;
END//

/* Function: return the total completed focus minutes for one task. */
CREATE FUNCTION fn_task_focus_minutes(p_task_id BIGINT UNSIGNED)
RETURNS BIGINT UNSIGNED
READS SQL DATA
BEGIN
    DECLARE v_total_minutes BIGINT UNSIGNED DEFAULT 0;

    SELECT COALESCE(SUM(duration_minutes), 0)
    INTO v_total_minutes
    FROM focus_sessions
    WHERE task_id = p_task_id;

    RETURN v_total_minutes;
END//

/* Procedure 2: count a student's active tasks using a cursor. */
CREATE PROCEDURE sp_count_student_tasks_cursor(
    IN p_student_id BIGINT UNSIGNED,
    OUT p_task_count INT
)
BEGIN
    DECLARE v_done BOOLEAN DEFAULT FALSE;
    DECLARE v_task_id BIGINT UNSIGNED;

    DECLARE cur_tasks CURSOR FOR
        SELECT task_id
        FROM focus_tasks
        WHERE student_id = p_student_id
          AND deleted_at IS NULL;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET p_task_count = 0;
        RESIGNAL;
    END;

    SET p_task_count = 0;
    OPEN cur_tasks;

    read_tasks: LOOP
        FETCH cur_tasks INTO v_task_id;

        IF v_done THEN
            LEAVE read_tasks;
        END IF;

        SET p_task_count = p_task_count + 1;
    END LOOP;

    CLOSE cur_tasks;
END//

DELIMITER ;

/* Test the stored procedure. */
CALL sp_get_student_tasks(1);

/* Test the stored function. */
SELECT
    task_id,
    title,
    fn_task_focus_minutes(task_id) AS total_focus_minutes
FROM focus_tasks
WHERE student_id = 1
  AND deleted_at IS NULL
ORDER BY task_id;

/* Test the cursor procedure and its OUT parameter. */
SET @active_task_count := 0;
CALL sp_count_student_tasks_cursor(1, @active_task_count);
SELECT @active_task_count AS active_task_count_for_student_1;
