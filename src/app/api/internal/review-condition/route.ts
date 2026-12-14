import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/lib/db";
import { evaluate } from "@/lib/engine";
import { currentEventEvidence } from "@/lib/events";
import { assets, evidence } from "@/lib/registry";
import { eventEvidenceSchema } from "@/lib/reviewed-assessments";

export const dynamic = "force-dynamic";
const reviewSchema = z.object({
  observationId: z.uuid(),
  assetId: z.string().max(100),
  version: z.string().regex(/^\d{4}-\d{2}-\d{2}\.\d{1,3}$/),
  sourceEvidenceId: z.string().min(1).max(100),
  sourceClause: z.string().min(3).max(200),
  reviewerNote: z.string().min(20).max(2000),
  eventTitle: z.string().min(8).max(180),
  eventSummary: z.string().min(20).max(2000),
  happenedAt: z.iso.datetime({ offset: true }),
  eventEvidence: eventEvidenceSchema
}).strict();

function authorized(header: string | null) {
  const secret = process.env.REVIEW_ADMIN_TOKEN;
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`), actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = database();
  if (!sql) return NextResponse.json({ error: "Review database unavailable" }, { status: 503 });
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid reviewed condition input" }, { status: 400 });
  const input = parsed.data;
  const asset = assets.find(item => item.id === input.assetId);
  const sourceEvidence = evidence.find(item => item.id === input.sourceEvidenceId);
  if (!asset || asset.rule !== "tessera-liquidity" || !sourceEvidence || !asset.evidence.includes(sourceEvidence.id)
    || !sourceEvidence.url.startsWith("https://blog.tessera.pe/posts/")) {
    return NextResponse.json({ error: "Unsupported asset or issuer evidence" }, { status: 400 });
  }
  if (input.eventEvidence.termsVersion !== "2026-12-11" || input.eventEvidence.holderEligibility === "eligible"
    || input.eventEvidence.holderEligibility === "ineligible"
    || !input.eventEvidence.evidenceIds.includes("tessera-terms")
    || !input.eventEvidence.evidenceIds.includes(sourceEvidence.id)
    || !input.eventEvidence.evidenceIds.every(id => asset.evidence.includes(id))) {
    return NextResponse.json({ error: "Evidence or terms version is not applicable" }, { status: 400 });
  }
  const positive = input.eventEvidence.divestment === "verified" || input.eventEvidence.proceedsReceived === "verified" || Boolean(input.eventEvidence.announcedStart);
  if (positive && (currentEventEvidence[asset.id]?.evidenceIds.includes(sourceEvidence.id)
    || !sourceEvidence.published || sourceEvidence.published <= "2026-12-11")) {
    return NextResponse.json({ error: "A newly registered issuer statement is required for a positive condition update" }, { status: 400 });
  }
  const observations = await sql.query(`SELECT o.id,o.review_status,o.source_id,o.document_version_id,d.asset_ids
    FROM event_observations o JOIN source_documents d ON d.id=o.source_id WHERE o.id=$1`, [input.observationId]);
  const observation = observations[0];
  if (!observation || observation.review_status !== "pending_review" || observation.source_id !== "tessera-blog"
    || !observation.asset_ids.includes(asset.id) || !observation.document_version_id) {
    return NextResponse.json({ error: "Pending issuer observation not applicable" }, { status: 409 });
  }
  const assessment = evaluate(asset, input.eventEvidence);
  const baseline = currentEventEvidence[asset.id] ?? { divestment: "not_verified", proceedsReceived: "not_verified", announcedStart: null, holderEligibility: "unknown" };
  const eventId = `review:${input.observationId}:${asset.id}`;
  const conditionEffect = input.eventEvidence.divestment === "conflicting" || input.eventEvidence.proceedsReceived === "conflicting"
    ? "conflicting" : positive ? "satisfies_condition" : "context_only";
  try {
    await sql.transaction([
      sql`INSERT INTO reviewed_assessment_inputs(asset_id,version,observation_id,source_version_id,source_clause,event_evidence,evidence_ids,reviewer_note,review_status)
        VALUES (${asset.id},${input.version},${input.observationId}::uuid,${observation.document_version_id}::uuid,${input.sourceClause},${JSON.stringify(input.eventEvidence)}::jsonb,${input.eventEvidence.evidenceIds},${input.reviewerNote},'reviewed')`,
      sql`INSERT INTO reviewed_events(id,asset_id,kind,happened_at,source_published_at,title,summary,evidence_ids,source_version_id,condition_effect,review_status,reviewed_at)
        VALUES (${eventId},${asset.id},${input.eventEvidence.announcedStart ? "redemption_start" : "issuer_progress"},${input.happenedAt}::timestamptz,${sourceEvidence.published}::timestamptz,${input.eventTitle},${input.eventSummary},${input.eventEvidence.evidenceIds},${observation.document_version_id}::uuid,${conditionEffect},'reviewed',now())`,
      sql`INSERT INTO entitlement_assessments(asset_id,version,state,headline,deadline,event_ids,evidence_ids,detail,review_status)
        VALUES (${asset.id},${input.version},${assessment.state},${assessment.headline},${assessment.deadline}::timestamptz,${[eventId]},${assessment.evidenceIds},${JSON.stringify({ note: input.reviewerNote, missing: assessment.missing, sourceClause: input.sourceClause })}::jsonb,'reviewed')`,
      sql`UPDATE event_observations SET review_status='reviewed',reviewed_at=now(),reviewer_note=${input.reviewerNote} WHERE id=${input.observationId}::uuid`,
      sql`UPDATE document_versions SET review_status='reviewed',reviewed_at=now(),reviewer_note=${input.reviewerNote} WHERE id=${observation.document_version_id}::uuid`,
      sql`INSERT INTO notifications(viewer_id,asset_id,event_id,title)
        SELECT viewer_id,${asset.id},${eventId},${input.eventTitle} FROM monitoring_subscriptions
        WHERE asset_id=${asset.id} AND unsubscribed_at IS NULL
        AND (
          SELECT COALESCE((
            SELECT event_evidence - ARRAY['evidenceIds', 'termsVersion']
            FROM reviewed_assessment_inputs WHERE asset_id=${asset.id} AND review_status='reviewed' AND version<>${input.version}
            ORDER BY reviewed_at DESC, version DESC LIMIT 1
          ), ${JSON.stringify(baseline)}::jsonb - ARRAY['evidenceIds', 'termsVersion'])
          IS DISTINCT FROM ${JSON.stringify(input.eventEvidence)}::jsonb - ARRAY['evidenceIds', 'termsVersion']
        ) ON CONFLICT (viewer_id,event_id) DO NOTHING`
    ], { isolationLevel: "Serializable" });
  } catch {
    return NextResponse.json({ error: "Review conflict or database failure; no finding was published" }, { status: 409 });
  }
  return NextResponse.json({ eventId, assetId: asset.id, assessment: { state: assessment.state, deadline: assessment.deadline }, version: input.version, reviewStatus: "reviewed" });
}
