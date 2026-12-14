/*
  OPTIONAL SHARED TABLE CONTRACT
  Run this file ONLY if:
  1) the group agrees that campspace_db is the shared database, AND
  2) no students table exists yet.

  This creates only the minimum shared identity key required by Focus.
  It does not create or alter any friends' module tables.
  If a students table already exists, do NOT run this file as a replacement;
  inspect its student_id column and ensure it is BIGINT UNSIGNED.
*/

USE campspace_db;

CREATE TABLE IF NOT EXISTS students (
  student_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (student_id)
) ENGINE = InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

-- Confirm that the expected key exists and check its exact MySQL type.
SELECT
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_KEY,
  EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'students'
  AND COLUMN_NAME = 'student_id';
