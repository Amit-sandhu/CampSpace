-- CampSpace database schema.
-- The server runs this file automatically every time it starts (see server/db.js),
-- so you never have to run it by hand. Every table is created only if it is missing.
--
-- "user_email" in these tables is the email of the signed-in CampSpace user.

-- Sign up / log in
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notepad app (one note per user)
CREATE TABLE IF NOT EXISTS notes (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_email       VARCHAR(150) NOT NULL,
  title            VARCHAR(120) NOT NULL DEFAULT 'Quick Note',
  content          TEXT NOT NULL,
  storage_location VARCHAR(255) NOT NULL DEFAULT 'MySQL Cloud (campspace_db)',
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Code Editor: code the user saved
CREATE TABLE IF NOT EXISTS snippets (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_email       VARCHAR(150) NOT NULL,
  title            VARCHAR(120) NOT NULL,
  language         VARCHAR(32)  NOT NULL,
  code             MEDIUMTEXT NOT NULL,
  storage_location VARCHAR(255) NOT NULL DEFAULT 'MySQL Cloud (campspace_db)',
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Code Editor: history of every run
CREATE TABLE IF NOT EXISTS runs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_email  VARCHAR(150) NOT NULL,
  language    VARCHAR(32)  NOT NULL,
  code        MEDIUMTEXT NOT NULL,
  stdin_text  TEXT NULL,
  stdout_text MEDIUMTEXT NULL,
  stderr_text MEDIUMTEXT NULL,
  exit_code   INT NULL,
  timed_out   TINYINT(1) NOT NULL DEFAULT 0,
  duration_ms INT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Calendar app
CREATE TABLE IF NOT EXISTS calendar_events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_email  VARCHAR(150) NOT NULL,
  event_date  DATE NOT NULL,
  title       VARCHAR(150) NOT NULL,
  event_time  VARCHAR(30) NOT NULL DEFAULT 'All Day',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Dashboard: "Tasks due soon"
CREATE TABLE IF NOT EXISTS dashboard_tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_email  VARCHAR(150) NOT NULL,
  title       VARCHAR(150) NOT NULL,
  due_label   VARCHAR(50) NOT NULL DEFAULT 'Today',
  completed   TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workspace Task Manager: kept separate from dashboard_tasks and Focus tables.
CREATE TABLE IF NOT EXISTS workspace_api_tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_email  VARCHAR(150) NOT NULL,
  title       VARCHAR(100) NOT NULL,
  category    VARCHAR(24) NOT NULL DEFAULT 'Study',
  completed   TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_workspace_api_tasks_user_title (user_email, title),
  KEY idx_workspace_api_tasks_user_created (user_email, created_at),
  KEY idx_workspace_api_tasks_user_category_status (user_email, category, completed),
  CONSTRAINT ck_workspace_api_tasks_title
    CHECK (CHAR_LENGTH(TRIM(title)) BETWEEN 3 AND 100),
  CONSTRAINT ck_workspace_api_tasks_category
    CHECK (category IN ('Study', 'Academic', 'Learning', 'Personal'))
);

-- Campus Chat (one shared board for everybody)
CREATE TABLE IF NOT EXISTS campus_messages (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  author_email     VARCHAR(150) NOT NULL,
  author_name      VARCHAR(100) NOT NULL,
  message_text     TEXT NOT NULL,
  storage_location VARCHAR(255) NOT NULL DEFAULT 'MySQL Cloud (campspace_db)',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Per-user message hiding for the Campus Chat "delete for me" action.
CREATE TABLE IF NOT EXISTS campus_message_deletions (
  message_id INT NOT NULL,
  user_email VARCHAR(150) NOT NULL,
  deleted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id, user_email),
  CONSTRAINT fk_chat_deletion_message FOREIGN KEY (message_id) REFERENCES campus_messages(id) ON DELETE CASCADE
);

-- Cami AI / AI Chat: saved conversations (messages are stored as JSON text)
CREATE TABLE IF NOT EXISTS ai_chats (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_email       VARCHAR(150) NOT NULL,
  session_key      VARCHAR(64) NOT NULL,
  title            VARCHAR(150) NOT NULL,
  messages_json    MEDIUMTEXT NOT NULL,
  storage_location VARCHAR(255) NOT NULL DEFAULT 'MySQL Cloud (campspace_db)',
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_session (user_email, session_key)
);

-- Class Session: a live session started by a teacher
CREATE TABLE IF NOT EXISTS class_sessions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(10) NOT NULL UNIQUE,
  teacher_name  VARCHAR(100) NOT NULL,
  teacher_email VARCHAR(150) NOT NULL,
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Class Session: the students who joined
CREATE TABLE IF NOT EXISTS class_session_members (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  session_code VARCHAR(10) NOT NULL,
  student_id   VARCHAR(80) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  active_app   VARCHAR(50) NOT NULL DEFAULT 'dashboard',
  last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_session_student (session_code, student_id)
);

-- Saved window layouts of the workspace
CREATE TABLE IF NOT EXISTS workspace_layouts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_email  VARCHAR(150) NOT NULL,
  layout_name VARCHAR(60) NOT NULL,
  layout_json MEDIUMTEXT NOT NULL,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_layout (user_email, layout_name)
);

