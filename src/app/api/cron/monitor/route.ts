import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { databaseConfigured } from "@/lib/db";
import { runDailyMonitoring } from "@/lib/monitoring";
import { verifyMonitoringProof } from "@/lib/monitoring-proof";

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
  const hasProvenance = ["x-assetrun-id", "x-assetrun-kind", "x-assetrun-time", "x-assetrun-signature"].some(name => request.headers.has(name));
  const workflow = verifyMonitoringProof(process.env.CRON_SECRET, {
    runId: request.headers.get("x-assetrun-id"),
    source: request.headers.get("x-assetrun-kind"),
    timestamp: request.headers.get("x-assetrun-time"),
    signature: request.headers.get("x-assetrun-signature")
  });
  if (hasProvenance && !workflow) return NextResponse.json({ error: "Invalid monitoring invocation proof" }, { status: 403 });
  const source = workflow?.source ?? (hasProvenance ? "unclassified" : "manual");
  const scheduleHeader = workflow ? `github_actions:${workflow.source}` : null;
  try {
    const run = await runDailyMonitoring({ source, scheduleHeader, workflowRunId: workflow?.runId ?? null });
    console.info("AssetRights monitoring completed", { ...run, source, workflowRunId: workflow?.runId ?? null });
    return NextResponse.json({ ...run, invocationSource: source, workflowRunId: workflow?.runId ?? null }, { status: run.failed > 0 ? 503 : 200 });
  }
  catch { return NextResponse.json({ error: "Monitoring run failed" }, { status: 503 }); }
}
