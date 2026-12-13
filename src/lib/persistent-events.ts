import "server-only";
import { database } from "./db";
import { eventsForAsset, assessmentVersionsForAsset, type ReviewedEvent, type AssessmentVersion } from "./events";

export async function persistentEventsForAsset(assetId: string): Promise<ReviewedEvent[]> {
  const sql = database(); if (!sql) return eventsForAsset(assetId);
  try {
    const rows = await sql.query("SELECT id,asset_id,kind,happened_at,source_published_at,created_at,title,summary,evidence_ids,review_status,condition_effect FROM reviewed_events WHERE asset_id=$1 AND review_status='reviewed' ORDER BY happened_at DESC", [assetId]);
    if (!rows.length) return eventsForAsset(assetId);
    return rows.map(row => ({ id: row.id, assetId: row.asset_id, kind: row.kind, happenedAt: new Date(row.happened_at).toISOString().slice(0,10), sourcePublishedAt: row.source_published_at ? new Date(row.source_published_at).toISOString().slice(0,10) : "", recordedAt: new Date(row.created_at).toISOString().slice(0,10), title: row.title, summary: row.summary, evidenceIds: row.evidence_ids, reviewStatus: row.review_status, conditionEffect: row.condition_effect }));
  } catch { return eventsForAsset(assetId); }
}

export async function persistentVersionsForAsset(assetId: string): Promise<AssessmentVersion[]> {
  const sql = database(); if (!sql) return assessmentVersionsForAsset(assetId);
  try {
    const rows = await sql.query("SELECT asset_id,version,state,headline,deadline,event_ids,evidence_ids,detail,assessed_at FROM entitlement_assessments WHERE asset_id=$1 AND review_status='reviewed' ORDER BY assessed_at DESC", [assetId]);
    if (!rows.length) return assessmentVersionsForAsset(assetId);
    return rows.map(row => ({ assetId: row.asset_id, version: row.version, state: row.state, headline: row.headline, deadline: row.deadline ? new Date(row.deadline).toISOString() : null, eventIds: row.event_ids, evidenceIds: row.evidence_ids, assessedAt: new Date(row.assessed_at).toISOString(), note: row.detail?.note ?? "" }));
  } catch { return assessmentVersionsForAsset(assetId); }
}
