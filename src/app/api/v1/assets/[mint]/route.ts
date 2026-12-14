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
  const assetEvidence = evidence.filter(e => asset.evidence.includes(e.id));
  const latestSourceAccessedAt = assetEvidence.map(item => item.accessed).filter(Boolean).sort().at(-1) ?? null;
  return NextResponse.json({
    asset,
    assessment: current.assessment,
    assessmentVersion: current.source === "unavailable" ? null : current.version ?? versions[0]?.version ?? null,
    assessmentSource: current.source,
    events,
    evidence: assetEvidence,
    market: marketResult.status === "fulfilled" ? { status: "available", coinId: marketResult.value.coinId, originalRetrievedAt: marketResult.value.retrievedAt, servedAt: new Date().toISOString(), cacheAgeSeconds: 0, freshness: "current_request", underlyingMarketTimestamp: marketResult.value.marketTimestamp, underlyingTimestampStatus: "not_provided_by_provider", source: marketResult.value.source } : { status: "unavailable", reason: "Current market observation unavailable" },
    blockchain: chainResult.status === "fulfilled" ? { status: chainResult.value ? "observed" : "account_not_found", observedAt: chainResult.value?.observedAt ?? null, slot: chainResult.value?.slot ?? null, details: chainResult.value } : { status: "unavailable", observedAt: null, reason: "Current Solana observation unavailable" },
    verification: { issuerMintConfirmation: asset.identity, issuerEvidenceReview: { status: assetEvidence.length ? "source_linked" : "unavailable", latestSourceAccessedAt }, currentBlockchainObservation: chainResult.status === "fulfilled" ? chainResult.value ? "observed" : "account_not_found" : "unavailable", marketObservation: marketResult.status === "fulfilled" ? "available" : "unavailable", assessmentSource: current.source, assessmentVersion: current.version ?? null, assessmentReviewedAt: current.reviewedAt, assessmentEvaluationAt: current.assessment.assessedAt },
    entitlementContext: { assetLevelConditions: current.eventEvidence ? { divestment: current.eventEvidence.divestment, proceedsReceived: current.eventEvidence.proceedsReceived, announcedStart: current.eventEvidence.announcedStart } : "unresolved", holderEligibility: current.eventEvidence?.holderEligibility ?? "unknown", verifiedDeadline: current.assessment.deadline },
    generatedAt: new Date().toISOString()
  }, { headers: { ...cors, "Cache-Control": "no-store" } });
}
