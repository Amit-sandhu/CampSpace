/*
  Main Focus task table.
  Requires: students(student_id), focus_categories, focus_task_statuses.
*/

USE campspace_db;

CREATE TABLE IF NOT EXISTS focus_tasks (
  task_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id BIGINT UNSIGNED NOT NULL,
  category_id SMALLINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  deleted_at DATETIME NULL,
  active_title_key VARCHAR(100)
    GENERATED ALWAYS AS (
      CASE
        WHEN deleted_at IS NULL THEN LOWER(TRIM(title))
        ELSE NULL
      END
    ) STORED,
  PRIMARY KEY (task_id),
  CONSTRAINT uq_focus_tasks_active_title
    UNIQUE (student_id, active_title_key),
  CONSTRAINT ck_focus_tasks_title_length
    CHECK (CHAR_LENGTH(TRIM(title)) BETWEEN 3 AND 100),
  KEY idx_focus_tasks_student_filters
    (student_id, deleted_at, status_id, category_id, created_at),
  CONSTRAINT fk_focus_tasks_student
    FOREIGN KEY (student_id)
    REFERENCES students (student_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_tasks_category
    FOREIGN KEY (category_id)
    REFERENCES focus_categories (category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_focus_tasks_status
    FOREIGN KEY (status_id)
    REFERENCES focus_task_statuses (status_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

-- Confirm the table definition after creation.
SHOW CREATE TABLE focus_tasks;
