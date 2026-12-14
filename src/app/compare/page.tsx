import Link from "next/link";
import { assets } from "@/lib/registry";
import { marketForMint } from "@/lib/providers";

export const dynamic = "force-dynamic";
const pair = assets.filter(asset => asset.underlying === "SpaceX");
const usd = (value: string | null | undefined) =>
  value && Number.isFinite(Number(value))
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(Number(value))
    : "Unavailable";

export default async function ComparePage() {
  const markets = await Promise.allSettled(pair.map(asset => marketForMint(asset.mint)));
  const rows = [
    ["Issuer", ...pair.map(asset => asset.issuer)],
    ["Legal issuer", ...pair.map(asset => asset.legalIssuer ?? "Issuer structure requires review")],
    ["Instrument", ...pair.map(asset => asset.instrument)],
    ["Direct ownership", ...pair.map(asset => asset.directOwnership)],
    ["Voting", ...pair.map(asset => asset.voting)],
    ["Distributions", ...pair.map(asset => asset.distributions)],
    ["Holder exit", ...pair.map(asset => asset.redemption)],
    ["Eligibility and restrictions", ...pair.map(asset => asset.restrictions)],
    ["Identity", ...pair.map(asset => asset.identity === "verified" ? "Issuer mint verified" : "Issuer mint reference pending")],
    ["CoinGecko reference price", ...markets.map(result => result.status === "fulfilled" ? usd(result.value.priceUsd) : "Unavailable")],
    ["Indexed pool reserve", ...markets.map(result => result.status === "fulfilled" ? usd(result.value.liquidityUsd) : "Unavailable")]
  ];
  return <main className="workspace wrap">
    <div className="page-header">
      <div className="kicker">RIGHTSGATE / CROSS-ISSUER</div>
      <h1>Same underlying asset. Different investor rights.</h1>
      <p>These SpaceX representations differ in instrument structure and holder action. Their token prices are not normalized to equivalent legal claims.</p>
    </div>
    <div className="table-wrap">
      <table className="rights-table">
        <thead><tr><th>Condition</th>{pair.map(asset => <th key={asset.id}><Link href={`/assets/${asset.id}`}>{asset.name} ↗</Link></th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row[0]}>{row.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p className="caption">CoinGecko market data was retrieved when this page loaded. Its underlying observation timestamp is unavailable; pool reserve is not guaranteed exit liquidity. No arbitrage, premium, or discount is inferred. Rights evidence: <a href="https://terms.tessera.pe/" target="_blank" rel="noreferrer">Tessera Terms §2.2 ↗</a> and the <a href="https://prestocks.com/spacex" target="_blank" rel="noreferrer">PreStocks issuer page ↗</a>. Both mints match issuer-controlled references and Solana RPC.</p>
  </main>;
}
