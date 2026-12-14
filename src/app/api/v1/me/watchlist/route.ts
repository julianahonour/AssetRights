import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assets } from "@/lib/registry";
import { database } from "@/lib/db";
import { createViewerSession, readViewerSession, sameOrigin, viewerCookie } from "@/lib/viewer-session";

export const dynamic = "force-dynamic";
const bodySchema = z.object({ assetId: z.string().max(100) });
function unavailable() { return NextResponse.json({ error: "Persistent watchlists unavailable" }, { status: 503 }); }

export async function GET() {
  const sql = database(); if (!sql) return unavailable();
  const id = readViewerSession((await cookies()).get(viewerCookie)?.value);
  if (!id) return NextResponse.json({ data: [] });
  const rows = await sql.query("SELECT asset_id FROM watchlists WHERE viewer_id=$1 ORDER BY created_at DESC", [id]);
  return NextResponse.json({ data: rows.map(row => row.asset_id) });
}

export async function POST(request: Request) {
  const sql = database(); if (!sql) return unavailable();
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !assets.some(asset => asset.id === parsed.data.assetId)) return NextResponse.json({ error: "Unsupported asset" }, { status: 400 });
  const existing = readViewerSession((await cookies()).get(viewerCookie)?.value);
  const session = existing ? { id: existing, cookie: null } : createViewerSession();
  await sql.transaction(tx => [
    tx.query("INSERT INTO viewers(id) VALUES ($1) ON CONFLICT DO NOTHING", [session.id]),
    tx.query("INSERT INTO watchlists(viewer_id,asset_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [session.id, parsed.data.assetId]),
    tx.query("INSERT INTO monitoring_subscriptions(viewer_id,asset_id) VALUES ($1,$2) ON CONFLICT (viewer_id,asset_id,channel) DO UPDATE SET unsubscribed_at=NULL", [session.id, parsed.data.assetId])
  ]);
  const response = NextResponse.json({ saved: true, assetId: parsed.data.assetId });
  if (session.cookie) response.cookies.set(viewerCookie, session.cookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" });
  return response;
}

export async function DELETE(request: Request) {
  const sql = database(); if (!sql) return unavailable();
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const id = readViewerSession((await cookies()).get(viewerCookie)?.value);
  if (id) {
    await sql.transaction(tx => [
      tx.query("DELETE FROM watchlists WHERE viewer_id=$1 AND asset_id=$2", [id, parsed.data.assetId]),
      tx.query("UPDATE monitoring_subscriptions SET unsubscribed_at=now() WHERE viewer_id=$1 AND asset_id=$2", [id, parsed.data.assetId])
    ]);
  }
  return NextResponse.json({ saved: false, assetId: parsed.data.assetId });
}
