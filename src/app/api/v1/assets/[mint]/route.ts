import { NextResponse } from "next/server";
import { byMint, evidence } from "@/lib/registry";
import { evaluate } from "@/lib/engine";
import { marketForMint, mintState } from "@/lib/providers";
import { consume } from "@/lib/rate-limit";
import { assessmentVersionsForAsset, eventsForAsset } from "@/lib/events";

export async function GET(_request: Request, context: { params: Promise<{ mint: string }> }) {
  const { mint } = await context.params;
  const asset = byMint(mint);
  const cors = { "Access-Control-Allow-Origin": "*" };
  if (!asset) return NextResponse.json({ error: "Unsupported mint", mint }, { status: 404, headers: cors });
  if (!consume("assessment", 120)) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers: { ...cors, "Retry-After": "60" } });
  const [marketResult, chainResult] = await Promise.allSettled([marketForMint(mint), mintState(mint)]);
  return NextResponse.json({
    asset,
    assessment: evaluate(asset, null),
    assessmentVersion: assessmentVersionsForAsset(asset.id)[0]?.version ?? null,
    events: eventsForAsset(asset.id),
    evidence: evidence.filter(e => asset.evidence.includes(e.id)),
    market: marketResult.status === "fulfilled" ? { status: "available", coinId: marketResult.value.coinId, retrievedAt: marketResult.value.retrievedAt, source: marketResult.value.source, marketTimestamp: marketResult.value.marketTimestamp } : { status: "unavailable", reason: marketResult.reason.message },
    blockchain: chainResult.status === "fulfilled" ? chainResult.value : { status: "unavailable", reason: chainResult.reason.message },
    generatedAt: new Date().toISOString()
  }, { headers: cors });
}
