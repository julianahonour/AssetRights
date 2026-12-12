import Link from "next/link";
import { assets, evidence } from "@/lib/registry";
import { assessmentVersionsForAsset, eventsForAsset } from "@/lib/events";

export default function EvidencePage() {
  const tessera = assets.find(asset => asset.id === "tessera-spacex-tokenized-share")!;
  const events = eventsForAsset(tessera.id);
  const version = assessmentVersionsForAsset(tessera.id)[0];
  const terms = evidence.find(source => source.id === "tessera-terms")!;
  const mintSource = evidence.find(source => source.id === "tessera-mints")!;
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">EVIDENCE CENTER / SOURCE REGISTER</div><h1>Every finding has a trail.</h1><p>Research, issuer terms, blockchain observations and market context have different authority. Open the original source before relying on an assessment.</p></div>
    <div className="evidence-grid">{evidence.map(source => <article className="evidence-card" key={source.id}>
      <small>{source.organization.toUpperCase()} · {source.published || "DATE NOT STATED"}</small>
      <h2>{source.title}</h2><p>{source.interpretation}</p>
      <p><strong>Scope:</strong> {source.scope}<br/><strong>Section:</strong> {source.section}<br/><strong>Accessed:</strong> {source.accessed}</p>
      {source.limitation && <p><strong>Limit:</strong> {source.limitation}</p>}
      <a href={source.url} target="_blank" rel="noreferrer">Open original source ↗</a>
    </article>)}</div>
    <section className="card" style={{ marginTop: 24 }} aria-labelledby="assessment-trace">
      <div className="kicker">ASSESSMENT TRACE / T-SPACEX</div><h2 id="assessment-trace">From document to finding</h2>
      <ol className="trace-list">
        <li><strong>Binding condition.</strong> <a href={terms.url} target="_blank" rel="noreferrer">Tessera Terms §2.2 ↗</a> require full divestment, receipt of proceeds, and an announced start before a holder burn and claim window.</li>
        <li><strong>Exact asset.</strong> <a href={mintSource.url} target="_blank" rel="noreferrer">Tessera&apos;s mint list ↗</a> identifies <span className="mono">{tessera.mint}</span>. <Link href={`/assets/${tessera.id}`}>Inspect the finalized Solana mint observation and CoinGecko market context ↗</Link></li>
        <li><strong>Reviewed events.</strong> {events.map((event, index) => <span key={event.id}>{index > 0 ? " " : ""}<a href={evidence.find(source => source.id === event.evidenceIds[0])?.url} target="_blank" rel="noreferrer">{event.sourcePublishedAt} issuer statement ↗</a>{index < events.length - 1 ? ";" : "."}</span>)} Neither event establishes a current start or full receipt of proceeds.</li>
        <li><strong>Assessment.</strong> Version {version.version}, recorded {version.assessedAt}: {version.headline.toLowerCase()}. No action or deadline is verified. <Link href="/monitor">Inspect conditions ↗</Link></li>
        <li><strong>Wallet connection.</strong> <Link href="/wallet">Check a public wallet ↗</Link> to see whether this exact mint is held. An asset event alone does not establish a particular holder&apos;s eligibility.</li>
      </ol>
      <p className="caption">Issuer statements, finalized Solana observations and CoinGecko market data answer different questions. Market price and mint controls do not establish contractual rights.</p>
      <div className="row-actions"><Link href={`/api/v1/assets/${tessera.mint}/events`}>Download event records ↗</Link><Link href={`/api/v1/assets/${tessera.mint}/versions`}>Download assessment versions ↗</Link></div>
    </section>
  </main>;
}
