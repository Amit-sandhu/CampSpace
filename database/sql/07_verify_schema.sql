/* Run after the DDL and optional demo-data scripts. */

USE campspace_db;

SHOW TABLES LIKE 'focus_%';

SELECT
  TABLE_NAME,
  ENGINE,
  TABLE_COLLATION
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME LIKE 'focus_%'
ORDER BY TABLE_NAME;

SELECT
  TABLE_NAME,
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_KEY,
  EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME LIKE 'focus_%'
ORDER BY TABLE_NAME, ORDINAL_POSITION;

-- Count records by Focus table.
SELECT 'focus_categories' AS table_name, COUNT(*) AS record_count FROM focus_categories
UNION ALL
SELECT 'focus_task_statuses', COUNT(*) FROM focus_task_statuses
UNION ALL
SELECT 'focus_tasks', COUNT(*) FROM focus_tasks
UNION ALL
SELECT 'focus_sessions', COUNT(*) FROM focus_sessions
UNION ALL
SELECT 'focus_task_activity', COUNT(*) FROM focus_task_activity;
