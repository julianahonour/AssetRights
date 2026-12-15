import { neon } from '@neondatabase/serverless';

const connection = process.env.DATABASE_URL_UNPOOLED;
if (!connection) throw new Error('Direct Neon connection is required');
const sql = neon(connection);
const runs = await sql.query(`SELECT id,workflow_run_id,invocation_source,state,checked_count,changed_count,failed_count
  FROM monitoring_runs WHERE workflow_run_id IS NOT NULL ORDER BY started_at DESC LIMIT 1`);
const run = runs[0];
if (!run || run.state !== 'completed' || run.failed_count !== 0 || run.checked_count !== 3) {
  throw new Error('Latest signed monitor run did not complete all sources');
}
const observations = await sql.query(`SELECT source_id,changed FROM source_observations WHERE run_id=$1 ORDER BY source_id`, [run.id]);
const events = await sql.query(`SELECT source_id,observation_kind,review_status FROM event_observations
  WHERE dedupe_key LIKE $1 ORDER BY source_id`, [`${run.id}:%`]);
if (observations.length !== run.checked_count || new Set(observations.map(row => row.source_id)).size !== observations.length
  || observations.filter(row => row.changed).length !== run.changed_count
  || events.filter(row => row.observation_kind === 'source_changed').length !== run.changed_count
  || events.some(row => row.observation_kind === 'source_changed' && row.review_status !== 'pending_review')) {
  throw new Error('Monitoring observations and pending review transitions are inconsistent');
}
console.log(JSON.stringify({
  neonRunId: run.id, workflowRunId: run.workflow_run_id, invocationSource: run.invocation_source,
  state: run.state, checked: run.checked_count, changed: run.changed_count, failed: run.failed_count,
  sources: observations.map(row => ({ source: row.source_id, changed: row.changed })),
  reviewCandidates: events.map(row => ({ source: row.source_id, status: row.review_status }))
}));
