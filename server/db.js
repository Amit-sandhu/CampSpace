// The ONLY file that connects Node.js to MySQL.
//
// Everywhere else in the server you just write:
//
//     const rows = await query('SELECT * FROM notes WHERE user_email = ?', [email]);
//
// - SELECT  -> returns an array of rows
// - INSERT / UPDATE / DELETE -> returns { insertId, affectedRows }
// The "?" marks are filled from the array, which keeps the query safe from SQL injection.

import fs from 'node:fs';
import mysql from 'mysql2/promise';
import { repairOldMerchTables } from './merch/repair-old-tables.js';

// Login details come from the .env file (see .env.example)
export const login = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456789',
};
const DB_NAME = (process.env.DB_NAME || 'campspace_db').replace(/\W/g, '');

let pool; // set by connectToDatabase()

// Called once when the server starts: creates the database and tables if they are
// missing, then opens a pool of connections that the rest of the server shares.
export async function connectToDatabase() {
  const setup = await mysql.createConnection({ ...login, multipleStatements: true });
  await setup.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4`);
  await setup.query(`USE \`${DB_NAME}\``);
  await setup.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  // Merch: first fix tables left over from an older Merch version, then create the current ones.
  await repairOldMerchTables(setup);
  // Merch owns a separate schema file so its database concepts stay isolated.
  await setup.query(fs.readFileSync(new URL('./merch/schema.sql', import.meta.url), 'utf8'));
  await setup.end();

  // dateStrings: dates come back as plain text like "2026-12-08" instead of JS Date objects
  pool = mysql.createPool({ ...login, database: DB_NAME, dateStrings: true });
}

// Run one SQL statement. See the top of this file for examples.
export async function query(sql, values) {
  const [result] = await pool.query(sql, values);
  return result;
}