-- ============================================================
-- Focus module (tasks, timer sessions, task history)
-- Tables: students -> focus_tasks -> focus_sessions / focus_task_activity
-- ============================================================

-- The Focus module links every task to a student (the app uses demo student 1)
CREATE TABLE IF NOT EXISTS students (
  student_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY
);

-- Lookup table: task categories
CREATE TABLE IF NOT EXISTS focus_categories (
  category_id   SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(30) NOT NULL UNIQUE,
  description   VARCHAR(150)
);

-- Lookup table: task statuses
CREATE TABLE IF NOT EXISTS focus_task_statuses (
  status_id   SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  status_name VARCHAR(20) NOT NULL UNIQUE
);

-- Tasks (deleted_at = soft delete; active_title_key stops duplicate active titles)
CREATE TABLE IF NOT EXISTS focus_tasks (
  task_id      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id   BIGINT UNSIGNED NOT NULL,
  category_id  SMALLINT UNSIGNED NOT NULL,
  status_id    SMALLINT UNSIGNED NOT NULL,
  title        VARCHAR(100) NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  deleted_at   DATETIME NULL,
  active_title_key VARCHAR(100) GENERATED ALWAYS AS
    (CASE WHEN deleted_at IS NULL THEN LOWER(TRIM(title)) END) STORED,
  UNIQUE KEY uq_focus_tasks_active_title (student_id, active_title_key),
  KEY idx_focus_tasks_student_filters (student_id, deleted_at, status_id, category_id, created_at),
  CHECK (CHAR_LENGTH(TRIM(title)) BETWEEN 3 AND 100),
  FOREIGN KEY (student_id)  REFERENCES students (student_id),
  FOREIGN KEY (category_id) REFERENCES focus_categories (category_id),
  FOREIGN KEY (status_id)   REFERENCES focus_task_statuses (status_id)
);

-- Completed timer sessions only
CREATE TABLE IF NOT EXISTS focus_sessions (
  session_id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id             BIGINT UNSIGNED NOT NULL,
  task_title_snapshot VARCHAR(100) NOT NULL,
  session_type        VARCHAR(10) NOT NULL,
  duration_minutes    SMALLINT UNSIGNED NOT NULL,
  started_at          DATETIME NOT NULL,
  completed_at        DATETIME NOT NULL,
  CHECK (session_type IN ('POMODORO', 'CUSTOM')),
  CHECK (duration_minutes BETWEEN 1 AND 180),
  CHECK (completed_at > started_at),
  KEY idx_focus_sessions_task_completed (task_id, completed_at),
  FOREIGN KEY (task_id) REFERENCES focus_tasks (task_id)
);

