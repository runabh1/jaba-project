/**
 * supabase-client.js (Neon DB & Local JWT Auth Adapter)
 * Replaces Supabase with Neon PostgreSQL-backed /api/auth/* and /api/db/* endpoints.
 */

const TOKEN_KEY = 'fgn_neon_token';
const USER_KEY = 'fgn_neon_user';

function saveSession(token, user) {
  if (token && user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

function getStoredSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;
  try {
    return { access_token: token, user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

async function authRequest(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    return { data: { user: null, session: null }, error: { message: data.error || 'Authentication failed.' } };
  }
  const session = { access_token: data.access_token, user: data.user };
  saveSession(data.access_token, data.user);
  window.dispatchEvent(new CustomEvent('fgn:authchange', { detail: { event: 'SIGNED_IN', session } }));
  return { data: { user: data.user, session }, error: null };
}

async function signUp(email, password, name) {
  return authRequest('/api/auth/signup', { email, password, name });
}

async function signIn(email, password) {
  return authRequest('/api/auth/login', { email, password });
}

async function signOut() {
  saveSession(null, null);
  window.dispatchEvent(new CustomEvent('fgn:authchange', { detail: { event: 'SIGNED_OUT', session: null } }));
  return { error: null };
}

async function getSession() {
  return getStoredSession();
}

async function getUser() {
  return getStoredSession()?.user ?? null;
}

async function getAccessToken() {
  return getStoredSession()?.access_token ?? null;
}

async function dbFetch(url, options = {}) {
  const token = await getAccessToken();
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(url, { ...options, headers });
  const json = await res.json();
  if (!res.ok) return { data: null, error: { message: json.error || 'Database request failed.' } };
  return { data: json.data ?? json, error: null };
}

async function dbGetProfile() {
  return dbFetch('/api/db/profile');
}

async function dbUpsertProfile(_userId, p) {
  return dbFetch('/api/db/profile', { method: 'POST', body: JSON.stringify(p) });
}

async function dbGetDocuments() {
  return dbFetch('/api/db/documents');
}

async function dbUpsertDocument(_userId, documentType, fileName) {
  return dbFetch('/api/db/documents', { method: 'POST', body: JSON.stringify({ documentType, fileName }) });
}

async function dbGetProgress() {
  return dbFetch('/api/db/progress');
}

async function dbUpdateProgress(_userId, stepId, completed, stepOrder) {
  return dbFetch('/api/db/progress', { method: 'POST', body: JSON.stringify({ stepId, completed, stepOrder }) });
}

window.FGNAuth = { signUp, signIn, signOut, getSession, getUser, getAccessToken };
window.FGNDB = {
  getProfile: dbGetProfile,
  upsertProfile: dbUpsertProfile,
  getDocuments: dbGetDocuments,
  upsertDocument: dbUpsertDocument,
  getProgress: dbGetProgress,
  updateProgress: dbUpdateProgress
};
