import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/lib/db";

export const dynamic = "force-dynamic";
function authorized(header: string | null) {
  const secret = process.env.REVIEW_ADMIN_TOKEN;
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`), actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = database(); if (!sql) return NextResponse.json({ error: "Review database unavailable" }, { status: 503 });
  const rows = await sql.query(`SELECT o.id,o.source_id,o.observed_at,o.observation_kind,o.detail,o.previous_excerpt,o.current_excerpt,
    o.document_version_id,d.title,d.url,d.asset_ids,v.content_sha256,v.retrieved_at
    FROM event_observations o JOIN source_documents d ON d.id=o.source_id
    LEFT JOIN document_versions v ON v.id=o.document_version_id
    WHERE o.review_status='pending_review' ORDER BY o.observed_at DESC LIMIT 50`);
  return NextResponse.json({ data: rows }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = database(); if (!sql) return NextResponse.json({ error: "Review database unavailable" }, { status: 503 });
  const parsed = z.object({ observationId: z.uuid(), decision: z.literal("reject"), reviewerNote: z.string().min(12).max(1000) }).strict().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid review decision" }, { status: 400 });
  const updated = await sql.query(`WITH rejected AS (
      UPDATE event_observations SET review_status='rejected',reviewed_at=now(),reviewer_note=$2
      WHERE id=$1 AND review_status='pending_review' RETURNING id,document_version_id
    ), version AS (
      UPDATE document_versions SET review_status='rejected',reviewed_at=now(),reviewer_note=$2
      WHERE id IN (SELECT document_version_id FROM rejected) RETURNING id
    ) SELECT id FROM rejected`, [parsed.data.observationId, parsed.data.reviewerNote]);
  if (!updated.length) return NextResponse.json({ error: "Pending observation not found" }, { status: 404 });
  return NextResponse.json({ observationId: parsed.data.observationId, reviewStatus: "rejected" });
}
