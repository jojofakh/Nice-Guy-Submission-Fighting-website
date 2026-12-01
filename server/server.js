// NGSF REST API. Every screen's data is stored in PostgreSQL.
// Run with: npm start   (create the database first with: npm run setup)
import { randomBytes } from 'node:crypto';
import express from 'express';
import { pool } from './db.js';

const app = express();
// 3001 unless PORT is set (for example if another project's server already uses 3001).
const PORT = Number(process.env.PORT || 3001);

// Profile photos arrive as data URLs, so allow a little more than the 100 KB default.
app.use(express.json({ limit: '1mb' }));

// ---------------------------------------------------------------------------
// Validation rules (the same ones the prototype checked in the browser)
// ---------------------------------------------------------------------------

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE = /^[0-9+()\-.\s]{7,30}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TAGS = new Set(['jiu-jitsu', 'kickboxing', 'mma', 'wrestling', 'beginner', 'kids', 'open-mat']);
const CATEGORIES = new Set(['general', 'closure', 'schedule', 'tournament']);

const str = (value) => (typeof value === 'string' ? value.trim() : '');
const hasErrors = (errors) => Object.keys(errors).length > 0;

function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Use at least 8 characters.';
  // bcrypt only reads the first 72 bytes.
  if (Buffer.byteLength(password) > 72) return 'Keep it under 72 characters.';
  return undefined;
}

function isIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

/** Today's date at the gym (Evansville, Central time). */
const gymToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());

// ---------------------------------------------------------------------------
// Rows -> the JSON shapes the React app uses
// ---------------------------------------------------------------------------

const PROFILE_COLUMNS = `id, email, full_name, role, created_at, birth_date, phone,
  emergency_contact_name, emergency_contact_phone, avatar`;

const toProfile = (r) => ({
  id: r.id,
  email: r.email,
  fullName: r.full_name,
  role: r.role,
  createdAt: r.created_at.toISOString(),
  birthDate: r.birth_date,
  phone: r.phone,
  emergencyContactName: r.emergency_contact_name,
  emergencyContactPhone: r.emergency_contact_phone,
  avatarPath: r.avatar
});

const CLASS_COLUMNS = 'id, day, starts_at, name, tags, label, status';
const toClass = (r) => ({
  id: r.id, day: r.day, startsAt: r.starts_at, name: r.name, tags: r.tags, label: r.label, status: r.status
});

const ANNOUNCEMENT_COLUMNS = 'id, title, body, category, published_at, updated_at';
const toAnnouncement = (r) => ({
  id: r.id,
  title: r.title,
  body: r.body,
  category: r.category,
  publishedAt: r.published_at.toISOString(),
  updatedAt: r.updated_at ? r.updated_at.toISOString() : null
});

const toAttendance = (r) => ({
  memberId: r.member_id,
  classId: r.class_id,
  classDate: r.class_date,
  recordedAt: r.recorded_at.toISOString(),
  recordedBy: r.recorded_by ?? ''
});

// ---------------------------------------------------------------------------
// Sessions: sign-in hands the browser a random token; it sends it back as
// "Authorization: Bearer <token>" on every request.
// ---------------------------------------------------------------------------

async function startSession(profileId) {
  const token = randomBytes(32).toString('hex');
  await pool.query('INSERT INTO sessions (token, profile_id) VALUES ($1, $2)', [token, profileId]);
  return token;
}

/** Looks up the signed-in profile for the request (or null). */
async function loadUser(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  req.user = null;
  if (token) {
    const result = await pool.query(
      `SELECT p.id, p.role FROM sessions s JOIN profiles p ON p.id = s.profile_id WHERE s.token = $1`,
      [token]
    );
    if (result.rowCount === 1) {
      req.user = result.rows[0];
      req.token = token;
    }
  }
  next();
}

function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in again.' });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in again.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only.' });
  next();
}

app.use('/api', loadUser);

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

