import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { databaseConfigured } from "@/lib/db";
import { runDailyMonitoring } from "@/lib/monitoring";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!databaseConfigured()) return NextResponse.json({ error: "Monitoring database unavailable" }, { status: 503 });
  const scheduleHeader = request.headers.get("x-vercel-cron-schedule");
  const source = scheduleHeader === "17 9 * * *" ? "schedule_header" : "manual";
  try { return NextResponse.json(await runDailyMonitoring({ source, scheduleHeader })); }
  catch { return NextResponse.json({ error: "Monitoring run failed" }, { status: 503 }); }
}
