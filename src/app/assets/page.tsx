import Link from "next/link";
import { assets } from "@/lib/registry";
import { coverageCounts, discoverSolanaAssets, type DiscoveredAsset } from "@/lib/discovery";

export const dynamic = "force-dynamic";
type Params = { q?: string; issuer?: string; status?: string; page?: string; browse?: string };
const perPage = 20;

export default async function AssetsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100).toLowerCase();
  const issuer = (params.issuer ?? "").slice(0, 100);
  const status = params.status === "reviewed" || params.status === "issuer-pending" || params.status === "discovered" ? params.status : "";
  const browse = params.browse === "all" || Boolean(query || issuer || status);
  const page = Math.min(100, Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1));
  let inventory: Awaited<ReturnType<typeof discoverSolanaAssets>> | null = null;
  let unavailable = false;
  try { inventory = await discoverSolanaAssets(); }
  catch { unavailable = true; }
  const counts = inventory ? coverageCounts(inventory) : null;
  const reviewedRows: DiscoveredAsset[] = assets.map(asset => ({ coinId: asset.id, name: asset.name, symbol: asset.symbol, issuer: asset.issuer, issuerId: asset.issuer, mint: asset.mint, sourceUpdatedAt: null, reviewedAssetId: asset.id, issuerConfirmed: asset.identity === "verified" }));
  const catalog = inventory?.assets ?? reviewedRows;
  const rows = (browse ? catalog : reviewedRows).filter(item => {
    const match = !query || [item.name, item.symbol, item.issuer, item.mint, item.coinId].some(value => value.toLowerCase().includes(query));
    const issuerMatch = !issuer || item.issuerId === issuer;
    const statusMatch = !status || status === "reviewed" && Boolean(item.reviewedAssetId) || status === "issuer-pending" && Boolean(item.reviewedAssetId && !item.issuerConfirmed) || status === "discovered" && !item.reviewedAssetId;
    return match && issuerMatch && statusMatch;
  }).sort((a, b) => Number(Boolean(b.reviewedAssetId)) - Number(Boolean(a.reviewedAssetId)) || a.name.localeCompare(b.name));
  const shown = rows.slice((page - 1) * perPage, page * perPage);
  const issuers = [...new Map(catalog.map(item => [item.issuerId, item.issuer])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const linkFor = (nextPage: number) => {
    const values = new URLSearchParams();
    if (query) values.set("q", query);
    if (issuer) values.set("issuer", issuer);
    if (status) values.set("status", status);
    values.set("browse", "all");
    values.set("page", String(nextPage));
    return `/assets?${values}`;
  };
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">ASSET EXPLORER / SOLANA</div><h1>Start with the exact asset.</h1><p>Explore CoinGecko-listed Solana representations. Reviewed rights appear only where issuer evidence has been linked to the exact mint.</p></div>
    <div className="coverage-strip"><div><strong>{counts?.discovered.toLocaleString() ?? "—"}</strong><small>CoinGecko-listed Solana mints</small></div><div><strong>{assets.length}</strong><small>Curated exact-mint entries</small></div><div><strong>{assets.filter(asset => asset.identity === "verified").length}</strong><small>Issuer-confirmed mints</small></div></div>
    {unavailable && <div className="notice" role="status">CoinGecko discovery is unavailable. Showing the reviewed AssetRights registry.</div>}
    {inventory && !counts?.complete && <div className="notice" role="status">Discovery is partial: {inventory.completedIssuers} of {inventory.issuerCount} issuer records completed. Counts may be incomplete.</div>}
    <form className="explorer-filters" method="get" action="/assets">
      <label>Search name, symbol, issuer or exact mint<input name="q" type="search" defaultValue={params.q ?? ""} maxLength={100} placeholder="Search OpenAI, xStocks or a Solana mint"/></label>
      <label>Issuer<select name="issuer" defaultValue={issuer}><option value="">All issuers</option>{issuers.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Coverage<select name="status" defaultValue={status}><option value="">All states</option><option value="reviewed">Curated entry</option><option value="issuer-pending">Issuer confirmation pending</option><option value="discovered">Discovery only</option></select></label>
      <input type="hidden" name="browse" value="all"/><button className="button primary" type="submit">Explore assets</button>
    </form>
    {!browse && <p className="caption">Showing reviewed assets first. <Link href="/assets?browse=all">Browse all CoinGecko-listed Solana mints ↗</Link></p>}
    <div className="asset-list">{shown.length ? shown.map(item => <div className="asset-row" key={`${item.coinId}:${item.mint}`}><div>{item.reviewedAssetId ? <Link href={`/assets/${item.reviewedAssetId}`}><strong>{item.name} ↗</strong></Link> : <strong>{item.name}</strong>}<small>{item.symbol} · {item.issuer}</small></div><span className="mono">{item.mint.slice(0, 8)}…{item.mint.slice(-7)}</span><span className={`status ${item.issuerConfirmed ? "" : "partial"}`}>{item.issuerConfirmed ? "Issuer mint confirmed" : item.reviewedAssetId ? "Profile partial; issuer mint pending" : "Discovery only; rights pending"}</span></div>) : <div className="empty">No asset matches these filters. Similar symbols do not inherit another asset&apos;s rights.</div>}</div>
    {rows.length > perPage && <nav className="row-actions" aria-label="Asset results pages">{page > 1 && <Link href={linkFor(page - 1)}>← Previous</Link>}<span>Page {page} of {Math.ceil(rows.length / perPage)}</span>{page * perPage < rows.length && <Link href={linkFor(page + 1)}>Next →</Link>}</nav>}
    <p className="caption">{rows.length.toLocaleString()} matching records. Source: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">CoinGecko API ↗</a>. Discovery means CoinGecko lists a Solana address; it does not establish issuer authorization, Solana account state, legal rights or a current market quote. Catalogue checked {inventory?.checkedAt.slice(0, 16).replace("T", " ") ?? "unavailable"} UTC. {inventory?.duplicateMints ? `${inventory.duplicateMints} duplicate mint mappings require review.` : ""}</p>
  </main>;
}
