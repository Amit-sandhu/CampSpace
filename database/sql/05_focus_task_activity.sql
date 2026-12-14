/*
  Stores a dated history of task lifecycle changes.
  Later Part 6 trigger definitions will populate this table automatically.
*/

USE campspace_db;

CREATE TABLE IF NOT EXISTS focus_task_activity (
  activity_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  task_id BIGINT UNSIGNED NOT NULL,
  event_type VARCHAR(24) NOT NULL,
  old_title VARCHAR(100) NULL,
  new_title VARCHAR(100) NULL,
  old_category_id SMALLINT UNSIGNED NULL,
  new_category_id SMALLINT UNSIGNED NULL,
  old_status_id SMALLINT UNSIGNED NULL,
  new_status_id SMALLINT UNSIGNED NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (activity_id),
  CONSTRAINT ck_focus_task_activity_event
    CHECK (event_type IN (
      'CREATED',
      'TITLE_CHANGED',
      'CATEGORY_CHANGED',
      'STATUS_CHANGED',
      'SOFT_DELETED'
    )),
  KEY idx_focus_task_activity_task_changed
    (task_id, changed_at),
  CONSTRAINT fk_focus_activity_task
    FOREIGN KEY (task_id)
    REFERENCES focus_tasks (task_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_activity_old_category
    FOREIGN KEY (old_category_id)
    REFERENCES focus_categories (category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_activity_new_category
    FOREIGN KEY (new_category_id)
    REFERENCES focus_categories (category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_activity_old_status
    FOREIGN KEY (old_status_id)
    REFERENCES focus_task_statuses (status_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_activity_new_status
    FOREIGN KEY (new_status_id)
    REFERENCES focus_task_statuses (status_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

SHOW CREATE TABLE focus_task_activity;
