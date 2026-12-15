import { Asset } from "./registry";
import { eventEvidenceForAsset } from "./events";

export type Condition = "verified" | "not_verified" | "conflicting";
export type EventEvidence = { divestment: Condition; proceedsReceived: Condition; announcedStart: string | null; holderEligibility?: "eligible" | "ineligible" | "unknown" | "conflicting"; evidenceIds: string[]; termsVersion: string };
export type AssessmentState = "no_verified_action" | "conditions_unresolved" | "evidence_conflicting" | "review_required" | "window_upcoming" | "window_open" | "window_closed" | "eligibility_unresolved" | "holder_ineligible";
export type Assessment = { state: AssessmentState; headline: string; action: string | null; deadline: string | null; evidenceIds: string[]; missing: string[]; assessedAt: string };

export function assessAsset(asset: Asset, now = new Date()): Assessment {
  return evaluate(asset, eventEvidenceForAsset(asset.id), now);
}

export function evaluate(asset: Asset, event: EventEvidence | null, now = new Date()): Assessment {
  const base = { action: null, deadline: null, evidenceIds: [...new Set([...asset.evidence, ...(event?.evidenceIds ?? [])])], missing: [] as string[], assessedAt: now.toISOString() };
  if (!asset.rule) return { ...base, state: "review_required", headline: "Holder-action terms require review", missing: ["Reviewed binding entitlement terms"] };
  if (!event) return { ...base, state: "conditions_unresolved", headline: "Redemption conditions have not been verified", missing: ["Issuer divestment", "Issuer receipt of proceeds", "Official Redemption Start Date"] };
  if (event.divestment === "conflicting" || event.proceedsReceived === "conflicting") return { ...base, state: "evidence_conflicting", headline: "Event evidence conflicts" };
  if (event.termsVersion !== "2026-12-11") return { ...base, state: "review_required", headline: "Terms version requires review" };
  const missing = [event.divestment !== "verified" && "Issuer divestment", event.proceedsReceived !== "verified" && "Issuer receipt of proceeds", !event.announcedStart && "Official Redemption Start Date"].filter(Boolean) as string[];
  if (missing.length) return { ...base, state: "conditions_unresolved", headline: "Redemption conditions have not been verified", missing };
  const start = new Date(event.announcedStart!);
  if (!Number.isFinite(start.getTime())) return { ...base, state: "review_required", headline: "Invalid announced start date" };
  // Tessera §2.2 specifies 10:00 Panama (UTC-5) on the start date and
  // 22:00 Panama on the 90th day thereafter. The end is 12 hours after
  // a simple 90-day timestamp offset.
  if (start.getUTCHours() !== 15 || start.getUTCMinutes() !== 0) return { ...base, state: "review_required", headline: "Start time requires Panama terms review" };
  const end = new Date(start.getTime() + (90 * 24 + 12) * 60 * 60 * 1000);
  if (now < start) return { ...base, state: "window_upcoming", headline: "Verified action window has not opened", deadline: end.toISOString() };
  if (now > end) return { ...base, state: "window_closed", headline: "Verified action window has closed", deadline: end.toISOString() };
  if (event.holderEligibility === "conflicting") return { ...base, state: "evidence_conflicting", headline: "Holder eligibility evidence conflicts", deadline: end.toISOString() };
  if (event.holderEligibility === "ineligible") return { ...base, state: "holder_ineligible", headline: "Holder is not eligible under reviewed terms", deadline: end.toISOString() };
  if (event.holderEligibility !== "eligible") return { ...base, state: "eligibility_unresolved", headline: "Action window open; holder eligibility unresolved", deadline: end.toISOString(), missing: ["Holder eligibility evidence"] };
  return { ...base, state: "window_open", headline: "Holder burn and claim window open", action: "Review the official Tessera redemption process and eligibility", deadline: end.toISOString() };
}

export function formatRawBalance(raw: string, decimals: number): string {
  if (!/^\d+$/.test(raw) || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) throw new Error("Invalid token amount");
  const digits = BigInt(raw).toString().padStart(decimals + 1, "0");
  if (!decimals) return digits;
  return `${digits.slice(0, -decimals)}.${digits.slice(-decimals).replace(/0+$/, "") || "0"}`;
}

export function sumUsd(values: string[]): string {
  const scale = 18;
  const total = values.reduce((sum, value) => {
    if (!/^\d+(?:\.\d{1,18})?$/.test(value)) throw new Error("Invalid market value");
    const [whole, fraction = ""] = value.split(".");
    return sum + BigInt(whole) * 10n ** BigInt(scale) + BigInt(fraction.padEnd(scale, "0"));
  }, 0n);
  const whole = total / 10n ** BigInt(scale);
  const fraction = (total % 10n ** BigInt(scale)).toString().padStart(scale, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

/** Validate provider decimal strings and compute a precise reference value. */
export function validatedReferenceValue(rawBalance: string, decimals: number, price: unknown): string | null {
  if (typeof price !== "string" || !/^(?:0|[1-9]\d{0,11})(?:\.\d{1,18})?$/.test(price) || !Number.isInteger(decimals) || decimals < 0 || decimals > 18 || !/^\d+$/.test(rawBalance)) return null;
  const [whole, fraction = ""] = price.split(".");
  const priceScaled = BigInt(whole) * 10n ** 18n + BigInt(fraction.padEnd(18, "0"));
  const valueScaled = BigInt(rawBalance) * priceScaled / 10n ** BigInt(decimals);
  const units = valueScaled / 10n ** 18n;
  const remainder = (valueScaled % 10n ** 18n).toString().padStart(18, "0").replace(/0+$/, "");
  return remainder ? `${units}.${remainder}` : units.toString();
}

/** Accept only ordinary non-negative decimal values from optional market feeds. */
export function validMarketDecimal(value: unknown): string | null {
  return validatedReferenceValue("1", 0, value) !== null ? value as string : null;
}
