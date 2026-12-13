import "server-only";
import { unstable_cache } from "next/cache";
import { assets, byMint } from "./registry";

const BASE = "https://pro-api.coingecko.com/api/v3/rwas/issuers";
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
type IssuerSummary = { id: string; name: string };
type IssuerDetail = { tokens?: { id?: string; name?: string; symbol?: string; platforms?: Record<string, string> }[]; updated_at?: string | null };
export type DiscoveredAsset = { coinId: string; name: string; symbol: string; issuer: string; issuerId: string; mint: string; sourceUpdatedAt: string | null; reviewedAssetId: string | null; issuerConfirmed: boolean };
export type DiscoveryInventory = { checkedAt: string; issuerCount: number; completedIssuers: number; assets: DiscoveredAsset[]; failures: string[]; duplicateMints: number };

async function get<T>(path: string): Promise<T> {
  const key = process.env.COINGECKO_PRO_API_KEY;
  if (!key) throw new Error("CoinGecko discovery is not configured");
  const response = await fetch(BASE + path, { headers: { "x-cg-pro-api-key": key, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`CoinGecko discovery returned ${response.status}`);
  return response.json() as Promise<T>;
}

async function loadInventory(): Promise<DiscoveryInventory> {
  const issuers = await get<IssuerSummary[]>("/list");
  if (!Array.isArray(issuers) || issuers.length > 100) throw new Error("CoinGecko issuer list is invalid");
  const rows: DiscoveredAsset[] = [];
  const failures: string[] = [];
  let completedIssuers = 0;
  for (let start = 0; start < issuers.length; start += 4) {
    const batch = issuers.slice(start, start + 4);
    const results = await Promise.allSettled(batch.map(issuer => {
      if (!/^[a-z0-9-]{1,100}$/.test(issuer.id)) throw new Error("Invalid issuer identifier");
      return get<IssuerDetail>(`/${issuer.id}`);
    }));
    for (let index = 0; index < batch.length; index++) {
      const issuer = batch[index];
      const result = results[index];
      if (result.status === "rejected" || !Array.isArray(result.value.tokens)) { failures.push(issuer.id); continue; }
      completedIssuers++;
      for (const token of result.value.tokens) {
        const mint = token.platforms?.solana;
        if (!mint) continue;
        if (!MINT.test(mint) || !token.id || !token.name || !token.symbol) { failures.push(`${issuer.id}:invalid-token`); continue; }
        const reviewed = byMint(mint);
        const matched = reviewed?.id === token.id ? reviewed : undefined;
        if (reviewed && !matched) failures.push(`${issuer.id}:identity-conflict`);
        rows.push({ coinId: token.id, name: token.name, symbol: token.symbol, issuer: issuer.name, issuerId: issuer.id, mint, sourceUpdatedAt: result.value.updated_at ?? null, reviewedAssetId: matched?.id ?? null, issuerConfirmed: matched?.identity === "verified" });
      }
    }
  }
  const byAddress = new Map<string, DiscoveredAsset[]>();
  for (const row of rows) byAddress.set(row.mint, [...(byAddress.get(row.mint) ?? []), row]);
  const duplicateMints = [...byAddress.values()].filter(matches => matches.length > 1).length;
  return { checkedAt: new Date().toISOString(), issuerCount: issuers.length, completedIssuers, assets: rows, failures, duplicateMints };
}

export const discoverSolanaAssets = unstable_cache(loadInventory, ["solana-rwa-discovery-v1"], { revalidate: 3600 });

export function coverageCounts(inventory: DiscoveryInventory) {
  const listedMints = new Set(inventory.assets.map(item => item.mint));
  return { discovered: listedMints.size, reviewed: assets.length, issuerConfirmed: assets.filter(asset => asset.identity === "verified").length, unresolvedIssuer: assets.filter(asset => asset.identity !== "verified").length, complete: inventory.failures.length === 0 && inventory.completedIssuers === inventory.issuerCount };
}
