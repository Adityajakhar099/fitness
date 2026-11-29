import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import { initDatabase } from './init-db.js';
import { registerProgramRoutes } from './programs-api.js';
import { registerJourneyRoutes } from './journey-api.js';

// Load .env
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...vals] = trimmed.split('=');
      if (key && vals.length > 0 && process.env[key.trim()] === undefined) {
        process.env[key.trim()] = vals.join('=').trim();
      }
    }
  });
}

const JWT_SECRET = process.env.JWT_SECRET || 'utsav_admin_jwt_secret_key_2026_fitness_default';

// Database setup
const dbDir = process.env.DATA_DIR || path.join(process.cwd(), 'server', 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.join(dbDir, 'fitness.db');
// First boot on a fresh persistent disk: seed it with the database committed in the repo
const seedDbPath = path.join(process.cwd(), 'server', 'data', 'fitness.db');
if (!fs.existsSync(dbPath) && dbPath !== seedDbPath && fs.existsSync(seedDbPath)) {
  fs.copyFileSync(seedDbPath, dbPath);
  console.log(`Seeded database from ${seedDbPath}`);
}
export const db = new DatabaseSync(dbPath);
initDatabase(db);

// Uploads configuration
export const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
// Seed a fresh upload dir with images committed in public/uploads
const seedUploadDir = path.join(process.cwd(), 'public', 'uploads');
if (uploadDir !== seedUploadDir && fs.existsSync(seedUploadDir)) {
  for (const f of fs.readdirSync(seedUploadDir)) {
    const dest = path.join(uploadDir, f);
    if (!fs.existsSync(dest)) fs.copyFileSync(path.join(seedUploadDir, f), dest);
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const cleanBase = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e5)}`;
    cb(null, `${cleanBase}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WEBP, and GIF images are permitted.'));
    }
  },
});

