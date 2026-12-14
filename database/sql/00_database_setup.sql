/*
  CampSpace DBMS - Part 4
  00_database_setup.sql
  Target: MySQL 8.0.38 (as listed in the DBMS CHO)

  Safe setup: creates the shared database only if it does not exist.
  It does not drop or overwrite any existing database or table.
*/

SELECT VERSION() AS mysql_version;

CREATE DATABASE IF NOT EXISTS campspace_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE campspace_db;

-- Store and interpret DATETIME values in UTC consistently.
SET time_zone = '+00:00';

SELECT DATABASE() AS selected_database;
SELECT @@session.time_zone AS session_time_zone;
