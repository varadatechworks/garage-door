import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 14 || password === 'change-this-before-first-run') {
  console.error('Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 14 characters in backend/.env.');
  process.exitCode = 1;
} else {
  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.query(`INSERT INTO admins(email,password_hash) VALUES($1,$2)
      ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash, is_active=TRUE, updated_at=NOW()`, [email, hash]);
    console.log('Admin account created/updated:', email);
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { await pool.end(); }
}