"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatReferenceUsd } from "@/lib/format-market";

type Holding = { assetId: string; name: string; mint: string; identity: string; balance: string; referenceValueUsd: string | null; entitlement: { state: string; headline: string; deadline: string | null; ruleMonitored: boolean } };
type Exposure = { name: string; holdingCount: number; quotedHoldingCount: number; referenceValueUsd: string | null };
type Result = {
  address: string;
  holdings: Holding[];
  exposureByIssuer: Exposure[];
  exposureByUnderlying: Exposure[];
  unrecognizedMintCount: number | null;
  observedAt: string | null;
  chainObservationStatus: "complete" | "partial" | "unavailable";
  walletStatus: string;
  valuationStatus: "complete" | "partial" | "unavailable";
  unpricedHoldingCount: number;
  marketUpdatedAt: string | null;
  marketCoverage: "complete" | "partial" | "unavailable";
  marketProviderCoverage: "complete" | "partial" | "unavailable";
  note: string;
};

function ExposureGroup({ title, rows }: { title: string; rows: Exposure[] }) {
  return <section className="card"><h2>{title}</h2>{rows.map(row => <div className="asset-row wallet-exposure-row" key={row.name}>
    <strong>{row.name}</strong>
    <span>{row.holdingCount} holding{row.holdingCount === 1 ? "" : "s"}</span>
    <span>{formatReferenceUsd(row.referenceValueUsd)}</span>
    <span className="caption">{row.quotedHoldingCount}/{row.holdingCount} quoted</span>
  </div>)}</section>;
}

export default function WalletPage() {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(`/api/v1/wallet/${encodeURIComponent(address.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Wallet lookup failed");
      setResult(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Wallet lookup failed");
    } finally {
      setLoading(false);
    }
  }
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">WALLET INTELLIGENCE / READ ONLY</div><h1>Your holdings, in context.</h1><p>Enter a public Solana wallet address. AssetRights checks token accounts on Solana and matches supported mints to issuer rights. No connection, signature or account is required.</p></div>
    <form className="search" onSubmit={submit}><input value={address} onChange={event => setAddress(event.target.value)} placeholder="Solana public wallet address" aria-label="Solana public wallet address" required/><button disabled={loading}>{loading ? "Checking…" : "Check wallet"}</button></form>
    <p className="caption">Public example: <button type="button" className="inline-button" onClick={() => setAddress("shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3")}>Use a verified public address</button>. Its observed holdings are small and may change; AssetRights does not own this wallet.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {result && <div className="results">
      <section className="card"><h2>Supported holdings</h2>
        {result.marketProviderCoverage === "unavailable" && <div className="notice" role="status">CoinGecko market data is unavailable. Solana-verified balances and rights are shown without reference values.</div>}
        {result.marketProviderCoverage !== "unavailable" && result.marketCoverage === "unavailable" && <div className="notice" role="status">No valid CoinGecko reference quote is available for the observed supported holdings.</div>}
        {result.marketCoverage === "partial" && <div className="notice" role="status">Partial reference market value · {result.unpricedHoldingCount} supported holding(s) are unpriced.</div>}
        {result.chainObservationStatus !== "complete" && <div className="notice" role="status">{result.chainObservationStatus === "unavailable" ? "Current Solana observation unavailable. No empty-wallet conclusion can be made." : "Partial Solana observation · some token account data could not be retrieved."}</div>}
        {result.holdings.length ? result.holdings.map(holding => <div className="asset-row wallet-holding-row" key={holding.mint}>
          <div><Link href={`/assets/${holding.assetId}`}><strong>{holding.name}</strong></Link><small className="mono">{holding.mint}</small></div>
          <span>{holding.balance} tokens</span>
          <span>{formatReferenceUsd(holding.referenceValueUsd)}</span>
          <span className={`status ${holding.identity !== "verified" ? "partial" : ""}`}>{holding.identity}</span>
        </div>) : <div className="empty">{result.walletStatus === "observation_unavailable" ? "Current wallet holdings could not be observed." : result.walletStatus === "unsupported_assets_only" ? "No supported AssetRights holdings were found. This wallet has other token mints without an AssetRights assessment." : result.walletStatus === "no_supported_holdings_observed" ? "No supported holdings were observed in the successfully retrieved token accounts." : "No supported holdings were found in the available partial account observations."}</div>}
        <p className="caption">{result.unrecognizedMintCount === null ? "Other mint count unavailable." : `${result.unrecognizedMintCount} other mint(s) have no AssetRights assessment.`} {result.observedAt ? `Checked ${result.observedAt.slice(0, 16)} UTC.` : "No successful current chain observation."} CoinGecko valuation coverage: {result.valuationStatus}{result.marketUpdatedAt ? `; source updated ${result.marketUpdatedAt}` : ""}. This does not establish coverage of every Solana token account. {result.note}</p>
      </section>
      {result.holdings.length > 0 && <section className="card"><h2>Entitlement status for these holdings</h2><p className="caption">Each status uses the same source-backed rules as the asset assessment. A monitored rule does not mean an action window is open.</p>{result.holdings.map(holding => <div className="asset-row wallet-entitlement-row" key={`entitlement-${holding.mint}`}><div><Link href={`/assets/${holding.assetId}`}><strong>{holding.name}</strong></Link><small>{holding.entitlement.ruleMonitored ? "Reviewed entitlement rule" : "Holder-action terms under review"}</small></div><span>{holding.entitlement.headline}</span><span>{holding.entitlement.deadline ? `Deadline ${holding.entitlement.deadline}` : "No verified deadline"}</span><Link href={`/assets/${holding.assetId}`}>Inspect asset evidence ↗</Link></div>)}</section>}
      {result.holdings.length > 0 && <><ExposureGroup title="Exposure by underlying" rows={result.exposureByUnderlying}/><ExposureGroup title="Exposure by issuer" rows={result.exposureByIssuer}/></>}
    </div>}
  </main>;
}
