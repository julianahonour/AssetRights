import { assets, evidence } from "./registry";
import { evaluate } from "./engine";

export type ReviewedEvent = {
  id: string;
  assetId: string;
  kind: "issuer_progress" | "redemption_start" | "document_revision";
  happenedAt: string;
  sourcePublishedAt: string;
  recordedAt: string;
  title: string;
  summary: string;
  evidenceIds: string[];
  reviewStatus: "reviewed" | "pending_review";
  conditionEffect: "context_only" | "satisfies_condition" | "conflicting";
};

export type AssessmentVersion = {
  version: string;
  assetId: string;
  assessedAt: string;
  state: string;
  headline: string;
  deadline: string | null;
  eventIds: string[];
  evidenceIds: string[];
  note: string;
};

export const reviewedEvents: ReviewedEvent[] = [
  {
    id: "tessera-spacex-divestment-progress-2026-11",
    assetId: "tessera-spacex-tokenized-share",
    kind: "issuer_progress",
    happenedAt: "2026-11-25",
    sourcePublishedAt: "2026-11-28",
    recordedAt: "2026-12-12",
    title: "T-SpaceX divestment reported as underway",
    summary: "Tessera said the underlying investment was being divested and no Redemption Start Date had been announced as of 26 November. It did not state that divestment was complete or that proceeds were received.",
    evidenceIds: ["tessera-spacex-update", "tessera-terms"],
    reviewStatus: "reviewed",
    conditionEffect: "context_only"
  }
];

export function eventsForAsset(assetId: string): ReviewedEvent[] {
  return reviewedEvents.filter(event => event.assetId === assetId).sort((a,b) => b.happenedAt.localeCompare(a.happenedAt));
}

export function assessmentVersionsForAsset(assetId: string): AssessmentVersion[] {
  const asset = assets.find(item => item.id === assetId);
  if (!asset) return [];
  const events = eventsForAsset(assetId);
  const snapshotAt = "2026-12-12";
  const current = evaluate(asset, null, new Date());
  return [{
    version: "2026-12-12.1",
    assetId,
    assessedAt: snapshotAt,
    state: current.state,
    headline: current.headline,
    deadline: current.deadline,
    eventIds: events.map(event => event.id),
    evidenceIds: [...new Set([...asset.evidence, ...events.flatMap(event => event.evidenceIds)])].filter(id => evidence.some(source => source.id === id)),
    note: events.length ? "Issuer progress is context only; qualifying conditions remain unverified." : "No qualifying issuer event has been reviewed."
  }];
}
