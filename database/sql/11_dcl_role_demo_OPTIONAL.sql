/*
  OPTIONAL CHO DEMONSTRATION: DCL (GRANT and REVOKE)
  Creates a temporary read-only role, shows its permission, then removes it.
  Run only if your MySQL account has CREATE ROLE / GRANT privileges.
*/

USE campspace_db;

CREATE ROLE IF NOT EXISTS 'focus_readonly';
GRANT SELECT ON campspace_db.* TO 'focus_readonly';
SHOW GRANTS FOR 'focus_readonly';

REVOKE SELECT ON campspace_db.* FROM 'focus_readonly';
SHOW GRANTS FOR 'focus_readonly';

DROP ROLE IF EXISTS 'focus_readonly';
