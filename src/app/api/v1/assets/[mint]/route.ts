import { NextResponse } from "next/server";
import { byMint, evidence } from "@/lib/registry";
import { currentAssessment } from "@/lib/reviewed-assessments";
import { marketForMint, mintState } from "@/lib/providers";
import { consume } from "@/lib/rate-limit";
import { persistentEventsForAsset, persistentVersionsForAsset } from "@/lib/persistent-events";

export async function GET(_request: Request, context: { params: Promise<{ mint: string }> }) {
  const { mint } = await context.params;
  const asset = byMint(mint);
  const cors = { "Access-Control-Allow-Origin": "*" };
  if (!asset) return NextResponse.json({ error: "Unsupported mint", mint }, { status: 404, headers: cors });
  if (!consume("assessment", 120)) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers: { ...cors, "Retry-After": "60" } });
  const [marketResult, chainResult, events, versions, current] = await Promise.all([Promise.resolve(marketForMint(mint)).then(value => ({ status: "fulfilled" as const, value }), reason => ({ status: "rejected" as const, reason })), Promise.resolve(mintState(mint)).then(value => ({ status: "fulfilled" as const, value }), reason => ({ status: "rejected" as const, reason })), persistentEventsForAsset(asset.id), persistentVersionsForAsset(asset.id), currentAssessment(asset)]);
  return NextResponse.json({
    asset,
    assessment: current.assessment,
    assessmentVersion: current.source === "unavailable" ? null : current.version ?? versions[0]?.version ?? null,
    assessmentSource: current.source,
    events,
    evidence: evidence.filter(e => asset.evidence.includes(e.id)),
    market: marketResult.status === "fulfilled" ? { status: "available", coinId: marketResult.value.coinId, retrievedAt: marketResult.value.retrievedAt, source: marketResult.value.source, marketTimestamp: marketResult.value.marketTimestamp } : { status: "unavailable", reason: marketResult.reason.message },
    blockchain: chainResult.status === "fulfilled" ? chainResult.value : { status: "unavailable", reason: chainResult.reason.message },
    generatedAt: new Date().toISOString()
  }, { headers: { ...cors, "Cache-Control": "no-store" } });
}
