"use client";

import { useEffect, useState } from "react";

type AssetSummary = { id: string; name: string; issuer: string; legalIssuer?: string; mint: string; identity: string; rightsProfileVersion?: string; instrument: string; directOwnership: string; voting: string; distributions: string; redemption: string; restrictions: string };
type AssessmentSummary = { state: string; headline: string; action: string | null; deadline: string | null };
type EvidenceSummary = { id: string; organization: string; title: string; url: string; section: string };
type Disclosure = { asset: AssetSummary; assessment: AssessmentSummary; evidence: EvidenceSummary[] };

export function RightsGateDisclosure({ mint, apiBaseUrl = "" }: { mint: string; apiBaseUrl?: string }) {
  const [data, setData] = useState<Disclosure | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBaseUrl.replace(/\/$/, "")}/api/v1/assets/${encodeURIComponent(mint)}`, { signal: controller.signal })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Assessment unavailable");
        return body as Disclosure;
      })
      .then(setData)
      .catch(cause => { if (cause?.name !== "AbortError") setError(cause instanceof Error ? cause.message : "Assessment unavailable"); });
    return () => controller.abort();
  }, [mint, apiBaseUrl]);

  if (error) return <div className="notice" role="alert">{error}. Check the exact Solana mint and try again.</div>;
  if (!data) return <div className="notice" role="status">Loading source-backed disclosure…</div>;
  const { asset, assessment, evidence } = data;
  return <section className="card" aria-label={`RightsGate disclosure for ${asset.name}`}>
    <div className="kicker">RIGHTSGATE / EXACT MINT</div>
    <h3>{asset.name}</h3>
    <p className="caption">{asset.issuer} · {asset.identity} identity · <span className="mono">{asset.mint}</span></p>
    {asset.legalIssuer && <p><strong>Legal issuer:</strong> {asset.legalIssuer}</p>}
    <p><strong>What it represents:</strong> {asset.instrument}</p>
    <p><strong>Direct ownership:</strong> {asset.directOwnership} · <strong>Voting:</strong> {asset.voting} · <strong>Distributions:</strong> {asset.distributions}</p>
    <p><strong>Holder exit:</strong> {asset.redemption}</p>
    <p><strong>Restrictions:</strong> {asset.restrictions}</p>
    <div className="notice"><strong>{assessment.headline}.</strong> {assessment.action ?? "No holder action is verified."}{assessment.deadline ? ` Verified deadline: ${assessment.deadline}.` : " No deadline is verified."}</div>
    <details><summary>Inspect {evidence.length} supporting sources</summary><ul className="source-list">{evidence.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.organization}: {source.title} ↗</a><small>{source.section}</small></li>)}</ul></details>
    <p className="caption">Information only. Review issuer documents and eligibility before acting.</p>
  </section>;
}
