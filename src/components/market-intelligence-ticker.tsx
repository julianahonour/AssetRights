"use client";

import { useEffect, useState } from "react";

type MarketState = { label: string; detail: string };
export function MarketIntelligenceTicker({ mint }: { mint: string }) {
  const [state, setState] = useState<MarketState>({ label: "COINGECKO MARKET CHECK", detail: "Loading exact-mint observation" });
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/v1/assets/${encodeURIComponent(mint)}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]) })
      .then(async response => {
        if (!response.ok) throw new Error("Unavailable");
        const data = await response.json() as { market?: { status?: string; coinId?: string | null; retrievedAt?: string | null } };
        if (data.market?.status !== "available") throw new Error("Unavailable");
        const checked = data.market.retrievedAt ? new Date(data.market.retrievedAt).toISOString().slice(0, 16).replace("T", " ") + " UTC" : "Time unavailable";
        setState({ label: "COINGECKO MARKET IDENTITY", detail: `${data.market.coinId ?? "Exact mint"} · retrieved ${checked}` });
      })
      .catch(error => { if (!controller.signal.aborted) setState({ label: "COINGECKO MARKET CHECK", detail: "Provider unavailable; rights remain inspectable" }); });
    return () => controller.abort();
  }, [mint]);
  return <div className="market-intelligence" aria-live="polite"><span>{state.label}</span><strong>{state.detail}</strong></div>;
}
