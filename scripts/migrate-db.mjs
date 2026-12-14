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
const applied = await sql.query('SELECT version FROM schema_migrations ORDER BY version');
if (applied.length !== migrations.length || migrations.some((name, index) => applied[index]?.version !== name)) {
  console.error('Production schema verification failed: migration versions do not match this checkout');
  process.exit(1);
}
const structure = await sql.query(`SELECT
  to_regclass('public.source_observations') IS NOT NULL AS observations_table,
  to_regclass('public.source_monitoring_locks') IS NOT NULL AS source_locks_table,
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='monitoring_runs' AND column_name='workflow_run_id') AS workflow_run_column,
  EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='monitoring_runs_one_active') AS active_run_guard,
  EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='monitoring_runs_workflow_run_unique') AS workflow_run_guard`);
const schema = structure[0];
if (!schema || Object.values(schema).some(value => value !== true)) {
  console.error('Production schema verification failed: monitoring integrity structures are incomplete');
  process.exit(1);
}
console.log(`Production schema verification passed: ${migrations.length} migrations and all monitoring integrity structures`);
