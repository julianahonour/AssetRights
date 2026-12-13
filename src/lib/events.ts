
import type { EventEvidence } from "./engine";

// Reviewed verification state, not a claim that the events did not occur.
// Update this record only after source review; historical progress statements
// alone do not establish the current divestment or redemption start.
export const currentEventEvidence: Record<string, EventEvidence> = {
  "tessera-spacex-tokenized-share": {
    divestment: "not_verified",
    proceedsReceived: "not_verified",
    announcedStart: null,
    holderEligibility: "unknown",
    evidenceIds: ["tessera-terms", "tessera-spacex-update", "tessera-spacex-dec2"],
    termsVersion: "2026-12-11"
  }
};

export function eventEvidenceForAsset(assetId: string): EventEvidence | null {
  return currentEventEvidence[assetId] ?? null;
}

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
    id: "tessera-spacex-no-start-2026-12-02",
    assetId: "tessera-spacex-tokenized-share",
    kind: "issuer_progress",
    happenedAt: "2026-12-02",
    sourcePublishedAt: "2026-12-02",
    recordedAt: "2026-12-12",
    title: "No redemption start announced as of 2 December",
    summary: "Tessera said the underlying investment was being divested but no Redemption Start Date had been announced as of 2 December. This is a dated statement, not a current-status confirmation.",
    evidenceIds: ["tessera-spacex-dec2", "tessera-terms"],
    reviewStatus: "reviewed",
    conditionEffect: "context_only"
  },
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

export const assessmentVersions: AssessmentVersion[] = [{
  version: "2026-12-12.1",
  assetId: "tessera-spacex-tokenized-share",
  assessedAt: "2026-12-12",
  state: "conditions_unresolved",
  headline: "Redemption conditions have not been verified",
  deadline: null,
  eventIds: ["tessera-spacex-divestment-progress-2026-11", "tessera-spacex-no-start-2026-12-02"],
  evidenceIds: ["tessera-terms", "tessera-mints", "tessera-spacex-update", "tessera-spacex-dec2"],
  note: "Issuer progress is context only. No start had been announced as of 2 December; full divestment, receipt of proceeds, and current status remain unverified."
}];

export function assessmentVersionsForAsset(assetId: string): AssessmentVersion[] {
  return assessmentVersions.filter(version => version.assetId === assetId).sort((a, b) => b.assessedAt.localeCompare(a.assessedAt));
}
