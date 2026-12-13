import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { database } from "@/lib/db";
import { readViewerSession, sameOrigin, viewerCookie } from "@/lib/viewer-session";
import { z } from "zod";

export const dynamic = "force-dynamic";
export async function GET() {
  const sql = database(); if (!sql) return NextResponse.json({ error: "Notifications unavailable" }, { status: 503 });
  const id = readViewerSession((await cookies()).get(viewerCookie)?.value);
  if (!id) return NextResponse.json({ data: [] });
  const rows = await sql.query("SELECT id,asset_id,event_id,title,created_at,read_at FROM notifications WHERE viewer_id=$1 ORDER BY created_at DESC LIMIT 50", [id]);
  return NextResponse.json({ data: rows });
}
export async function PATCH(request: Request) {
  const sql = database(); if (!sql) return NextResponse.json({ error: "Notifications unavailable" }, { status: 503 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = z.object({ id: z.uuid() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid notification" }, { status: 400 });
  const viewerId = readViewerSession((await cookies()).get(viewerCookie)?.value);
  if (!viewerId) return NextResponse.json({ error: "Private viewer session required" }, { status: 401 });
  const updated = await sql.query("UPDATE notifications SET read_at=COALESCE(read_at,now()) WHERE id=$1 AND viewer_id=$2 RETURNING read_at", [parsed.data.id, viewerId]);
  if (!updated.length) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
  return NextResponse.json({ readAt: updated[0].read_at });
}
export async function DELETE(request: Request) {
  const sql = database(); if (!sql) return NextResponse.json({ error: "Notifications unavailable" }, { status: 503 });
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const id = readViewerSession((await cookies()).get(viewerCookie)?.value);
  if (id) await sql.query("DELETE FROM viewers WHERE id=$1", [id]);
  const response = NextResponse.json({ deleted: true });
  response.cookies.delete(viewerCookie);
  return response;
}