-- History of task changes (filled automatically by the triggers)
CREATE TABLE IF NOT EXISTS focus_task_activity (
  activity_id     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id         BIGINT UNSIGNED NOT NULL,
  event_type      VARCHAR(24) NOT NULL,
  old_title       VARCHAR(100) NULL,
  new_title       VARCHAR(100) NULL,
  old_category_id SMALLINT UNSIGNED NULL,
  new_category_id SMALLINT UNSIGNED NULL,
  old_status_id   SMALLINT UNSIGNED NULL,
  new_status_id   SMALLINT UNSIGNED NULL,
  changed_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_focus_task_activity_task_changed (task_id, changed_at),
  CHECK (event_type IN ('CREATED', 'TITLE_CHANGED', 'CATEGORY_CHANGED', 'STATUS_CHANGED', 'SOFT_DELETED')),
  FOREIGN KEY (task_id)         REFERENCES focus_tasks (task_id),
  FOREIGN KEY (old_category_id) REFERENCES focus_categories (category_id),
  FOREIGN KEY (new_category_id) REFERENCES focus_categories (category_id),
  FOREIGN KEY (old_status_id)   REFERENCES focus_task_statuses (status_id),
  FOREIGN KEY (new_status_id)   REFERENCES focus_task_statuses (status_id)
);

-- Starting data (safe to run again)
INSERT IGNORE INTO students (student_id) VALUES (1);

INSERT IGNORE INTO focus_categories (category_name, description) VALUES
  ('Academic', 'Assignments and academic responsibilities'),
  ('Study',    'Subject revision and study practice'),
  ('Project',  'Project and development work'),
  ('Learning', 'Learning resources and documentation'),
  ('Personal', 'Personal tasks and routines');

INSERT IGNORE INTO focus_task_statuses (status_name) VALUES ('Pending'), ('Completed');

-- Triggers: write every task change into focus_task_activity
DROP TRIGGER IF EXISTS trg_focus_tasks_after_insert;
CREATE TRIGGER trg_focus_tasks_after_insert AFTER INSERT ON focus_tasks
FOR EACH ROW
  INSERT INTO focus_task_activity (task_id, event_type, new_title, new_category_id, new_status_id)
  VALUES (NEW.task_id, 'CREATED', NEW.title, NEW.category_id, NEW.status_id);

DROP TRIGGER IF EXISTS trg_focus_tasks_after_update;
-- Keep the trigger body to one SQL statement so mysql2 can execute this schema
-- file with multipleStatements enabled (DELIMITER is a Workbench command, not SQL).
CREATE TRIGGER trg_focus_tasks_after_update AFTER UPDATE ON focus_tasks
FOR EACH ROW
INSERT INTO focus_task_activity (
  task_id, event_type, old_title, new_title,
  old_category_id, new_category_id, old_status_id, new_status_id
)
SELECT NEW.task_id, 'TITLE_CHANGED', OLD.title, NEW.title,
       NULL, NULL, NULL, NULL
WHERE NOT (OLD.title <=> NEW.title)
UNION ALL
SELECT NEW.task_id, 'CATEGORY_CHANGED', NULL, NULL,
       OLD.category_id, NEW.category_id, NULL, NULL
WHERE NOT (OLD.category_id <=> NEW.category_id)
UNION ALL
SELECT NEW.task_id, 'STATUS_CHANGED', NULL, NULL,
       NULL, NULL, OLD.status_id, NEW.status_id
WHERE NOT (OLD.status_id <=> NEW.status_id)
UNION ALL
SELECT NEW.task_id, 'SOFT_DELETED', OLD.title, NEW.title,
       OLD.category_id, NEW.category_id, OLD.status_id, NEW.status_id
WHERE OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL;
