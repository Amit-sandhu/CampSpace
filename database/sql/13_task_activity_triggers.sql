/*
  CAMPSPACE FOCUS - PART 6B: TASK ACTIVITY TRIGGERS
  These triggers write task changes into focus_task_activity.
  Run after 12_procedures_functions_cursors.sql.
*/

USE campspace_db;

DROP TRIGGER IF EXISTS trg_focus_tasks_after_insert;
DROP TRIGGER IF EXISTS trg_focus_tasks_after_update;

DELIMITER //

/* Record a task when it is first created. */
CREATE TRIGGER trg_focus_tasks_after_insert
AFTER INSERT ON focus_tasks
FOR EACH ROW
BEGIN
    INSERT INTO focus_task_activity (
        task_id,
        event_type,
        new_title,
        new_category_id,
        new_status_id
    )
    VALUES (
        NEW.task_id,
        'CREATED',
        NEW.title,
        NEW.category_id,
        NEW.status_id
    );
END//

/* Record title, category, status and soft-delete changes. */
CREATE TRIGGER trg_focus_tasks_after_update
AFTER UPDATE ON focus_tasks
FOR EACH ROW
BEGIN
    IF NOT (OLD.title <=> NEW.title) THEN
        INSERT INTO focus_task_activity (
            task_id, event_type, old_title, new_title
        )
        VALUES (
            NEW.task_id, 'TITLE_CHANGED', OLD.title, NEW.title
        );
    END IF;

    IF NOT (OLD.category_id <=> NEW.category_id) THEN
        INSERT INTO focus_task_activity (
            task_id, event_type, old_category_id, new_category_id
        )
        VALUES (
            NEW.task_id, 'CATEGORY_CHANGED', OLD.category_id, NEW.category_id
        );
    END IF;

    IF NOT (OLD.status_id <=> NEW.status_id) THEN
        INSERT INTO focus_task_activity (
            task_id, event_type, old_status_id, new_status_id
        )
        VALUES (
            NEW.task_id, 'STATUS_CHANGED', OLD.status_id, NEW.status_id
        );
    END IF;

    IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
        INSERT INTO focus_task_activity (
            task_id, event_type, old_title, new_title,
            old_category_id, new_category_id,
            old_status_id, new_status_id
        )
        VALUES (
            NEW.task_id, 'SOFT_DELETED', OLD.title, NEW.title,
            OLD.category_id, NEW.category_id,
            OLD.status_id, NEW.status_id
        );
    END IF;
END//

DELIMITER ;

/* Verify that both triggers exist. */
SHOW TRIGGERS FROM campspace_db LIKE 'focus_tasks';
