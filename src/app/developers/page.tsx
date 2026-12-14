import type { Metadata } from "next";
import { assets } from "@/lib/registry";
import { RightsGateDisclosure } from "@/components/rights-gate-disclosure";

const mint = assets[0].mint;
export const metadata: Metadata = {
  title: "Integrate RightsGate by AssetRights",
  description: "Use the exact-mint AssetRights API and embeddable RightsGate Web Component to show evidence-backed disclosures in your financial application."
};

export default function DevelopersPage() {
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">RightsGate by AssetRights</div><h1>Integrate investor disclosures.</h1><p>Embed RightsGate in your purchase flow or use the public API to build your own disclosure UI. Both use the same AssetRights Engine, including reviewed issuer evidence, CoinGecko market context and Solana verification.</p></div>
    <div className="detail-grid"><div>
      <section className="card"><h2>Try a real assessment</h2><p>This request resolves an issuer-confirmed SpaceX PreStocks mint and returns rights, evidence, CoinGecko coverage metadata and Solana account state.</p><pre className="api-code">GET /api/v1/assets/{mint}</pre><div className="row-actions"><a href={`/api/v1/assets/${mint}`} target="_blank" rel="noreferrer">Run request ↗</a><a href="/api/v1/assets?q=SpaceX" target="_blank" rel="noreferrer">Search API ↗</a><a href="/api/v1/evidence" target="_blank" rel="noreferrer">Evidence API ↗</a><a href="/openapi.json" target="_blank" rel="noreferrer">OpenAPI spec ↗</a></div></section>
      <section className="card" id="embed-rightsgate"><h2>Embed RightsGate</h2><p>Load the script and pass the selected token’s exact Solana mint to the component. It calls the read-only disclosure API and renders rights, restrictions and supporting evidence inside your application.</p><pre className="api-code">{`<script defer src="https://assetrights.vercel.app/rightsgate-widget.js"></script>
<asset-rights-gate mint="${mint}"></asset-rights-gate>`}</pre><div className="row-actions"><a href="/rightsgate-integration-example.html">Try RightsGate ↗</a><a href="/#rightsgate">RightsGate product overview ↗</a><a href="/rightsgate-widget.js" target="_blank" rel="noreferrer">Inspect widget source ↗</a></div><p className="caption">The playground is a standalone sample application. It uses the public asset list and exact-mint assessment API; it does not import the AssetRights registry or private application state.</p></section>
      <section className="card"><h2>First-party React view</h2><p>The AssetRights application also uses a React disclosure component backed by the same exact-mint API.</p><RightsGateDisclosure mint={mint}/></section>
    </div><aside><section className="card"><h2>Endpoints</h2><ul className="source-list"><li><span className="mono">GET /api/v1/assets?q=</span><small>Reviewed asset search by name, issuer, underlying or mint</small></li><li><span className="mono">GET /api/v1/assets/{'{mint}'}</span><small>Exact rights assessment and evidence</small></li><li><span className="mono">GET /api/v1/wallet/{'{address}'}</span><small>Read-only supported wallet holdings</small></li><li><span className="mono">GET /api/v1/evidence</span><small>Public source register</small></li></ul><p className="caption">Unsupported mints return 404. Invalid wallet addresses return 400. Provider failures return unavailable states or 503.</p></section></aside></div>
  </main>;
}
