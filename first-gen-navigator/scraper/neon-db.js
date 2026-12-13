import crypto from 'crypto';
import pg from 'pg';

const { Pool } = pg;

const DATABASE_URL = process.env.DATABASE_URL || '';
const AUTH_SECRET = process.env.AUTH_SECRET || 'fgn-neon-local-secret-change-in-prod';

const pool = DATABASE_URL
  ? new Pool({
      connectionString: DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : null;

// In-memory fallback when DATABASE_URL is not yet configured
const memUsers = new Map();
const memProfiles = new Map();
const memDocs = new Map();
const memProgress = new Map();

export async function initNeonDb() {
  if (!pool) {
    console.log('[NeonDB] DATABASE_URL not set — running with in-memory fallback.');
    return false;
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fgn_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS student_profiles (
      user_id TEXT PRIMARY KEY REFERENCES fgn_users(id) ON DELETE CASCADE,
      name TEXT,
      entrance_exam TEXT DEFAULT 'JEE_MAIN',
      exam_score DOUBLE PRECISION,
      neet_rank INTEGER,
      other_exam_name TEXT,
      study_area TEXT DEFAULT 'engineering',
      jee_percentile DOUBLE PRECISION,
      category TEXT DEFAULT 'GEN',
      state TEXT DEFAULT 'Delhi',
      preferred_branch TEXT DEFAULT 'CSE',
      annual_income BIGINT DEFAULT 300000,
      annual_budget BIGINT DEFAULT 200000,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS student_documents (
      user_id TEXT NOT NULL REFERENCES fgn_users(id) ON DELETE CASCADE,
      document_type TEXT NOT NULL,
      file_name TEXT,
      status TEXT DEFAULT 'Uploaded',
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (user_id, document_type)
    );
    CREATE TABLE IF NOT EXISTS admission_progress (
      user_id TEXT NOT NULL REFERENCES fgn_users(id) ON DELETE CASCADE,
      step_id TEXT NOT NULL,
      step_order INTEGER DEFAULT 0,
      completed BOOLEAN DEFAULT FALSE,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (user_id, step_id)
    );
  `);
  console.log('[NeonDB] Connected to Neon PostgreSQL and verified schema.');
  return true;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
}

export function signToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    email: user.email,
    name: user.name,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token) {
  if (!token) return null;
  const [payload, sig] = String(token).split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (data.exp && Date.now() > data.exp) return null;
  return data;
}

export async function signUpUser(email, password, name) {
  const normEmail = String(email || '').trim().toLowerCase();
  if (!normEmail || !password) throw new Error('Email and password are required.');
  const id = crypto.randomUUID();
  const passwordHash = hashPassword(password);
  const displayName = String(name || normEmail.split('@')[0]).trim();

  if (!pool) {
    if (memUsers.has(normEmail)) throw new Error('An account with this email already exists.');
    const user = { id, email: normEmail, name: displayName, passwordHash };
    memUsers.set(normEmail, user);
    return { user: { id, email: normEmail, user_metadata: { full_name: displayName } }, access_token: signToken(user) };
  }

  try {
    await pool.query(
      'INSERT INTO fgn_users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)',
      [id, normEmail, displayName, passwordHash]
    );
  } catch (err) {
    if (err.code === '23505') throw new Error('An account with this email already exists.');
    throw err;
  }
  const user = { id, email: normEmail, name: displayName };
  return { user: { id, email: normEmail, user_metadata: { full_name: displayName } }, access_token: signToken(user) };
}

export async function signInUser(email, password) {
  const normEmail = String(email || '').trim().toLowerCase();
  if (!normEmail || !password) throw new Error('Email and password are required.');

  if (!pool) {
    const user = memUsers.get(normEmail);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new Error('Invalid email or password.');
    }
    return { user: { id: user.id, email: user.email, user_metadata: { full_name: user.name } }, access_token: signToken(user) };
  }

  const { rows } = await pool.query('SELECT id, email, name, password_hash FROM fgn_users WHERE email = $1', [normEmail]);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw new Error('Invalid email or password.');
  }
  return { user: { id: user.id, email: user.email, user_metadata: { full_name: user.name } }, access_token: signToken(user) };
}

export async function getProfile(userId) {
  if (!pool) return memProfiles.get(userId) || null;
  const { rows } = await pool.query('SELECT * FROM student_profiles WHERE user_id = $1', [userId]);
  return rows[0] || null;
}

export async function upsertProfile(userId, p) {
  const record = {
    user_id: userId,
    name: p.name || 'Student',
    entrance_exam: p.entranceExam || 'JEE_MAIN',
    exam_score: p.examScore !== null && p.examScore !== '' && Number.isFinite(Number(p.examScore)) ? Number(p.examScore) : null,
    neet_rank: p.neetRank !== null && p.neetRank !== '' && Number.isFinite(Number(p.neetRank)) ? Number(p.neetRank) : null,
    other_exam_name: p.otherExamName || null,
    study_area: p.studyArea || 'engineering',
    jee_percentile: p.entranceExam === 'JEE_MAIN' || !p.entranceExam ? Number(p.jeePercentile ?? 85) : null,
    category: p.category || 'GEN',
    state: p.state || 'Delhi',
    preferred_branch: p.preferredBranch || 'CSE',
    annual_income: Number(p.annualIncome || 300000),
    annual_budget: Number(p.annualBudget || 200000),
    updated_at: new Date().toISOString()
  };

  if (!pool) {
    memProfiles.set(userId, record);
    return record;
  }

  const { rows } = await pool.query(
    `INSERT INTO student_profiles (
      user_id, name, entrance_exam, exam_score, neet_rank, other_exam_name,
      study_area, jee_percentile, category, state, preferred_branch,
      annual_income, annual_budget, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      name = EXCLUDED.name,
      entrance_exam = EXCLUDED.entrance_exam,
      exam_score = EXCLUDED.exam_score,
      neet_rank = EXCLUDED.neet_rank,
      other_exam_name = EXCLUDED.other_exam_name,
      study_area = EXCLUDED.study_area,
      jee_percentile = EXCLUDED.jee_percentile,
      category = EXCLUDED.category,
      state = EXCLUDED.state,
      preferred_branch = EXCLUDED.preferred_branch,
      annual_income = EXCLUDED.annual_income,
      annual_budget = EXCLUDED.annual_budget,
      updated_at = NOW()
    RETURNING *`,
    [
      record.user_id, record.name, record.entrance_exam, record.exam_score,
      record.neet_rank, record.other_exam_name, record.study_area, record.jee_percentile,
      record.category, record.state, record.preferred_branch, record.annual_income, record.annual_budget
    ]
  );
  return rows[0];
}

export async function getDocuments(userId) {
  if (!pool) return memDocs.get(userId) || [];
  const { rows } = await pool.query('SELECT * FROM student_documents WHERE user_id = $1 ORDER BY updated_at ASC', [userId]);
  return rows;
}

export async function upsertDocument(userId, documentType, fileName) {
  if (!pool) {
    const list = memDocs.get(userId) || [];
    const idx = list.findIndex(d => d.document_type === documentType);
    const item = { user_id: userId, document_type: documentType, file_name: fileName, status: 'Uploaded', updated_at: new Date().toISOString() };
    if (idx >= 0) list[idx] = item; else list.push(item);
    memDocs.set(userId, list);
    return item;
  }
  const { rows } = await pool.query(
    `INSERT INTO student_documents (user_id, document_type, file_name, status, updated_at)
     VALUES ($1, $2, $3, 'Uploaded', NOW())
     ON CONFLICT (user_id, document_type) DO UPDATE SET
       file_name = EXCLUDED.file_name,
       status = 'Uploaded',
       updated_at = NOW()
     RETURNING *`,
    [userId, documentType, fileName]
  );
  return rows[0];
}

export async function getProgress(userId) {
  if (!pool) return memProgress.get(userId) || [];
  const { rows } = await pool.query('SELECT * FROM admission_progress WHERE user_id = $1 ORDER BY step_order ASC', [userId]);
  return rows;
}

export async function updateProgress(userId, stepId, completed, stepOrder) {
  if (!pool) {
    const list = memProgress.get(userId) || [];
    const idx = list.findIndex(p => p.step_id === stepId);
    const item = { user_id: userId, step_id: stepId, step_order: stepOrder, completed: !!completed, updated_at: new Date().toISOString() };
    if (idx >= 0) list[idx] = item; else list.push(item);
    memProgress.set(userId, list);
    return item;
  }
  const { rows } = await pool.query(
    `INSERT INTO admission_progress (user_id, step_id, step_order, completed, updated_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (user_id, step_id) DO UPDATE SET
       step_order = EXCLUDED.step_order,
       completed = EXCLUDED.completed,
       updated_at = NOW()
     RETURNING *`,
    [userId, stepId, stepOrder, !!completed]
  );
  return rows[0];
}
