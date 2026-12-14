import "server-only";
import { createHash } from "node:crypto";
import { database } from "./db";
import { canonicalTesseraTerms } from "./source-diff";
import { recordSourceObservation } from "./source-observations";

const approvedSources = new Map([
  ["tessera-terms", "https://terms.tessera.pe/"],
  ["tessera-blog", "https://blog.tessera.pe/"],
  ["prestocks-openai", "https://prestocks.com/openai"]
]);

export function normalizeSource(html: string): string {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/\s+/g, " ").trim();
}

export async function checkSource(sourceId: string, url: string, runId: string) {
  const sql = database();
  if (!sql) throw new Error("Database unavailable");
  if (approvedSources.get(sourceId) !== url) throw new Error("Source not allowlisted");
  const response = await fetch(url, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "AssetRightsSourceMonitor/1.0" } });
  if (!response.ok) throw new Error(`Source HTTP ${response.status}`);
  const length = Number(response.headers.get("content-length") || 0);
  if (length > 512_000) throw new Error("Source exceeds size limit");
  const raw = await response.text();
  if (raw.length > 512_000) throw new Error("Source exceeds size limit");
  const content = sourceId === "tessera-terms" ? canonicalTesseraTerms(normalizeSource(raw)) : normalizeSource(raw);
  if (content.length < 100) throw new Error("Source content too short");
  const hash = createHash("sha256").update(content).digest("hex");
  const observation = await recordSourceObservation(sql, { sourceId, runId, hash, content });
  const isChanged = observation.changed;
  // Transitions are serialized and recorded atomically with the source observation above.
  await sql.query("UPDATE source_documents SET last_checked_at=now(), last_success_at=now(), last_error=NULL WHERE id=$1", [sourceId]);
  return { sourceId, changed: isChanged, hash: observation.hash, reviewStatus: "pending_review" as const };
}

export async function runDailyMonitoring(invocation: { source: "manual" | "automatic" | "unclassified"; scheduleHeader: string | null; workflowRunId?: string | null }) {
  const sql = database();
  if (!sql) throw new Error("Database unavailable");
  await sql.query("UPDATE monitoring_runs SET state='partial_failure',completed_at=COALESCE(completed_at,now()),failed_count=GREATEST(failed_count,1) WHERE state='running' AND started_at < now()-interval '5 minutes'");
  const run = await sql.query("INSERT INTO monitoring_runs(state,invocation_source,schedule_header,workflow_run_id) VALUES ('running',$1,$2,$3) ON CONFLICT DO NOTHING RETURNING id", [invocation.source, invocation.scheduleHeader, invocation.workflowRunId ?? null]);
  if (!run.length) {
    if (invocation.workflowRunId) {
      const prior = await sql.query("SELECT id,state,checked_count,changed_count,failed_count FROM monitoring_runs WHERE workflow_run_id=$1", [invocation.workflowRunId]);
      if (prior.length) return { runId: prior[0].id, checked: prior[0].checked_count as number, changed: prior[0].changed_count as number, failed: prior[0].failed_count as number, state: prior[0].state as string, duplicate: true };
    }
    throw new Error("Another monitoring run is already active");
  }
  const id = run[0].id;
  let checked = 0, changed = 0, failed = 0;
  for (const [sourceId, url] of approvedSources) {
    try {
      const result = await checkSource(sourceId, url, String(id));
      checked++;
      if (result.changed) changed++;
    } catch (error) {
      failed++;
      const detail = error instanceof Error ? error.message.slice(0, 200) : "Unknown source error";
      await sql.query("INSERT INTO event_observations(source_id,observation_kind,detail,dedupe_key) VALUES ($1,'check_failed',$2,$3) ON CONFLICT (dedupe_key) DO NOTHING", [sourceId, detail, `${id}:${sourceId}:failed`]);
      await sql.query("UPDATE source_documents SET last_checked_at=now(), last_error=$2 WHERE id=$1", [sourceId, detail]);
    }
  }
  await sql.query("UPDATE monitoring_runs SET completed_at=now(), state=$2, checked_count=$3, changed_count=$4, failed_count=$5 WHERE id=$1", [id, failed ? "partial_failure" : "completed", checked, changed, failed]);
  return { runId: id, checked, changed, failed, state: failed ? "partial_failure" : "completed", duplicate: false };
}