// SSE connection pool for real-time updates
const sseClients = new Set();
export function broadcastTransformationsUpdated() {
  const message = `data: ${JSON.stringify({ type: 'TRANSFORMATIONS_UPDATED', timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

export function broadcastProgramsUpdated() {
  const message = `data: ${JSON.stringify({ type: 'PROGRAMS_UPDATED', timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

export function broadcastJourneyCardsUpdated() {
  const message = `data: ${JSON.stringify({ type: 'JOURNEY_CARDS_UPDATED', timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Helpers to map DB row to client object
export function mapRowToClient(row, index = 0) {
  let customMetrics = [];
  try {
    if (row.custom_metrics) {
      customMetrics = JSON.parse(row.custom_metrics);
    }
  } catch {
    customMetrics = [];
  }

  const specs = customMetrics.length > 0 ? customMetrics : [
    { label: 'COACH', value: row.coach_name || 'Utsav' },
    { label: 'TIMELINE', value: row.timeline || '12 Weeks', highlight: 'gold' },
    { label: 'APPROACH', value: row.approach || 'Personalized Diet Plan' },
    { label: 'FOUNDATION', value: row.foundation || 'Zero Starvation • Injury-Aware', highlight: 'lime' },
    { label: 'WAIST DROP', value: row.waist_drop || '-3.5 Inches' },
    { label: 'ADHERENCE', value: row.adherence || '96% Weekly Logs' },
  ];

  const sliderData = {
    beforeImage: row.before_image,
    afterImage: row.after_image,
    beforeLabel: row.before_label || 'INITIAL // START',
    afterLabel: row.after_label || 'CURRENT // RESULT',
    beforeCaption: row.before_caption || 'BASELINE',
    afterCaption: row.after_caption || 'RESULT',
    duration: row.duration || '12 WEEKS',
    clientName: row.client_name,
  };

  const wheelAngles = [180, 135, 90, 45, 0, 315, 270, 225];
  const baseAngle = wheelAngles[index % wheelAngles.length] ?? 180;

  return {
    id: row.id,
    index,
    number: String(index + 1).padStart(2, '0'),
    clientName: row.client_name,
    category: row.category,
    eyebrow: row.eyebrow || row.category,
    headline: row.headline,
    headlineAccent: row.headline_accent || '',
    quote: row.quote,
    fullStory: row.full_story || '',
    coachName: row.coach_name || 'Utsav',
    isSlider: Boolean(row.is_slider),
    sliderData,
    beforeImage: row.before_image,
    afterImage: row.after_image,
    thumbnail: row.after_image || row.before_image,
    podBadge: row.pod_badge || 'TRANSFORMATION',
    duration: row.duration || '12 WEEKS',
    timeline: row.timeline || '',
    approach: row.approach || '',
    foundation: row.foundation || '',
    waistDrop: row.waist_drop || '',
    adherence: row.adherence || '',
    customMetrics,
    specs,
    isPublished: Boolean(row.is_published),
    isFeaturedWheel: Boolean(row.is_featured_wheel),
    wheelOrder: row.wheel_order || 1,
    hasClientConsent: Boolean(row.has_client_consent),
    baseAngle,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Authentication middleware
export function requireAdminAuth(req, res, next) {
  let token = null;

  if (req.cookies && req.cookies.admin_token) {
    token = req.cookies.admin_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.substring(7).trim();
  }

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized. Admin authentication token required.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = db.prepare('SELECT id, username, email FROM admins WHERE id = ?').get(decoded.id);

    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized. Admin account not found.' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized. Session expired or invalid token.' });
  }
}

// Express App
export const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============================================================================
// 1. AUTHENTICATION ENDPOINTS
// ============================================================================

// POST /api/admin/login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  // Rate Limiting: Max 5 failed attempts in the last 15 minutes
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const failedAttempts = db
    .prepare('SELECT COUNT(*) as count FROM login_attempts WHERE ip = ? AND success = 0 AND attempted_at > ?')
    .get(ip, fifteenMinutesAgo);

  if (failedAttempts && failedAttempts.count >= 5) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
    });
  }

  const cleanUser = String(username).trim();
  const admin = db
    .prepare('SELECT * FROM admins WHERE username = ? OR email = ?')
    .get(cleanUser, cleanUser);

  if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
    // Record failed attempt
    db.prepare('INSERT INTO login_attempts (ip, attempted_at, success) VALUES (?, ?, 0)').run(
      ip,
      new Date().toISOString()
    );
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  // Record successful attempt & update last_login
  const now = new Date().toISOString();
  db.prepare('INSERT INTO login_attempts (ip, attempted_at, success) VALUES (?, ?, 1)').run(ip, now);
  db.prepare('UPDATE admins SET last_login = ? WHERE id = ?').run(now, admin.id);

  // Generate short-lived JWT (8 hours)
  const token = jwt.sign(
    { id: admin.id, username: admin.username, email: admin.email, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  // Set secure HTTP-only cookie
  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });

  return res.json({
    ok: true,
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: 'admin',
    },
    message: 'Authentication successful.',
  });
});

// GET /api/admin/me
app.get('/api/admin/me', requireAdminAuth, (req, res) => {
  return res.json({
    ok: true,
    admin: {
      id: req.admin.id,
      username: req.admin.username,
      email: req.admin.email,
      role: 'admin',
    },
  });
});

// POST /api/admin/logout
app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('admin_token', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  return res.json({ ok: true, message: 'Logged out successfully.' });
});

// PUT /api/admin/account/username — Change admin username
app.put('/api/admin/account/username', requireAdminAuth, (req, res) => {
  const { newUsername, currentPassword } = req.body || {};

  if (!newUsername || !currentPassword) {
    return res.status(400).json({ error: 'New username and current password are required.' });
  }

  const cleanUsername = String(newUsername).trim();
  if (cleanUsername.length < 3 || cleanUsername.length > 50) {
    return res.status(400).json({ error: 'Username must be between 3 and 50 characters.' });
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(cleanUsername)) {
    return res.status(400).json({
      error: 'Username may only contain letters, numbers, dots, underscores, and hyphens.',
    });
  }

  const adminRecord = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.id);
  if (!adminRecord) {
    return res.status(404).json({ error: 'Admin account not found.' });
  }

  if (!bcrypt.compareSync(String(currentPassword), adminRecord.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  if (cleanUsername === adminRecord.username) {
    return res.status(400).json({ error: 'New username must be different from your current username.' });
  }

  const existingUser = db
    .prepare('SELECT id FROM admins WHERE username = ? AND id != ?')
    .get(cleanUsername, adminRecord.id);

  if (existingUser) {
    return res.status(409).json({ error: 'That username is already in use.' });
  }

  db.prepare('UPDATE admins SET username = ? WHERE id = ?').run(cleanUsername, adminRecord.id);

  const token = jwt.sign(
    { id: adminRecord.id, username: cleanUsername, email: adminRecord.email, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });

  return res.json({
    ok: true,
    token,
    admin: {
      id: adminRecord.id,
      username: cleanUsername,
      email: adminRecord.email,
      role: 'admin',
    },
    message: `Username updated to "${cleanUsername}" successfully.`,
  });
});

// PUT /api/admin/account/password — Change admin password
app.put('/api/admin/account/password', requireAdminAuth, (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body || {};

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required.' });
  }

  const nextPassword = String(newPassword);
  if (nextPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  if (confirmPassword !== undefined && nextPassword !== String(confirmPassword)) {
    return res.status(400).json({ error: 'New password and confirmation do not match.' });
  }

  const adminRecord = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.id);
  if (!adminRecord) {
    return res.status(404).json({ error: 'Admin account not found.' });
  }

  if (!bcrypt.compareSync(String(currentPassword), adminRecord.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  if (bcrypt.compareSync(nextPassword, adminRecord.password_hash)) {
    return res.status(400).json({ error: 'New password must be different from your current password.' });
  }

  const newHash = bcrypt.hashSync(nextPassword, 10);
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(newHash, adminRecord.id);

  const token = jwt.sign(
    { id: adminRecord.id, username: adminRecord.username, email: adminRecord.email, role: 'admin' },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });

  return res.json({
    ok: true,
    token,
    admin: {
      id: adminRecord.id,
      username: adminRecord.username,
      email: adminRecord.email,
      role: 'admin',
    },
    message: 'Password updated successfully.',
  });
});

// ============================================================================
// 2. ADMIN STATS & CLIENT MANAGEMENT (PROTECTED)
// ============================================================================

// GET /api/admin/stats
app.get('/api/admin/stats', requireAdminAuth, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM transformations').get().count;
  const published = db.prepare('SELECT COUNT(*) as count FROM transformations WHERE is_published = 1').get().count;
  const featured = db.prepare('SELECT COUNT(*) as count FROM transformations WHERE is_featured_wheel = 1').get().count;
  const drafts = db.prepare('SELECT COUNT(*) as count FROM transformations WHERE is_published = 0').get().count;

  return res.json({
    stats: {
      totalClients: total,
      publishedCount: published,
      featuredWheelCount: featured,
      draftCount: drafts,
    },
  });
});

// GET /api/admin/transformations
app.get('/api/admin/transformations', requireAdminAuth, (req, res) => {
  const { q, status, wheel } = req.query || {};

  let query = 'SELECT * FROM transformations WHERE 1=1';
  const params = [];

  if (q && String(q).trim()) {
    query += ' AND (client_name LIKE ? OR headline LIKE ? OR quote LIKE ? OR category LIKE ?)';
    const term = `%${String(q).trim()}%`;
    params.push(term, term, term, term);
  }

  if (status === 'published') {
    query += ' AND is_published = 1';
  } else if (status === 'draft') {
    query += ' AND is_published = 0';
  }

  if (wheel === 'wheel') {
    query += ' AND is_featured_wheel = 1';
  } else if (wheel === 'not_wheel') {
    query += ' AND is_featured_wheel = 0';
  }

  query += ' ORDER BY wheel_order ASC, created_at DESC';

  const rows = db.prepare(query).all(...params);
  const clients = rows.map((r, i) => mapRowToClient(r, i));

  return res.json({ clients });
});

// GET /api/admin/transformations/:id
app.get('/api/admin/transformations/:id', requireAdminAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM transformations WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: 'Client transformation not found.' });
  }
  return res.json({ client: mapRowToClient(row) });
});

// POST /api/admin/transformations
app.post('/api/admin/transformations', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const clientName = (body.client_name || body.clientName || '').trim();

  if (!clientName) {
    return res.status(400).json({ error: 'Client name is required.' });
  }

  // Generate ID / Slug
  let id = (body.id || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!id) {
    id = clientName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/^-+|-+$/g, '');
  }
  // Ensure uniqueness
  let finalId = id;
  let count = 1;
  while (db.prepare('SELECT id FROM transformations WHERE id = ?').get(finalId)) {
    finalId = `${id}-${count++}`;
  }

  const now = new Date().toISOString();
  const maxOrderRow = db.prepare('SELECT MAX(wheel_order) as maxOrder FROM transformations').get();
  const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;

  const category = (body.category || 'CLIENT TRANSFORMATION // RECOMP').trim();
  const eyebrow = (body.eyebrow || category).trim();
  const headline = (body.headline || `${clientName}'s Transformation`).trim();
  const headlineAccent = (body.headline_accent || body.headlineAccent || '').trim();
  const quote = (body.quote || '').trim();
  const fullStory = (body.full_story || body.fullStory || '').trim();
  const coachName = (body.coach_name || body.coachName || 'Utsav').trim();
  const isSlider = body.is_slider !== undefined ? (body.is_slider ? 1 : 0) : 1;
  const beforeImage = body.before_image || body.beforeImage || '/images/prateek-before.jpg';
  const afterImage = body.after_image || body.afterImage || '/images/prateek-after.jpg';
  const beforeLabel = (body.before_label || body.beforeLabel || 'INITIAL // START').trim();
  const afterLabel = (body.after_label || body.afterLabel || 'CURRENT // RESULT').trim();
  const beforeCaption = (body.before_caption || body.beforeCaption || 'BASELINE').trim();
  const afterCaption = (body.after_caption || body.afterCaption || 'RESULT').trim();
  const duration = (body.duration || '12 WEEKS').trim();
  const podBadge = (body.pod_badge || body.podBadge || 'TRANSFORMATION').trim();
  const timeline = (body.timeline || '').trim();
  const approach = (body.approach || '').trim();
  const foundation = (body.foundation || '').trim();
  const waistDrop = (body.waist_drop || body.waistDrop || '').trim();
  const adherence = (body.adherence || '').trim();

  let customMetricsStr = '[]';
  if (Array.isArray(body.custom_metrics || body.customMetrics)) {
    customMetricsStr = JSON.stringify(body.custom_metrics || body.customMetrics);
  } else if (body.specs && Array.isArray(body.specs)) {
    customMetricsStr = JSON.stringify(body.specs);
  }

  const isPublished = body.is_published !== undefined ? (body.is_published ? 1 : 0) : 1;
  const isFeaturedWheel = body.is_featured_wheel !== undefined ? (body.is_featured_wheel ? 1 : 0) : 1;
  const wheelOrder = typeof body.wheel_order === 'number' ? body.wheel_order : nextOrder;
  const hasClientConsent = body.has_client_consent !== undefined ? (body.has_client_consent ? 1 : 0) : 1;

  db.prepare(`
    INSERT INTO transformations (
      id, client_name, category, eyebrow, headline, headline_accent, quote, full_story,
      coach_name, is_slider, before_image, after_image, before_label, after_label,
      before_caption, after_caption, duration, pod_badge, timeline, approach, foundation,
      waist_drop, adherence, custom_metrics, is_published, is_featured_wheel, wheel_order,
      has_client_consent, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `).run(
    finalId, clientName, category, eyebrow, headline, headlineAccent, quote, fullStory,
    coachName, isSlider, beforeImage, afterImage, beforeLabel, afterLabel,
    beforeCaption, afterCaption, duration, podBadge, timeline, approach, foundation,
    waistDrop, adherence, customMetricsStr, isPublished, isFeaturedWheel, wheelOrder,
    hasClientConsent, now, now
  );

  broadcastTransformationsUpdated();

  const created = db.prepare('SELECT * FROM transformations WHERE id = ?').get(finalId);
  return res.status(201).json({
    ok: true,
    message: 'Transformation record added successfully!',
    client: mapRowToClient(created),
  });
});

// PUT /api/admin/transformations/:id
app.put('/api/admin/transformations/:id', requireAdminAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM transformations WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Client record not found.' });
  }

  const body = req.body || {};
  const clientName = (body.client_name || body.clientName || existing.client_name).trim();
  const category = (body.category || existing.category).trim();
  const eyebrow = (body.eyebrow || existing.eyebrow || category).trim();
  const headline = (body.headline || existing.headline).trim();
  const headlineAccent = (body.headline_accent !== undefined ? body.headline_accent : existing.headline_accent) || '';
  const quote = (body.quote !== undefined ? body.quote : existing.quote).trim();
  const fullStory = (body.full_story !== undefined ? body.full_story : existing.full_story) || '';
  const coachName = (body.coach_name || existing.coach_name || 'Utsav').trim();
  const isSlider = body.is_slider !== undefined ? (body.is_slider ? 1 : 0) : existing.is_slider;
  const beforeImage = body.before_image || body.beforeImage || existing.before_image;
  const afterImage = body.after_image || body.afterImage || existing.after_image;
  const beforeLabel = (body.before_label || existing.before_label || 'INITIAL // START').trim();
  const afterLabel = (body.after_label || existing.after_label || 'CURRENT // RESULT').trim();
  const beforeCaption = (body.before_caption || existing.before_caption || 'BASELINE').trim();
  const afterCaption = (body.after_caption || existing.after_caption || 'RESULT').trim();
  const duration = (body.duration || existing.duration || '12 WEEKS').trim();
  const podBadge = (body.pod_badge || existing.pod_badge || 'TRANSFORMATION').trim();
  const timeline = (body.timeline !== undefined ? body.timeline : existing.timeline) || '';
  const approach = (body.approach !== undefined ? body.approach : existing.approach) || '';
  const foundation = (body.foundation !== undefined ? body.foundation : existing.foundation) || '';
  const waistDrop = (body.waist_drop !== undefined ? body.waist_drop : existing.waist_drop) || '';
  const adherence = (body.adherence !== undefined ? body.adherence : existing.adherence) || '';

  let customMetricsStr = existing.custom_metrics || '[]';
  if (Array.isArray(body.custom_metrics || body.customMetrics)) {
    customMetricsStr = JSON.stringify(body.custom_metrics || body.customMetrics);
  } else if (body.specs && Array.isArray(body.specs)) {
    customMetricsStr = JSON.stringify(body.specs);
  }

  const isPublished = body.is_published !== undefined ? (body.is_published ? 1 : 0) : existing.is_published;
  const isFeaturedWheel = body.is_featured_wheel !== undefined ? (body.is_featured_wheel ? 1 : 0) : existing.is_featured_wheel;
  const wheelOrder = typeof body.wheel_order === 'number' ? body.wheel_order : existing.wheel_order;
  const hasClientConsent = body.has_client_consent !== undefined ? (body.has_client_consent ? 1 : 0) : existing.has_client_consent;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE transformations SET
      client_name = ?, category = ?, eyebrow = ?, headline = ?, headline_accent = ?,
      quote = ?, full_story = ?, coach_name = ?, is_slider = ?, before_image = ?,
      after_image = ?, before_label = ?, after_label = ?, before_caption = ?,
      after_caption = ?, duration = ?, pod_badge = ?, timeline = ?, approach = ?,
      foundation = ?, waist_drop = ?, adherence = ?, custom_metrics = ?,
      is_published = ?, is_featured_wheel = ?, wheel_order = ?, has_client_consent = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    clientName, category, eyebrow, headline, headlineAccent,
    quote, fullStory, coachName, isSlider, beforeImage,
    afterImage, beforeLabel, afterLabel, beforeCaption,
    afterCaption, duration, podBadge, timeline, approach,
    foundation, waistDrop, adherence, customMetricsStr,
    isPublished, isFeaturedWheel, wheelOrder, hasClientConsent,
    now, req.params.id
  );

  broadcastTransformationsUpdated();

  return res.json({
    ok: true,
    message: 'Transformation details updated successfully!',
  });
});

