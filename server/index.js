// Production entry: serves the built frontend (dist/) plus the Express API.
// Usage: npm run build && npm start
import path from 'path';
import fs from 'fs';
import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import app, { uploadDir, db } from './server.js';

const root = process.cwd();

// Rotate admin credentials from host env vars (the repo's .env values are public).
// ADMIN_USERNAME gets ADMIN_PASSWORD; every other admin account is locked.
if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
  const username = process.env.ADMIN_USERNAME.trim();
  const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
  const email = process.env.ADMIN_EMAIL || '';
  const existing = db.prepare('SELECT id FROM admins WHERE username = ?').get(username);
  if (existing) {
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hash, existing.id);
  } else {
    db.prepare('INSERT INTO admins (username, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(username, email, hash, new Date().toISOString());
  }
  const locked = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10);
  db.prepare('UPDATE admins SET password_hash = ? WHERE username != ?').run(locked, username);
  console.log(`Admin credentials set for '${username}'; other admin accounts locked.`);
}
const distDir = path.join(root, 'dist');
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);

// Admin-uploaded images (written at runtime, so not part of dist/)
app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }));

// Hero video lives in /video at repo root (outside public/), so serve it directly
app.use('/video', express.static(path.join(root, 'video'), { maxAge: '7d' }));

// Built frontend; express.static handles HTTP Range requests for videos
app.use(express.static(distDir, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.includes(`${path.sep}assets${path.sep}`)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  },
}));

// Unknown API routes return JSON 404 instead of the SPA shell
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// SPA fallback for client-side routes (/programs, /inquire, /admin, ...)
const indexHtml = path.join(distDir, 'index.html');
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!fs.existsSync(indexHtml)) return res.status(500).send('Run "npm run build" first.');
  res.sendFile(indexHtml);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`coachutsav server listening on port ${PORT}`);
});
