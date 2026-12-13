import { neon } from '@neondatabase/serverless';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const pooled = process.env.DATABASE_URL;
const direct = process.env.DATABASE_URL_UNPOOLED;
if (!pooled && !direct) { console.error('DATABASE_URL or DATABASE_URL_UNPOOLED is required'); process.exit(1); }
const parsed = new URL(direct || pooled);
if (parsed.hostname.includes('-pooler.')) parsed.hostname = parsed.hostname.replace('-pooler.', '.');
if (!['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname.endsWith('.neon.tech') || parsed.hostname.includes('-pooler.') || parsed.searchParams.get('sslmode') !== 'require') {
  console.error('Use a direct Neon PostgreSQL URL with sslmode=require for migrations'); process.exit(1);
}
const sql = neon(parsed.toString());
const migrations = readdirSync('db/migrations').filter(name => /^\d+.*\.sql$/.test(name)).sort();
await sql.query('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
for (const name of migrations) {
  const existing = await sql.query('SELECT version FROM schema_migrations WHERE version = $1', [name]);
  if (existing.length) continue;
  const script = readFileSync(join('db/migrations', name), 'utf8');
  for (const statement of script.split(/;\s*(?:\n|$)/).map(part => part.trim()).filter(Boolean)) await sql.query(statement);
  await sql.query('INSERT INTO schema_migrations(version) VALUES ($1) ON CONFLICT DO NOTHING', [name]);
  console.log(`Applied ${name}`);
}
console.log(`Schema current: ${migrations.length} migrations`);
