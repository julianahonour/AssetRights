import "server-only";
import { createHash } from "node:crypto";
import { database } from "./db";
import { canonicalTesseraTerms, changedExcerpt } from "./source-diff";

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

export async function checkSource(sourceId: string, url: string) {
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
  const previous = await sql.query("SELECT content_sha256,content_text FROM document_versions WHERE source_id=$1 ORDER BY retrieved_at DESC LIMIT 1", [sourceId]);
  const priorText = previous[0]?.content_text as string | null | undefined;
  if (priorText && (sourceId === "tessera-terms" ? canonicalTesseraTerms(priorText) : priorText) === content) {
    await sql.query("UPDATE source_documents SET last_checked_at=now(), last_success_at=now(), last_error=NULL WHERE id=$1", [sourceId]);
    return { sourceId, changed: false, hash: previous[0].content_sha256 as string, reviewStatus: "pending_review" as const };
  }
  const changed = previous.length > 0 && previous[0].content_sha256 !== hash;
  const inserted = await sql.query("INSERT INTO document_versions(source_id, content_sha256, content_excerpt, content_text) VALUES ($1,$2,$3,$4) ON CONFLICT (source_id, content_sha256) DO UPDATE SET content_text=COALESCE(document_versions.content_text,EXCLUDED.content_text) RETURNING id", [sourceId, hash, content.slice(0, 1000), content]);
  if (changed && inserted.length) {
    const excerpts = previous[0].content_text ? changedExcerpt(previous[0].content_text, content) : { previous: null, current: content.slice(0, 200) };
    await sql.query("INSERT INTO event_observations(source_id, document_version_id, observation_kind, detail, dedupe_key, previous_excerpt, current_excerpt) VALUES ($1,$2,'source_changed',$3,$4,$5,$6) ON CONFLICT (dedupe_key) DO NOTHING", [sourceId, inserted[0].id, "Document content changed; requires review before any entitlement conclusion.", `${sourceId}:${hash}`, excerpts.previous, excerpts.current]);
  }
  await sql.query("UPDATE source_documents SET last_checked_at=now(), last_success_at=now(), last_error=NULL WHERE id=$1", [sourceId]);
  return { sourceId, changed, hash, reviewStatus: "pending_review" as const };
}

export async function runDailyMonitoring(invocation: { source: "manual" | "schedule_header"; scheduleHeader: string | null }) {
  const sql = database();
  if (!sql) throw new Error("Database unavailable");
  const run = await sql.query("INSERT INTO monitoring_runs(state,invocation_source,schedule_header) VALUES ('running',$1,$2) RETURNING id", [invocation.source, invocation.scheduleHeader]);
  const id = run[0].id;
  let checked = 0, changed = 0, failed = 0;
  for (const [sourceId, url] of approvedSources) {
    try {
      const result = await checkSource(sourceId, url);
      checked++;
      if (result.changed) changed++;
    } catch (error) {
      failed++;
      const detail = error instanceof Error ? error.message.slice(0, 200) : "Unknown source error";
      await sql.query("UPDATE source_documents SET last_checked_at=now(), last_error=$2 WHERE id=$1", [sourceId, detail]);
    }
  }
  await sql.query("UPDATE monitoring_runs SET completed_at=now(), state=$2, checked_count=$3, changed_count=$4, failed_count=$5 WHERE id=$1", [id, failed ? "partial_failure" : "completed", checked, changed, failed]);
  return { runId: id, checked, changed, failed };
}
