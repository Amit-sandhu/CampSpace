/*
  Creates the two lookup tables used by Focus tasks.
  Lookup tables prevent category/status text from being repeated in every task.
*/

USE campspace_db;

CREATE TABLE IF NOT EXISTS focus_categories (
  category_id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(30) NOT NULL,
  description VARCHAR(150) NULL,
  PRIMARY KEY (category_id),
  CONSTRAINT uq_focus_categories_name UNIQUE (category_name)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS focus_task_statuses (
  status_id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status_name VARCHAR(20) NOT NULL,
  PRIMARY KEY (status_id),
  CONSTRAINT uq_focus_task_statuses_name UNIQUE (status_name)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

-- INSERT IGNORE makes these reference rows safe to run again.
INSERT IGNORE INTO focus_categories (category_name, description)
VALUES
  ('Academic', 'Assignments and academic responsibilities'),
  ('Study', 'Subject revision and study practice'),
  ('Project', 'Project and development work'),
  ('Learning', 'Learning resources and documentation'),
  ('Personal', 'Personal tasks and routines');

INSERT IGNORE INTO focus_task_statuses (status_name)
VALUES
  ('Pending'),
  ('Completed');

-- Verify lookup values.
SELECT category_id, category_name, description
FROM focus_categories
ORDER BY category_id;

SELECT status_id, status_name
FROM focus_task_statuses
ORDER BY status_id;