// CREATE: a new member account (admin access is assigned by staff, never here).
app.post('/api/auth/signup', async (req, res) => {
  const fullName = str(req.body?.fullName).slice(0, 120);
  const email = str(req.body?.email).toLowerCase();
  const password = req.body?.password;

  const fieldErrors = {};
  if (!fullName) fieldErrors.fullName = 'Tell us your name.';
  if (!EMAIL.test(email)) fieldErrors.email = 'Enter a valid email address.';
  const weak = passwordProblem(password);
  if (weak) fieldErrors.password = weak;
  if (req.body?.agree !== true) fieldErrors.agree = 'Please agree to the gym policies to continue.';
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });

  const result = await pool.query(
    `INSERT INTO profiles (email, password_hash, full_name)
     VALUES ($1, crypt($2, gen_salt('bf')), $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING ${PROFILE_COLUMNS}`,
    [email, password, fullName]
  );
  if (result.rowCount === 0) {
    return res.status(409).json({ fieldErrors: { email: 'An account with that email already exists.' } });
  }
  const profile = toProfile(result.rows[0]);
  res.status(201).json({ token: await startSession(profile.id), profile });
});

app.post('/api/auth/login', async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!EMAIL.test(email) || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }
  const result = await pool.query(
    `SELECT ${PROFILE_COLUMNS} FROM profiles
     WHERE email = $1 AND password_hash = crypt($2, password_hash)`,
    [email, password]
  );
  if (result.rowCount === 0) {
    return res.status(401).json({ error: 'That email and password do not match an account.' });
  }
  const profile = toProfile(result.rows[0]);
  res.json({ token: await startSession(profile.id), profile });
});

app.post('/api/auth/logout', async (req, res) => {
  if (req.token) await pool.query('DELETE FROM sessions WHERE token = $1', [req.token]);
  res.status(204).send();
});

// UPDATE: the signed-in person's password.
app.put('/api/auth/password', requireUser, async (req, res) => {
  const weak = passwordProblem(req.body?.password);
  if (weak) return res.status(400).json({ fieldErrors: { password: weak } });
  await pool.query(`UPDATE profiles SET password_hash = crypt($1, gen_salt('bf')) WHERE id = $2`, [
    req.body.password,
    req.user.id
  ]);
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

// READ: the signed-in profile.
app.get('/api/me', requireUser, async (req, res) => {
  const result = await pool.query(`SELECT ${PROFILE_COLUMNS} FROM profiles WHERE id = $1`, [req.user.id]);
  res.json(toProfile(result.rows[0]));
});

// UPDATE: own name, birth date, phone and emergency contact.
app.put('/api/me', requireUser, async (req, res) => {
  const fullName = str(req.body?.fullName);
  const birthDate = str(req.body?.birthDate);
  const phone = str(req.body?.phone);
  const emergencyName = str(req.body?.emergencyName);
  const emergencyPhone = str(req.body?.emergencyPhone);

  const fieldErrors = {};
  if (!fullName) fieldErrors.fullName = 'Enter your name.';
  else if (fullName.length > 120) fieldErrors.fullName = 'Keep it under 120 characters.';
  if (birthDate) {
    if (!isIsoDate(birthDate) || birthDate < '1900-01-01') fieldErrors.birthDate = 'Enter a valid date.';
    else if (birthDate > gymToday()) fieldErrors.birthDate = 'Birth date cannot be in the future.';
  }
  if (phone && !PHONE.test(phone)) fieldErrors.phone = 'Enter a valid phone number.';
  if (emergencyName.length > 120) fieldErrors.emergencyName = 'Keep it under 120 characters.';
  if (emergencyPhone && !PHONE.test(emergencyPhone)) fieldErrors.emergencyPhone = 'Enter a valid phone number.';
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });

  const result = await pool.query(
    `UPDATE profiles SET full_name = $1, birth_date = $2, phone = $3,
       emergency_contact_name = $4, emergency_contact_phone = $5
     WHERE id = $6 RETURNING ${PROFILE_COLUMNS}`,
    [fullName, birthDate || null, phone, emergencyName, emergencyPhone, req.user.id]
  );
  res.json(toProfile(result.rows[0]));
});

