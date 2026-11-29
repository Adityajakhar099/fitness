import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Load .env if present
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...vals] = trimmed.split('=');
      if (key && vals.length > 0) {
        process.env[key.trim()] = vals.join('=').trim();
      }
    }
  });
}

const dbDir = process.env.DATA_DIR || path.join(process.cwd(), 'server', 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.join(dbDir, 'fitness.db');
const db = new DatabaseSync(dbPath);

// Ensure tables exist
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_login TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS login_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip TEXT NOT NULL,
    attempted_at TEXT NOT NULL,
    success INTEGER NOT NULL
  );
`);

const username = process.env.ADMIN_USERNAME || 'utsav_admin';
const email = process.env.ADMIN_EMAIL || 'utsavsaini.work@gmail.com';
const password = process.env.ADMIN_PASSWORD || 'UtsavCoach#2026!SecureKey';

const saltRounds = 10;
const passwordHash = bcrypt.hashSync(password, saltRounds);
const now = new Date().toISOString();

const existing = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);

if (existing) {
  db.prepare('UPDATE admins SET password_hash = ?, email = ? WHERE id = ?').run(passwordHash, email, existing.id);
  console.log(`[Admin Init] Existing administrator '${username}' password successfully updated.`);
} else {
  db.prepare('INSERT INTO admins (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    username,
    email,
    passwordHash,
    now
  );
  console.log(`[Admin Init] New administrator '${username}' created successfully.`);
}

console.log('--------------------------------------------------');
console.log('Administrator Account Credentials:');
console.log('User ID:   ', username);
console.log('Email:     ', email);
console.log('Password:  ', password);
console.log('Database:  ', dbPath);
console.log('--------------------------------------------------');
