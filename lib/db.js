// Postgres connection shared by Vercel functions and the Render server.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

let pool;
function getPool() {
  if (pool) return pool;
  if (!url) throw new Error('DATABASE_URL is not set');
  if (url === 'memory') {
    // Local testing only: in-memory Postgres
    const { newDb } = require('pg-mem');
    const mem = newDb();
    const { Pool } = mem.adapters.createPg();
    pool = new Pool();
  } else {
    const { Pool } = require('pg');
    // Render's internal URLs (dpg-xxxx-a/...) don't use SSL; hosted URLs (Neon, Render external, Supabase) do.
    const internalRender = /@dpg-[a-z0-9]+-a(\/|:)/.test(url);
    const ssl = process.env.DATABASE_SSL === 'false' || internalRender || /localhost|127\.0\.0\.1/.test(url)
      ? false : { rejectUnauthorized: false };
    pool = new Pool({ connectionString: url, ssl, max: 3 });
  }
  return pool;
}

let ready;
function init() {
  if (!ready) {
    ready = (async () => {
      const p = getPool();
      await p.query(`CREATE TABLE IF NOT EXISTS bach_users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        pass_hash TEXT NOT NULL,
        is_admin BOOLEAN NOT NULL DEFAULT FALSE,
        blocked BOOLEAN NOT NULL DEFAULT FALSE,
        votes TEXT NOT NULL DEFAULT '{}',
        created_at BIGINT NOT NULL,
        updated_at BIGINT NOT NULL
      )`);
      await p.query(`CREATE TABLE IF NOT EXISTS bach_suggestions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        name TEXT NOT NULL,
        kind TEXT NOT NULL,
        dest TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        link TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        created_at BIGINT NOT NULL
      )`);
      await p.query(`CREATE TABLE IF NOT EXISTS bach_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`);
    })().catch(e => { ready = null; throw e; });
  }
  return ready;
}

async function q(text, params) {
  await init();
  return getPool().query(text, params);
}

module.exports = { q };
