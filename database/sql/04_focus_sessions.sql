/*
  Stores completed Focus Timer sessions only.
  Incomplete, paused, reset or abandoned timers are not inserted here.
*/

USE campspace_db;

CREATE TABLE IF NOT EXISTS focus_sessions (
  session_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  task_id BIGINT UNSIGNED NOT NULL,
  task_title_snapshot VARCHAR(100) NOT NULL,
  session_type VARCHAR(10) NOT NULL,
  duration_minutes SMALLINT UNSIGNED NOT NULL,
  started_at DATETIME NOT NULL,
  completed_at DATETIME NOT NULL,
  PRIMARY KEY (session_id),
  CONSTRAINT ck_focus_sessions_type
    CHECK (session_type IN ('POMODORO', 'CUSTOM')),
  CONSTRAINT ck_focus_sessions_duration
    CHECK (duration_minutes BETWEEN 1 AND 180),
  CONSTRAINT ck_focus_sessions_time_order
    CHECK (completed_at > started_at),
  KEY idx_focus_sessions_task_completed
    (task_id, completed_at),
  CONSTRAINT fk_focus_sessions_task
    FOREIGN KEY (task_id)
    REFERENCES focus_tasks (task_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

SHOW CREATE TABLE focus_sessions;
