// Runs SQL typed in the Code Editor (language "MYSQL") against the user's private scratch database.
//
// For safety this does NOT use the main database connection. It uses a separate MySQL user
// (created by sandbox-user.sql) that can only touch databases named campspace_sb_*, so
// typed SQL can never read or change the real CampSpace tables.
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';
import { login } from '../db.js';

let sandboxPool = null;

// Is the sandbox MySQL user set up in .env?
export function sandboxConfigured() {
  return Boolean(process.env.SANDBOX_DB_USER);
}

export function getSandboxPool() {
  if (!sandboxPool) {
    sandboxPool = mysql.createPool({
      ...login,
      user: process.env.SANDBOX_DB_USER,
      password: process.env.SANDBOX_DB_PASSWORD || '',
      multipleStatements: true,
      connectionLimit: 4,
    });
  }
  return sandboxPool;
}

// One private scratch database per user, e.g. campspace_sb_3f2a9c01b7d4
function sandboxDbName(email) {
  return `campspace_sb_${crypto.createHash('sha1').update(String(email)).digest('hex').slice(0, 12)}`;
}

// Turn rows into a plain-text table like the mysql command-line client.
function asTable(fields, rows) {
  const cols = fields.map((f) => f.name);
  if (!cols.length) return '';
  const cell = (v) =>
    v === null ? 'NULL' : v instanceof Date ? v.toISOString() : String(v);
  const body = rows.map((r) => cols.map((c) => cell(r[c])));
  const widths = cols.map((c, i) =>
    Math.max(c.length, ...body.map((r) => r[i].length), 1),
  );
  const line = '+' + widths.map((w) => '-'.repeat(w + 2)).join('+') + '+';
  const fmt = (arr) =>
    '| ' + arr.map((v, i) => v.padEnd(widths[i])).join(' | ') + ' |';
  const out = [
    line,
    fmt(cols),
    line,
    ...body.map(fmt),
    line,
    `${rows.length} row${rows.length === 1 ? '' : 's'}`,
  ];
  return out.join('\n');
}

const isOk = (r) =>
  r && !Array.isArray(r) && typeof r === 'object' && 'affectedRows' in r;

export async function runSql({ code, email, timeoutMs }) {
  const started = Date.now();
  const dbName = sandboxDbName(email);
  const conn = await getSandboxPool().getConnection();
  let broken = false; // a timed-out connection may still be busy, so we throw it away
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`,
    );
    await conn.query(`USE \`${dbName}\``);

    const [rows, fields] = await conn.query({ sql: code, timeout: timeoutMs });

    // One statement -> rows is a plain array / OK packet. Several -> an array of those.
    const multi =
      Array.isArray(rows) &&
      rows.length > 0 &&
      (Array.isArray(rows[0]) || isOk(rows[0]));
    const results = multi ? rows : [rows];
    const fieldLists = multi ? fields || [] : [fields];

    const parts = results.map((res, i) => {
      if (isOk(res)) {
        const extra = res.insertId ? `, last insert id ${res.insertId}` : '';
        return `Query OK, ${res.affectedRows} row(s) affected${extra}`;
      }
      return asTable(fieldLists[i] || [], res);
    });

    return {
      stdout: parts.join('\n\n') || 'Query OK',
      stderr: '',
      exitCode: 0,
      timedOut: false,
      truncated: false,
      phase: 'run',
      durationMs: Date.now() - started,
    };
  } catch (err) {
    const timedOut = err.code === 'PROTOCOL_SEQUENCE_TIMEOUT';
    if (timedOut) broken = true;
    return {
      stdout: '',
      stderr: timedOut
        ? 'Query timed out.'
        : `SQL error${err.errno ? ` ${err.errno}` : ''}: ${err.sqlMessage || err.message}`,
      exitCode: 1,
      timedOut,
      truncated: false,
      phase: 'run',
      durationMs: Date.now() - started,
    };
  } finally {
    if (broken) conn.destroy();
    else conn.release();
  }
}
