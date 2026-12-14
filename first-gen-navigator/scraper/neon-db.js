import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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
    CREATE TABLE IF NOT EXISTS colleges (
      id SERIAL PRIMARY KEY,
      exam TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      quota TEXT DEFAULT 'AI',
      branch TEXT DEFAULT 'CSE (B.Tech)',
      closing_rank INTEGER NOT NULL,
      annual_tuition INTEGER NOT NULL,
      annual_hostel INTEGER DEFAULT 80000
    );
  `);
  await seedCollegesIfEmpty();
  console.log('[NeonDB] Connected to Neon PostgreSQL and verified schema.');
  return true;
}

const INITIAL_COLLEGES = [
  ['JEE_MAIN', 'BITS Pilani (Pilani Campus)', 'Private (Deemed / BITSAT)', 'AI', 'CSE (B.Tech)', 12000, 540000],
  ['JEE_MAIN', 'BITS Pilani (Goa Campus)', 'Private (Deemed / BITSAT)', 'AI', 'CSE (B.Tech)', 18000, 540000],
  ['JEE_MAIN', 'DAIICT Gandhinagar', 'Private University (JEE Main)', 'AI', 'ICT / CSE', 20000, 240000],
  ['JEE_MAIN', 'LNMIIT Jaipur', 'Private (Deemed / JEE Main)', 'AI', 'CSE (B.Tech)', 38000, 410000],
  ['JEE_MAIN', 'Thapar Institute (TIET), Patiala', 'Private (Deemed / JEE Main)', 'AI', 'CSE (B.Tech)', 65000, 440000],
  ['JEE_MAIN', 'RV College of Engineering (RVCE), Bengaluru', 'Private (COMEDK / KCET)', 'AI', 'CSE (B.Tech)', 28000, 260000],
  ['JEE_MAIN', 'VIT Vellore', 'Private (Deemed / VITEEE)', 'AI', 'CSE (B.Tech)', 90000, 198000],
  ['JEE_MAIN', 'Manipal Institute of Technology (MIT), Manipal', 'Private (Deemed / MET)', 'AI', 'CSE (B.Tech)', 85000, 390000],
  ['JEE_MAIN', 'SRM Institute of Science & Technology, Kattankulathur', 'Private (Deemed / SRMJEEE)', 'AI', 'CSE (B.Tech)', 140000, 350000],
  ['JEE_MAIN', 'Sikkim Manipal Institute of Technology (SMIT), Majitar', 'Private (Northeast / MET & JEE)', 'AI', 'CSE (B.Tech)', 320000, 295000],
  ['JEE_MAIN', 'Assam Don Bosco University, Guwahati', 'Private University (Northeast)', 'AI', 'CSE (B.Tech)', 620000, 130000],
  ['JEE_MAIN', 'Assam Engineering College (AEC), Guwahati', 'State Govt (Northeast / CEE & JEE)', 'HS', 'CSE (B.Tech)', 140000, 35000],
  ['JEE_MAIN', 'NERIST, Nirjuli (Arunachal Pradesh)', 'Central Govt (Northeast / NEE & JEE)', 'AI', 'CSE (B.Tech)', 110000, 45000],
  ['JEE_MAIN', 'Tezpur University (School of Engineering), Assam', 'Central University (Northeast / JEE)', 'AI', 'CSE (B.Tech)', 95000, 60000],
  ['JEE_MAIN', 'Bennett University, Greater Noida', 'Private University (JEE / Direct)', 'AI', 'CSE (B.Tech)', 450000, 360000],
  ['JEE_MAIN', 'Amity University, Noida', 'Private University (JEE / Direct)', 'AI', 'CSE (B.Tech)', 480000, 380000],
  ['JEE_MAIN', 'Chandigarh University (CU), Mohali', 'Private University (CUCET / JEE)', 'AI', 'CSE (B.Tech)', 600000, 220000],
  ['NEET_UG', 'AIIMS New Delhi', 'Central Govt (AIIMS)', 'AI', 'MBBS', 55, 1600],
  ['NEET_UG', 'NEIGRIHMS, Shillong (Meghalaya)', 'Central Govt (Northeast)', 'AI', 'MBBS', 14500, 25000],
  ['NEET_UG', 'RIMS Imphal (Manipur)', 'Central Govt (Northeast)', 'AI', 'MBBS', 16000, 22000],
  ['NEET_UG', 'Gauhati Medical College & Hospital, Guwahati', 'State Govt (Northeast)', 'HS', 'MBBS', 19000, 28000],
  ['NEET_UG', 'CMC Vellore', 'Private Minority (CMC)', 'AI', 'MBBS', 1500, 52000],
  ['NEET_UG', 'Kasturba Medical College, Manipal', 'Deemed University', 'AI', 'MBBS', 42000, 1770000],
  ['CUET_UG', 'Hindu College, University of Delhi', 'Central University (DU)', 'AI', 'B.A. / B.Sc. / B.Com (Hons)', 4500, 28000],
  ['CUET_UG', 'Banaras Hindu University (BHU), Varanasi', 'Central University', 'AI', 'B.Sc. / B.A. / B.Com', 14000, 12000],
  ['CUET_UG', 'NEHU (North-Eastern Hill University), Shillong', 'Central University (Northeast)', 'AI', 'B.A. / B.Sc. / B.Tech', 35000, 12000],
  ['CUET_UG', 'Tezpur University, Assam', 'Central University (Northeast)', 'AI', 'Integrated M.Sc. / B.A.', 28000, 18000],
  ['CUET_UG', 'Assam University, Silchar', 'Central University (Northeast)', 'AI', 'B.A. / B.Sc. / B.Com', 42000, 14000]
];

async function seedCollegesIfEmpty() {
  if (!pool) return;
  const { rows } = await pool.query('SELECT COUNT(*)::int AS cnt FROM colleges');
  if (rows[0]?.cnt > 100) return;
  await pool.query('TRUNCATE TABLE colleges RESTART IDENTITY');

  const batch = [...INITIAL_COLLEGES];
  const csvPath = path.join(__dirname, '..', '..', 'predictor-data', 'data', '2020-6.csv');
  if (fs.existsSync(csvPath)) {
    const lines = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/).slice(1);
    for (const line of lines) {
      if (!line) continue;
      const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
      if (cols.length < 7) continue;
      const clean = s => String(s || '').replace(/^"|"$/g, '').trim();
      const institute = clean(cols[0]), program = clean(cols[1]), quota = clean(cols[2]);
      const gender = clean(cols[4]);
      const closingRank = parseInt(clean(cols[6]), 10);
      if (!closingRank || gender !== 'Gender-Neutral') continue;
      const exam = institute.startsWith('Indian Institute of Technology') ? 'JEE_ADVANCED' : 'JEE_MAIN';
      const type = institute.startsWith('National') ? 'NIT (Central Govt)' : institute.startsWith('Indian Institute of Technology') ? 'IIT (Central Govt)' : 'IIIT / GFTI';
      batch.push([exam, institute, type, quota, program, closingRank, 125000]);
    }
  }

  for (let i = 0; i < batch.length; i += 250) {
    const chunk = batch.slice(i, i + 250);
    const values = [];
    const placeholders = chunk.map((c, idx) => {
      const base = idx * 7;
      values.push(...c);
      return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7})`;
    }).join(',');
    await pool.query(
      `INSERT INTO colleges (exam, name, type, quota, branch, closing_rank, annual_tuition) VALUES ${placeholders}`,
      values
    );
  }
  console.log(`[NeonDB] Seeded ${batch.length} college cutoff rows into Neon PostgreSQL.`);
}

export async function getCollegesByExam(exam) {
  if (!pool) {
    return INITIAL_COLLEGES.filter(c => c[0] === exam).map((c, i) => ({
      id: `NEON-${i + 1}`, exam: c[0], name: c[1], type: c[2], quota: c[3], branch: c[4], closing_rank: c[5], annual_tuition: c[6], annual_hostel: 80000
    }));
  }
  const { rows } = await pool.query('SELECT * FROM colleges WHERE exam = $1 ORDER BY closing_rank ASC', [exam]);
  return rows;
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
