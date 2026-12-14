import "server-only";
import { z } from "zod";
import { database } from "./db";
import { assessAsset, evaluate, type Assessment, type EventEvidence } from "./engine";
import { eventEvidenceForAsset } from "./events";
import type { Asset } from "./registry";

export const eventEvidenceSchema = z.object({
  divestment: z.enum(["verified", "not_verified", "conflicting"]),
  proceedsReceived: z.enum(["verified", "not_verified", "conflicting"]),
  announcedStart: z.iso.datetime({ offset: true }).nullable(),
  holderEligibility: z.enum(["eligible", "ineligible", "unknown", "conflicting"]),
  evidenceIds: z.array(z.string()).min(1).max(12),
  termsVersion: z.string().min(1).max(80)
}).strict();

export type CurrentAssessment = { assessment: Assessment; eventEvidence: EventEvidence | null; version: string | null; reviewedAt: string | null; source: "reviewed_database" | "committed_baseline" | "unavailable" };

function unavailable(asset: Asset, now: Date): CurrentAssessment {
  if (!asset.rule) return { assessment: assessAsset(asset, now), eventEvidence: null, version: null, reviewedAt: null, source: "unavailable" };
  return { assessment: { state: "review_required", headline: "Current reviewed assessment unavailable", action: null, deadline: null, evidenceIds: asset.evidence, missing: ["Current reviewed assessment"], assessedAt: now.toISOString() }, eventEvidence: null, version: null, reviewedAt: null, source: "unavailable" };
}

export async function currentAssessments(assets: Asset[], now = new Date()): Promise<Map<string, CurrentAssessment>> {
  const sql = database();
  if (!sql) return new Map(assets.map(asset => [asset.id, { assessment: assessAsset(asset, now), eventEvidence: eventEvidenceForAsset(asset.id), version: null, reviewedAt: null, source: "committed_baseline" as const }]));
  try {
    const rows = await sql.query(`SELECT DISTINCT ON (asset_id) asset_id,version,event_evidence,reviewed_at
      FROM reviewed_assessment_inputs WHERE asset_id=ANY($1::text[]) AND review_status='reviewed'
      ORDER BY asset_id,reviewed_at DESC,version DESC`, [assets.map(asset => asset.id)]);
    const byId = new Map(rows.map(row => [row.asset_id as string, row]));
    return new Map(assets.map(asset => {
      const row = byId.get(asset.id);
      if (!row) return [asset.id, { assessment: assessAsset(asset, now), eventEvidence: eventEvidenceForAsset(asset.id), version: null, reviewedAt: null, source: "committed_baseline" as const }];
      const parsed = eventEvidenceSchema.safeParse(row.event_evidence);
      if (!parsed.success || !asset.rule) return [asset.id, unavailable(asset, now)];
      return [asset.id, { assessment: evaluate(asset, parsed.data, now), eventEvidence: parsed.data, version: row.version as string, reviewedAt: row.reviewed_at ? new Date(row.reviewed_at).toISOString() : null, source: "reviewed_database" as const }];
    }));
  } catch {
    return new Map(assets.map(asset => [asset.id, unavailable(asset, now)]));
  }
}

export async function currentAssessment(asset: Asset, now = new Date()): Promise<CurrentAssessment> {
  return (await currentAssessments([asset], now)).get(asset.id)!;
}
