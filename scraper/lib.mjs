import { neon } from '@neondatabase/serverless';

export const UA = 'AzStartupTracker/1.0 (contact: you@example.com)';

export async function connect() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const sql = neon(process.env.DATABASE_URL);
  const want = process.env.EXPECTED_DB || 'mercanowski';
  const [{ db }] = await sql`SELECT current_database() AS db`;
  if (db !== want) throw new Error(`Connected to "${db}", expected "${want}". Fix the database name at the end of DATABASE_URL.`);
  return sql;
}

export async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000), redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
