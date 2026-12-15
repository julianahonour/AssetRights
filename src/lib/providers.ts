import "server-only";
import { assets, byMint } from "./registry";
import { formatRawBalance, sumUsd, validatedReferenceValue, validMarketDecimal } from "./engine";
import { currentAssessments } from "./reviewed-assessments";
import { parseMintState } from "./solana-mint";
import { mergeTokenAccountResponses } from "./solana-wallet";

const CG = "https://pro-api.coingecko.com/api/v3";
const TOKEN_2022 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const TOKEN_CLASSIC = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

async function coingecko(path: string, _cache: "short" | "none" = "short"): Promise<unknown> {
  const key = process.env.COINGECKO_PRO_API_KEY;
  if (!key) throw new Error("CoinGecko is not configured");
  const response = await fetch(CG + path, { headers: { "x-cg-pro-api-key": key, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`CoinGecko returned ${response.status}`);
  return response.json();
}

type TokenResponse = { data?: { attributes?: { price_usd?: string | null; total_reserve_in_usd?: string | null; coingecko_coin_id?: string | null; decimals?: number } } };
export async function marketForMint(mint: string) {
  const result = await coingecko(`/onchain/networks/solana/tokens/${mint}`) as TokenResponse;
  const a = result.data?.attributes;
  const known = byMint(mint);
  if (known && a?.coingecko_coin_id && a.coingecko_coin_id !== known.id) throw new Error("CoinGecko mint identity conflict");
  return { priceUsd: validMarketDecimal(a?.price_usd), liquidityUsd: validMarketDecimal(a?.total_reserve_in_usd), coinId: a?.coingecko_coin_id ?? null, retrievedAt: new Date().toISOString(), source: "CoinGecko onchain token API", classification: "live_request", marketTimestamp: null };
}

type CGBalance = { address: string; balance_raw: string; decimals: number; price_usd: string | null; value_usd: string | null; coingecko_coin_id: string | null };
type CGBalances = { data?: { attributes?: { total_holdings?: number; balances?: CGBalance[]; networks?: { network: string; last_updated_at: string }[] } } };

async function walletMarketBalances(address: string) {
  const pageSize = 100;
  const maximumPages = 10;
  const balances: CGBalance[] = [];
  let reportedHoldings: number | null = null;
  let sourceUpdatedAt: string | null = null;
  for (let page = 1; page <= maximumPages; page++) {
    const result = await coingecko(`/onchain/wallets/${address}/balances?networks=solana&per_page=${pageSize}&page=${page}`, "none") as CGBalances;
    const attributes = result.data?.attributes;
    if (!attributes || !Array.isArray(attributes.balances)) throw new Error("CoinGecko wallet response is incomplete");
    if (page === 1) {
      reportedHoldings = Number.isInteger(attributes.total_holdings) ? attributes.total_holdings! : null;
      sourceUpdatedAt = attributes.networks?.find(network => network.network === "solana")?.last_updated_at ?? null;
    }
    balances.push(...attributes.balances.filter(balance => balance.address));
    if (attributes.balances.length < pageSize || (reportedHoldings !== null && balances.length >= reportedHoldings)) break;
  }
  return { balances, reportedHoldings, sourceUpdatedAt, complete: reportedHoldings !== null ? balances.length >= reportedHoldings : balances.length < maximumPages * pageSize };
}

async function rpc(method: string, params: unknown[]) {
  const endpoint = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
  const url = new URL(endpoint);
  if (url.protocol !== "https:") throw new Error("Solana RPC must use HTTPS");
  const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Solana RPC returned ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(`Solana RPC error ${data.error.code}`);
  return data.result;
}

export async function mintState(mint: string) {
  const result = await rpc("getAccountInfo", [mint, { encoding: "jsonParsed", commitment: "finalized" }]);
  return parseMintState(result, new Date().toISOString());
}

async function tokenAccounts(address: string) {
  const programs = [TOKEN_CLASSIC, TOKEN_2022];
  const results = await Promise.allSettled(programs.map(programId => rpc("getTokenAccountsByOwner", [address, { programId }, { encoding: "jsonParsed", commitment: "finalized" }])));
  return mergeTokenAccountResponses(results.map(result => result.status === "fulfilled" ? { status: "fulfilled" as const, value: result.value } : { status: "rejected" as const }));
}

export async function walletExposure(address: string) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) throw new Error("Invalid Solana wallet address");
  const [cgResult, chainResult] = await Promise.allSettled([
    walletMarketBalances(address),
    tokenAccounts(address)
  ]);
  const chain = chainResult.status === "fulfilled" ? chainResult.value : { balances: new Map<string, { raw: bigint; decimals: number }>(), complete: false, available: false };
  const cg = cgResult.status === "fulfilled" ? cgResult.value : { balances: [] as CGBalance[], reportedHoldings: null, sourceUpdatedAt: null, complete: false };
  const cgByMint = new Map(cg.balances.map(x => [x.address, x]));
  const assessments = await currentAssessments(assets);
  const holdings = assets.map(asset => {
    const account = chain.balances.get(asset.mint);
    const raw = account?.raw ?? 0n;
    const quote = cgByMint.get(asset.mint);
    const validMarketValue = quote && quote.balance_raw === raw.toString() && quote.decimals === account?.decimals
      ? validatedReferenceValue(raw.toString(), account?.decimals ?? 0, quote.price_usd)
      : null;
    const validPrice = quote && validatedReferenceValue("1" + "0".repeat(account?.decimals ?? 0), account?.decimals ?? 0, quote.price_usd) !== null;
    const entitlement = assessments.get(asset.id)!.assessment;
    return { assetId: asset.id, name: asset.name, mint: asset.mint, identity: asset.identity, amountRaw: raw.toString(), balance: formatRawBalance(raw.toString(), account?.decimals ?? 0), priceUsd: validPrice ? quote?.price_usd ?? null : null, referenceValueUsd: validMarketValue, quoteAvailable: validMarketValue !== null, entitlement: { state: entitlement.state, headline: entitlement.headline, deadline: entitlement.deadline, ruleMonitored: Boolean(asset.rule) } };
  }).filter(x => BigInt(x.amountRaw) > 0n);
  const exposure = (dimension: "issuer" | "underlying") => [...new Set(holdings.map(holding => byMint(holding.mint)![dimension]))].map(name => {
    const matching = holdings.filter(holding => byMint(holding.mint)![dimension] === name);
    const quoted = matching.flatMap(holding => holding.referenceValueUsd === null ? [] : [holding.referenceValueUsd]);
    return { name, holdingCount: matching.length, quotedHoldingCount: quoted.length, referenceValueUsd: quoted.length ? sumUsd(quoted) : null };
  });
  const unrecognized = [...chain.balances.entries()].filter(([mint, account]) => account.raw > 0n && !byMint(mint)).length;
  const pricedCount = holdings.filter(holding => holding.quoteAvailable).length;
  const chainObservationStatus = !chain.available ? "unavailable" : chain.complete ? "complete" : "partial";
  const valuationStatus = cgResult.status === "rejected" || pricedCount === 0 ? "unavailable" : pricedCount === holdings.length && cg.complete ? "complete" : "partial";
  const unsupportedOnly = chain.available && holdings.length === 0 && unrecognized > 0;
  return { address, holdings, exposureByIssuer: exposure("issuer"), exposureByUnderlying: exposure("underlying"), unrecognizedMintCount: chain.available ? unrecognized : null, observedAt: chain.available ? new Date().toISOString() : null, chainObservationStatus, walletStatus: !chain.available ? "observation_unavailable" : !chain.complete ? "partial_observation" : unsupportedOnly ? "unsupported_assets_only" : holdings.length ? "supported_holdings_observed" : "no_supported_holdings_observed", valuationStatus, unpricedHoldingCount: holdings.length - pricedCount, marketUpdatedAt: cg.sourceUpdatedAt, marketCoverage: valuationStatus, marketProviderCoverage: cgResult.status === "rejected" ? "unavailable" : cg.complete ? "complete" : "partial", marketSource: "CoinGecko", balanceSource: "Solana mainnet RPC", note: !chain.available ? "Solana account observations are unavailable. No empty-wallet conclusion can be made." : !chain.complete ? "Only some Solana token programs responded. Displayed supported holdings are partial." : cgResult.status === "rejected" ? "CoinGecko market data is unavailable. Solana balances and reviewed rights remain available; no reference values are shown." : valuationStatus === "partial" ? "Partial reference market value is shown for priced holdings only. Unpriced holdings are excluded." : "Reference market values are not executable proceeds or legal claim values." };
}
