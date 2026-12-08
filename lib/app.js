// API for the bach trip site. Exported as an Express app so it runs as a
// Vercel serverless function (api/index.js) or a normal server (server.js).
const express = require('express');
const crypto = require('crypto');
const { q } = require('./db');

const SECRET = process.env.SESSION_SECRET || '';
const ADMIN_USERNAMES = (process.env.ADMIN_USERNAME || 'bianca').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const COOKIE = 'bv_session';
const MAX_AGE = 60 * 60 * 24 * 90; // 90 days

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

// ---------- helpers ----------
const err = (res, code, msg) => res.status(code).json({ error: msg });
const wrap = fn => (req, res) => Promise.resolve(fn(req, res)).catch(e => { console.error(e); err(res, 500, 'Server error — please try again.'); });

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function checkPassword(pw, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, 'hex');
  const b = crypto.scryptSync(pw, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function setSession(res, userId) {
  const v = `${userId}.${Date.now()}`;
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL || process.env.RENDER ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`);
}
function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}
function sessionUserId(req) {
  const raw = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  if (!raw) return null;
  const val = raw.slice(COOKIE.length + 1);
  const i = val.lastIndexOf('.');
  if (i < 0) return null;
  const body = val.slice(0, i), sig = val.slice(i + 1);
  const good = sign(body);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const [id, ts] = body.split('.');
  if (Date.now() - Number(ts) > MAX_AGE * 1000) return null;
  return Number(id) || null;
}
const publicUser = u => ({ id: u.id, username: u.username, name: u.name, isAdmin: !!u.is_admin });
const parseVotes = s => { try { const v = JSON.parse(s || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };

function cleanVotes(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out = {};
  for (const [k, x] of Object.entries(v).slice(0, 1000)) {
    if (!/^[a-z0-9-]{3,120}$/.test(k) || !x || (x.v !== 1 && x.v !== -1 && x.v !== 2)) continue;   // 2 = super like
    out[k] = { v: x.v, t: Number(x.t) || Date.now() };
  }
  return out;
}
const cleanUsername = s => String(s || '').trim().toLowerCase();
const validUsername = s => /^[a-z0-9._-]{2,30}$/.test(s);

async function currentUser(req) {
  const id = sessionUserId(req);
  if (!id) return null;
  const { rows } = await q('SELECT * FROM bach_users WHERE id = $1', [id]);
  return rows[0] || null;
}
async function getSetting(key) {
  const { rows } = await q('SELECT value FROM bach_settings WHERE key = $1', [key]);
  if (!rows[0]) return null;
  try { return JSON.parse(rows[0].value); } catch { return null; }
}
async function setSetting(key, value) {
  await q('DELETE FROM bach_settings WHERE key = $1', [key]);
  if (value != null) await q('INSERT INTO bach_settings (key, value) VALUES ($1, $2)', [key, JSON.stringify(value)]);
}
const getDecision = () => getSetting('decision');

// Make sure config is present before serving anything that needs it
app.use('/api', (req, res, next) => {
  if (!SECRET) return err(res, 500, 'SESSION_SECRET is not configured on the server.');
  next();
});

// ---------- public ----------
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/me', wrap(async (req, res) => {
  const u = await currentUser(req);
  const decision = await getDecision();
  const itinerary = await getSetting('itinerary');
  if (!u) return res.json({ user: null, decision, itinerary });
  if (u.blocked) { clearSession(res); return res.json({ user: null, blocked: true, decision }); }
  res.json({ user: publicUser(u), votes: parseVotes(u.votes), decision, itinerary });
}));

app.post('/api/signup', wrap(async (req, res) => {
  const username = cleanUsername(req.body.username);
  const name = String(req.body.name || '').trim().slice(0, 40);
  const password = String(req.body.password || '');
  if (!name) return err(res, 400, 'Add your first name.');
  if (!validUsername(username)) return err(res, 400, 'Usernames are 2–30 letters, numbers, dots, dashes or underscores.');
  if (password.length < 6) return err(res, 400, 'Passwords need at least 6 characters.');
  const isAdmin = ADMIN_USERNAMES.includes(username);
  if (isAdmin && (!ADMIN_PASSWORD || password !== ADMIN_PASSWORD)) return err(res, 403, 'That username is reserved for the bride.');
  const exists = await q('SELECT id FROM bach_users WHERE username = $1', [username]);
  if (exists.rows.length) return err(res, 409, 'That username is taken — try logging in instead.');
  const now = Date.now();
  const votes = JSON.stringify(cleanVotes(req.body.votes));
  const { rows } = await q(
    'INSERT INTO bach_users (username, name, pass_hash, is_admin, blocked, votes, created_at, updated_at) VALUES ($1,$2,$3,$4,FALSE,$5,$6,$6) RETURNING *',
    [username, name, hashPassword(password), isAdmin, votes, now]
  );
  setSession(res, rows[0].id);
  res.json({ user: publicUser(rows[0]), votes: parseVotes(rows[0].votes) });
}));

app.post('/api/login', wrap(async (req, res) => {
  const username = cleanUsername(req.body.username);
  const password = String(req.body.password || '');
  const { rows } = await q('SELECT * FROM bach_users WHERE username = $1', [username]);
  const u = rows[0];
  if (!u || !checkPassword(password, u.pass_hash)) return err(res, 401, 'Wrong username or password.');
  if (u.blocked) return err(res, 403, 'The bride has removed your access to this page.');
  // keep admin flag in sync with the server config
  const shouldAdmin = ADMIN_USERNAMES.includes(u.username);
  if (shouldAdmin !== !!u.is_admin) { await q('UPDATE bach_users SET is_admin = $1 WHERE id = $2', [shouldAdmin, u.id]); u.is_admin = shouldAdmin; }
  setSession(res, u.id);
  res.json({ user: publicUser(u), votes: parseVotes(u.votes) });
}));

app.post('/api/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });

app.put('/api/votes', wrap(async (req, res) => {
  const u = await currentUser(req);
  if (!u) return err(res, 401, 'Please log in again.');
  if (u.blocked) return err(res, 403, 'Access removed.');
  const votes = cleanVotes(req.body.votes);
  await q('UPDATE bach_users SET votes = $1, updated_at = $2 WHERE id = $3', [JSON.stringify(votes), Date.now(), u.id]);
  res.json({ ok: true });
}));

// ---------- admin (the bride) ----------
async function requireAdmin(req, res) {
  const u = await currentUser(req);
  if (!u || u.blocked || !u.is_admin) { err(res, 403, 'Admins only.'); return null; }
  return u;
}

app.get('/api/admin/members', wrap(async (req, res) => {
  if (!await requireAdmin(req, res)) return;
  const { rows } = await q('SELECT * FROM bach_users ORDER BY created_at ASC');
  res.json({ members: rows.map(u => ({ ...publicUser(u), blocked: !!u.blocked, votes: parseVotes(u.votes), updatedAt: Number(u.updated_at) })) });
}));

app.post('/api/admin/block', wrap(async (req, res) => {
  const admin = await requireAdmin(req, res); if (!admin) return;
  const id = Number(req.body.id);
  if (!id || id === admin.id) return err(res, 400, 'You can’t remove yourself.');
  await q('UPDATE bach_users SET blocked = $1 WHERE id = $2 AND is_admin = FALSE', [!!req.body.blocked, id]);
  res.json({ ok: true });
}));

app.post('/api/admin/decision', wrap(async (req, res) => {
  if (!await requireAdmin(req, res)) return;
  const dest = req.body.dest ? String(req.body.dest).slice(0, 40) : null;
  const dates = req.body.dates ? String(req.body.dates).slice(0, 80) : '';
  await q('DELETE FROM bach_settings WHERE key = $1', ['decision']);
  if (dest) await q('INSERT INTO bach_settings (key, value) VALUES ($1, $2)', ['decision', JSON.stringify({ dest, dates, at: Date.now() })]);
  res.json({ ok: true, decision: dest ? { dest, dates } : null });
}));

function cleanItinerary(it) {
  if (!it || typeof it !== 'object') return null;
  const str = v => (typeof v === 'string' ? v.slice(0, 160) : '');
  const days = Array.isArray(it.days) ? it.days.slice(0, 7).map(d => {
    const slots = {};
    for (const [k, v] of Object.entries((d && d.slots) || {}).slice(0, 12)) if (/^[a-z]{2,20}$/.test(k) && str(v)) slots[k] = str(v);
    return { label: str(d && d.label), slots };
  }) : [];
  return { dest: str(it.dest), dates: str(it.dates), stay: str(it.stay), days, at: Date.now() };
}
app.post('/api/admin/itinerary', wrap(async (req, res) => {
  if (!await requireAdmin(req, res)) return;
  const it = cleanItinerary(req.body.itinerary);
  await setSetting('itinerary', it);
  res.json({ ok: true });
}));

// ---------- suggestions (anyone can add, guests included) ----------
const SUGGEST_KINDS = ['activity', 'restaurant', 'shopping', 'stay', 'destination', 'dates', 'other'];
const recentPosts = new Map();   // ip -> timestamps, light spam guard
function tooMany(req) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now(), list = (recentPosts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  list.push(now); recentPosts.set(ip, list);
  return list.length > 10;
}
const publicSuggestion = (s, u) => ({
  id: s.id, name: s.name, kind: s.kind, dest: s.dest, title: s.title, link: s.link, note: s.note, at: Number(s.created_at),
  canDelete: !!u && (u.is_admin || s.user_id === u.id),
});
app.get('/api/suggestions', wrap(async (req, res) => {
  const u = await currentUser(req);
  const { rows } = await q('SELECT * FROM bach_suggestions ORDER BY created_at DESC LIMIT 300');
  res.json({ suggestions: rows.map(s => publicSuggestion(s, u && !u.blocked ? u : null)) });
}));
app.post('/api/suggestions', wrap(async (req, res) => {
  const u = await currentUser(req);
  if (u && u.blocked) return err(res, 403, 'Access removed.');
  const str = (v, n) => String(v || '').trim().slice(0, n);
  const name = u ? u.name : str(req.body.name, 40);
  const kind = SUGGEST_KINDS.includes(req.body.kind) ? req.body.kind : 'other';
  const title = str(req.body.title, 90), note = str(req.body.note, 400), dest = str(req.body.dest, 40);
  let link = str(req.body.link, 300);
  if (!name) return err(res, 400, 'Add your name so Bianca knows who suggested it.');
  if (!title) return err(res, 400, 'Add the name of the place or idea.');
  if (link && !/^https?:\/\/[^\s]+$/i.test(link)) { if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(link)) link = 'https://' + link; else return err(res, 400, 'That link doesn’t look right. Paste the full web address.'); }
  if (tooMany(req)) return err(res, 429, 'That’s a lot of suggestions at once. Try again in a few minutes.');
  const { rows: c } = await q('SELECT COUNT(*)::int AS n FROM bach_suggestions');
  if (c[0].n >= 1000) return err(res, 400, 'The suggestion box is full.');
  const { rows } = await q('INSERT INTO bach_suggestions (user_id, name, kind, dest, title, link, note, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
    [u ? u.id : null, name, kind, dest, title, link, note, Date.now()]);
  res.json({ suggestion: publicSuggestion(rows[0], u) });
}));
app.delete('/api/suggestions/:id', wrap(async (req, res) => {
  const u = await currentUser(req);
  if (!u || u.blocked) return err(res, 401, 'Log in to remove a suggestion.');
  const id = Number(req.params.id);
  const { rowCount } = u.is_admin
    ? await q('DELETE FROM bach_suggestions WHERE id = $1', [id])
    : await q('DELETE FROM bach_suggestions WHERE id = $1 AND user_id = $2', [id, u.id]);
  if (!rowCount) return err(res, 403, 'You can only remove your own suggestions.');
  res.json({ ok: true });
}));

app.use('/api', (req, res) => err(res, 404, 'Not found'));

module.exports = app;
