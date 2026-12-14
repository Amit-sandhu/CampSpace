// Sign up and log in.   POST /api/auth/register      POST /api/auth/login
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { Router } from 'express';
import { query } from '../db.js';
import { cleanText, handle } from '../helpers.js';

const router = Router();
const scrypt = promisify(crypto.scrypt);

// Passwords are never stored as plain text. We store "salt:hash" (salt = random text per user).
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 32);
  return `${salt}:${hash.toString('hex')}`;
}

async function passwordMatches(password, stored) {
  if (!stored.includes(':')) {
    // Accounts made by the old Java backend used a plain SHA-256 hash. Still accepted.
    return (
      crypto.createHash('sha256').update(password).digest('hex') === stored
    );
  }
  const [salt, hash] = stored.split(':');
  const attempt = await scrypt(password, salt, 32);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, 'hex'));
}

router.post(
  '/register',
  handle(async (req, res) => {
    const name = cleanText(req.body.name, 'Student');
    const email = cleanText(req.body.email).toLowerCase();
    const password = String(req.body.password || '');

    if (!email || password.length < 4) {
      return res
        .status(400)
        .json({ error: 'Valid email and password (4+ chars) are required.' });
    }
    const [existing] = await query('SELECT id FROM users WHERE email = ?', [
      email,
    ]);
    if (existing)
      return res
        .status(409)
        .json({ error: 'An account with that email already exists.' });

    await query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, await hashPassword(password)],
    );
    res.status(201).json({ email, name });
  }),
);

router.post(
  '/login',
  handle(async (req, res) => {
    const email = cleanText(req.body.email).toLowerCase();
    const password = String(req.body.password || '');

    const [user] = await query(
      'SELECT name, password_hash FROM users WHERE email = ?',
      [email],
    );
    if (!user || !(await passwordMatches(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    // Upgrade an old SHA-256 password to the safer format the first time the user logs in
    if (!user.password_hash.includes(':')) {
      await query('UPDATE users SET password_hash = ? WHERE email = ?', [
        await hashPassword(password),
        email,
      ]);
    }
    res.json({ email, name: user.name });
  }),
);

export default router;