// UPDATE / DELETE: own photo (a small JPEG data URL, or null to remove it).
app.put('/api/me/photo', requireUser, async (req, res) => {
  const photo = req.body?.photo;
  if (photo !== null && (typeof photo !== 'string' || !photo.startsWith('data:image/jpeg;base64,'))) {
    return res.status(400).json({ error: 'That file is not a supported image.' });
  }
  const result = await pool.query(`UPDATE profiles SET avatar = $1 WHERE id = $2 RETURNING ${PROFILE_COLUMNS}`, [
    photo,
    req.user.id
  ]);
  res.json(toProfile(result.rows[0]));
});

// READ: every profile (admin roster and "Newest accounts").
app.get('/api/profiles', requireAdmin, async (req, res) => {
  const result = await pool.query(`SELECT ${PROFILE_COLUMNS} FROM profiles ORDER BY created_at DESC`);
  res.json(result.rows.map(toProfile));
});

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------

app.get('/api/classes', requireUser, async (req, res) => {
  const result = await pool.query(`SELECT ${CLASS_COLUMNS} FROM classes ORDER BY day, starts_at, name`);
  res.json(result.rows.map(toClass));
});

function readClass(body) {
  const day = Number(body?.day);
  const time = str(body?.time).slice(0, 5);
  const name = str(body?.name);
  const label = str(body?.label);
  const status = body?.status === 'cancelled' ? 'cancelled' : 'scheduled';
  const tags = Array.isArray(body?.tags) ? [...new Set(body.tags.filter((t) => TAGS.has(t)))] : [];

  const fieldErrors = {};
  if (!Number.isInteger(day) || day < 1 || day > 7) fieldErrors.day = 'Pick a day.';
  if (!TIME.test(time)) fieldErrors.time = 'Enter a start time.';
  if (!name) fieldErrors.name = 'Give the class a name.';
  else if (name.length > 80) fieldErrors.name = 'Keep it under 80 characters.';
  if (label.length > 40) fieldErrors.label = 'Keep it under 40 characters.';
  if (tags.length === 0) fieldErrors.tags = 'Pick at least one program so members can filter for it.';
  return { fieldErrors, values: [day, time, name, tags, label || null, status] };
}

// CREATE
app.post('/api/classes', requireAdmin, async (req, res) => {
  const { fieldErrors, values } = readClass(req.body);
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });
  const result = await pool.query(
    `INSERT INTO classes (day, starts_at, name, tags, label, status)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${CLASS_COLUMNS}`,
    values
  );
  res.status(201).json(toClass(result.rows[0]));
});

// UPDATE: every field
app.put('/api/classes/:id', requireAdmin, async (req, res) => {
  const { fieldErrors, values } = readClass(req.body);
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });
  const result = await pool.query(
    `UPDATE classes SET day = $1, starts_at = $2, name = $3, tags = $4, label = $5, status = $6
     WHERE id::text = $7 RETURNING ${CLASS_COLUMNS}`,
    [...values, req.params.id]
  );
  if (result.rowCount === 0) return res.status(404).json({ error: 'That class no longer exists.' });
  res.json(toClass(result.rows[0]));
});

// UPDATE: cancel or restore
app.patch('/api/classes/:id', requireAdmin, async (req, res) => {
  const status = req.body?.status;
  if (status !== 'scheduled' && status !== 'cancelled') {
    return res.status(400).json({ error: 'status must be scheduled or cancelled' });
  }
  const result = await pool.query(
    `UPDATE classes SET status = $1 WHERE id::text = $2 RETURNING ${CLASS_COLUMNS}`,
    [status, req.params.id]
  );
  if (result.rowCount === 0) return res.status(404).json({ error: 'That class no longer exists.' });
  res.json(toClass(result.rows[0]));
});

// ---------------------------------------------------------------------------
// Announcements
// ---------------------------------------------------------------------------