// PATCH /api/admin/transformations/:id/publish
app.patch('/api/admin/transformations/:id/publish', requireAdminAuth, (req, res) => {
  const { is_published } = req.body || {};
  const status = is_published ? 1 : 0;
  const now = new Date().toISOString();

  const info = db
    .prepare('UPDATE transformations SET is_published = ?, updated_at = ? WHERE id = ?')
    .run(status, now, req.params.id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Client record not found.' });
  }

  broadcastTransformationsUpdated();

  return res.json({
    ok: true,
    message: `Transformation ${status ? 'published' : 'moved to draft'} successfully.`,
  });
});

// PATCH /api/admin/transformations/:id/wheel
app.patch('/api/admin/transformations/:id/wheel', requireAdminAuth, (req, res) => {
  const { is_featured_wheel } = req.body || {};
  const status = is_featured_wheel ? 1 : 0;
  const now = new Date().toISOString();

  const info = db
    .prepare('UPDATE transformations SET is_featured_wheel = ?, updated_at = ? WHERE id = ?')
    .run(status, now, req.params.id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Client record not found.' });
  }

  broadcastTransformationsUpdated();

  return res.json({
    ok: true,
    message: `Transformation ${status ? 'added to' : 'removed from'} circular wheel.`,
  });
});

// PUT /api/admin/transformations-reorder
app.put('/api/admin/transformations-reorder', requireAdminAuth, (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'Items array is required for reordering.' });
  }

  const now = new Date().toISOString();
  for (const item of items) {
    if (item.id && typeof item.wheel_order === 'number') {
      db.prepare('UPDATE transformations SET wheel_order = ?, updated_at = ? WHERE id = ?').run(
        item.wheel_order,
        now,
        item.id
      );
    }
  }

  broadcastTransformationsUpdated();

  return res.json({ ok: true, message: 'Wheel display order updated successfully.' });
});

