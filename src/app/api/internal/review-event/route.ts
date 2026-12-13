import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/lib/db";
import { assets, evidence } from "@/lib/registry";

export const dynamic = "force-dynamic";
const bodySchema = z.object({
  observationId: z.uuid(),
  assetId: z.string().max(100),
  title: z.string().min(8).max(180),
  summary: z.string().min(20).max(2000),
  happenedAt: z.iso.datetime(),
  evidenceIds: z.array(z.string()).min(1).max(12),
  reviewerNote: z.string().min(12).max(1000)
});
function authorized(header: string | null) {
  const secret = process.env.REVIEW_ADMIN_TOKEN;
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`), actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = database(); if (!sql) return NextResponse.json({ error: "Review database unavailable" }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid review record" }, { status: 400 });
  const input = parsed.data;
  if (!assets.some(asset => asset.id === input.assetId) || !input.evidenceIds.every(id => evidence.some(item => item.id === id))) return NextResponse.json({ error: "Unsupported asset or evidence" }, { status: 400 });
  const rows = await sql.query(`SELECT o.id,o.source_id,o.document_version_id,o.review_status,d.asset_ids,v.content_sha256
    FROM event_observations o JOIN source_documents d ON d.id=o.source_id
    JOIN document_versions v ON v.id=o.document_version_id WHERE o.id=$1`, [input.observationId]);
  if (!rows.length || !rows[0].asset_ids.includes(input.assetId)) return NextResponse.json({ error: "Observation does not apply to asset" }, { status: 400 });
  const observation = rows[0];
  const eventId = `${observation.source_id}:${observation.content_sha256.slice(0,24)}:${input.assetId}`;
  await sql.query(`INSERT INTO reviewed_events(id,asset_id,kind,happened_at,title,summary,evidence_ids,source_version_id,condition_effect,review_status,reviewed_at)
    VALUES ($1,$2,'document_revision',$3,$4,$5,$6,$7,'context_only','reviewed',now()) ON CONFLICT (id) DO NOTHING`,
    [eventId,input.assetId,input.happenedAt,input.title,input.summary,input.evidenceIds,observation.document_version_id]);
  await sql.query("UPDATE event_observations SET review_status='reviewed' WHERE id=$1", [input.observationId]);
  await sql.query("UPDATE document_versions SET review_status='reviewed',reviewed_at=now(),reviewer_note=$2 WHERE id=$1", [observation.document_version_id,input.reviewerNote]);
  await sql.query(`INSERT INTO notifications(viewer_id,asset_id,event_id,title)
    SELECT viewer_id,$1,$2,$3 FROM monitoring_subscriptions
    WHERE asset_id=$1 AND unsubscribed_at IS NULL ON CONFLICT (viewer_id,event_id) DO NOTHING`, [input.assetId,eventId,input.title]);
  return NextResponse.json({ eventId, reviewStatus: "reviewed", conditionEffect: "context_only" });
}