app.get('/api/announcements', requireUser, async (req, res) => {
  const result = await pool.query(`SELECT ${ANNOUNCEMENT_COLUMNS} FROM announcements ORDER BY published_at DESC`);
  res.json(result.rows.map(toAnnouncement));
});

function readAnnouncement(body) {
  const title = str(body?.title);
  const text = str(body?.body);
  const category = str(body?.category);
  const fieldErrors = {};
  if (!title) fieldErrors.title = 'Add a title.';
  else if (title.length > 120) fieldErrors.title = 'Keep it under 120 characters.';
  if (!text) fieldErrors.body = 'Write the message members will see.';
  else if (text.length > 2000) fieldErrors.body = 'Keep it under 2,000 characters.';
  if (!CATEGORIES.has(category)) fieldErrors.category = 'Pick a category.';
  return { fieldErrors, values: [title, text, category] };
}

// CREATE
app.post('/api/announcements', requireAdmin, async (req, res) => {
  const { fieldErrors, values } = readAnnouncement(req.body);
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });
  const result = await pool.query(
    `INSERT INTO announcements (title, body, category) VALUES ($1, $2, $3) RETURNING ${ANNOUNCEMENT_COLUMNS}`,
    values
  );
  res.status(201).json(toAnnouncement(result.rows[0]));
});

// UPDATE
app.put('/api/announcements/:id', requireAdmin, async (req, res) => {
  const { fieldErrors, values } = readAnnouncement(req.body);
  if (hasErrors(fieldErrors)) return res.status(400).json({ fieldErrors });
  const result = await pool.query(
    `UPDATE announcements SET title = $1, body = $2, category = $3, updated_at = now()
     WHERE id::text = $4 RETURNING ${ANNOUNCEMENT_COLUMNS}`,
    [...values, req.params.id]
  );
  if (result.rowCount === 0) return res.status(404).json({ error: 'That announcement no longer exists.' });
  res.json(toAnnouncement(result.rows[0]));
});

// DELETE
app.delete('/api/announcements/:id', requireAdmin, async (req, res) => {
  const result = await pool.query('DELETE FROM announcements WHERE id::text = $1', [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'That announcement no longer exists.' });
  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------------

// READ: admins get everyone's check-ins, members only their own.
app.get('/api/attendance', requireUser, async (req, res) => {
  const result =
    req.user.role === 'admin'
      ? await pool.query('SELECT * FROM attendance')
      : await pool.query('SELECT * FROM attendance WHERE member_id = $1', [req.user.id]);
  res.json(result.rows.map(toAttendance));
});

// UPDATE: replace the roster for one class on one date.
app.put('/api/attendance', requireAdmin, async (req, res) => {
  const classId = str(req.body?.classId);
  const date = str(req.body?.date);
  const memberIds = Array.isArray(req.body?.memberIds)
    ? [...new Set(req.body.memberIds.filter((id) => typeof id === 'string'))]
    : [];

  if (!isIsoDate(date)) return res.status(400).json({ error: 'Pick a class and date first.' });
  if (date > gymToday()) return res.status(400).json({ error: 'Attendance cannot be recorded for a future date.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT 1 FROM classes WHERE id::text = $1', [classId]);
    if (found.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Pick a class and date first.' });
    }
    await client.query('DELETE FROM attendance WHERE class_id::text = $1 AND class_date = $2', [classId, date]);
    const inserted = await client.query(
      `INSERT INTO attendance (member_id, class_id, class_date, recorded_by)
       SELECT p.id, $1::uuid, $2, $3 FROM profiles p WHERE p.id::text = ANY ($4::text[])
       RETURNING *`,
      [classId, date, req.user.id, memberIds]
    );
    await client.query('COMMIT');
    res.json(inserted.rows.map(toAttendance));
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// ---------------------------------------------------------------------------

// Anything unexpected: log it and send a plain message (Express 5 forwards async errors here).
app.use((error, req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
});

// Check the connection before accepting requests.
try {
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    console.log(`NGSF API (PostgreSQL) running at http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exitCode = 1;
  await pool.end();
}