// DELETE /api/admin/transformations/:id
app.delete('/api/admin/transformations/:id', requireAdminAuth, (req, res) => {
  const info = db.prepare('DELETE FROM transformations WHERE id = ?').run(req.params.id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Client record not found.' });
  }

  broadcastTransformationsUpdated();

  return res.json({ ok: true, message: 'Client record permanently deleted.' });
});

// POST /api/admin/upload
app.post('/api/admin/upload', requireAdminAuth, upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No photograph file was provided.' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return res.json({
    ok: true,
    url: fileUrl,
    filename: req.file.filename,
    message: 'Photograph uploaded successfully.',
  });
});

// ============================================================================
// 3. PUBLIC TRANSFORMATION ENDPOINTS (FOR CLIENT STORIES & WHEEL)
// ============================================================================

// GET /api/transformations/wheel
app.get('/api/transformations/wheel', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM transformations WHERE is_published = 1 ORDER BY wheel_order ASC, created_at DESC')
    .all();

  const clients = rows.map((r, i) => mapRowToClient(r, i));
  return res.json({ clients });
});

// GET /api/transformations
app.get('/api/transformations', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM transformations WHERE is_published = 1 ORDER BY wheel_order ASC, created_at DESC')
    .all();

  const clients = rows.map((r, i) => mapRowToClient(r, i));
  return res.json({ clients });
});

// GET /api/transformations/events (Server-Sent Events)
app.get('/api/transformations/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);

  // Send initial ping
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', timestamp: Date.now() })}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// Register Program Management & Multi-Currency Checkout Endpoints
registerProgramRoutes(app, db, requireAdminAuth, broadcastProgramsUpdated);

// Register Coach Journey Milestone Cards Management Endpoints
registerJourneyRoutes(app, db, requireAdminAuth, broadcastJourneyCardsUpdated);

export default app;
