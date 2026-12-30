import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { db } from '../server/db.js';

const email = (process.env.FOUNDER_EMAIL || '').trim().toLowerCase();
const password = process.env.FOUNDER_PASSWORD || '';
const name = (process.env.FOUNDER_NAME || 'SPARK-SOULS Founder').trim();

if (!email || !password) {
  console.error('Set FOUNDER_EMAIL and FOUNDER_PASSWORD in your .env file first.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('Founder password must be at least 12 characters.');
  process.exit(1);
}

const existing = db.prepare('SELECT id, role FROM users WHERE email = ?').get(email);
if (existing) {
  if (existing.role === 'FOUNDER_ADMIN') {
    console.log(`Founder account already exists: ${email}`);
    process.exit(0);
  }
  console.error('That email already belongs to a non-admin account. Choose another FOUNDER_EMAIL.');
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);
db.prepare(`
  INSERT INTO users (id, email, password_hash, full_name, role)
  VALUES (?, ?, ?, ?, 'FOUNDER_ADMIN')
`).run(randomUUID(), email, passwordHash, name);

console.log(`Founder account created: ${email}`);
console.log('Sign in at /login. Store the password securely; it is not shown again.');
