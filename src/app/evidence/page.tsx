import Link from "next/link";
import { assets, evidence } from "@/lib/registry";
import { persistentEventsForAsset, persistentVersionsForAsset } from "@/lib/persistent-events";
import { currentAssessment } from "@/lib/reviewed-assessments";
import { recentSourceVersions } from "@/lib/document-history";

export const dynamic = "force-dynamic";
export default async function EvidencePage() {
  const sourceVersions = await recentSourceVersions();
  const tessera = assets.find(asset => asset.id === "tessera-spacex-tokenized-share")!;
  const [events, versions, current] = await Promise.all([persistentEventsForAsset(tessera.id), persistentVersionsForAsset(tessera.id), currentAssessment(tessera)]);
  const version = versions[0];
  const terms = evidence.find(source => source.id === "tessera-terms")!;
  const mintSource = evidence.find(source => source.id === "tessera-mints")!;
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">EVIDENCE CENTER / SOURCE REGISTER</div><h1>Every finding has a trail.</h1><p>Research, issuer terms, blockchain observations and market context have different authority. Open the original source before relying on an assessment.</p></div>
    <section className="evidence-ledger" aria-label="Research and issuer source register"><div className="ledger-heading"><span>REGISTER / {evidence.length} SOURCES</span><span>PUBLICATION / ACCESS / SCOPE</span></div>{evidence.map((source,index) => <article className="ledger-entry" key={source.id}>
      <span className="ledger-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
      <div className="ledger-main"><span className="kicker">{source.organization}</span><h2>{source.title}</h2><p>{source.interpretation}</p><a className="text-link" href={source.url} target="_blank" rel="noreferrer">Open original source ↗</a></div>
      <div className="ledger-meta"><dl><div><dt>Published</dt><dd>{source.published || "Not stated"}</dd></div><div><dt>Accessed</dt><dd>{source.accessed}</dd></div><div><dt>Section</dt><dd>{source.section}</dd></div><div><dt>Scope</dt><dd>{source.scope}</dd></div></dl>{source.limitation && <p><strong>Evidence limit</strong><br/>{source.limitation}</p>}</div>
    </article>)}</section>
    <section className="card" style={{ marginTop: 24 }} aria-labelledby="source-versions">
      <div className="kicker">DOCUMENT MONITOR / VERSION HISTORY</div><h2 id="source-versions">Issuer source observations</h2>
      <p>Automated checks record source changes for review. A changed page does not establish a new investor right or holder action.</p>
      {sourceVersions.length ? <div className="source-versions">{sourceVersions.map(version => <article className="timeline-event" key={version.id}>
        <small>{version.retrievedAt.slice(0, 16).replace("T", " ")} UTC · {version.reviewStatus.replaceAll("_", " ")}</small>
        <h3>{version.sourceTitle}</h3><p className="mono">SHA-256 {version.hash.slice(0, 16)}…</p>
        {version.currentExcerpt && <details><summary>Inspect detected text change</summary>{version.previousExcerpt && <p><strong>Previous:</strong> {version.previousExcerpt}</p>}<p><strong>Current:</strong> {version.currentExcerpt}</p><p className="caption">Automated excerpts may include formatting changes and require source review.</p></details>}
        <a className="text-link" href={version.sourceUrl} target="_blank" rel="noreferrer">Open original issuer source ↗</a>
      </article>)}</div> : <p className="notice">Document version history is unavailable. Reviewed rights and source links remain accessible above.</p>}
    </section>
    <section className="card" style={{ marginTop: 24 }} aria-labelledby="assessment-trace">
      <div className="kicker">ASSESSMENT TRACE / T-SPACEX</div><h2 id="assessment-trace">From document to finding</h2>
      <ol className="trace-list">
        <li><strong>Binding condition.</strong> <a href={terms.url} target="_blank" rel="noreferrer">Tessera Terms §2.2 ↗</a> require full divestment, receipt of proceeds, and an announced start before a holder burn and claim window.</li>
        <li><strong>Exact asset.</strong> <a href={mintSource.url} target="_blank" rel="noreferrer">Tessera&apos;s mint list ↗</a> identifies <span className="mono">{tessera.mint}</span>. <Link href={`/assets/${tessera.id}`}>Inspect the finalized Solana mint observation and CoinGecko market context ↗</Link></li>
        <li><strong>Reviewed events.</strong> {events.map((event, index) => <span key={event.id}>{index > 0 ? " " : ""}<a href={evidence.find(source => source.id === event.evidenceIds[0])?.url} target="_blank" rel="noreferrer">{event.sourcePublishedAt} issuer statement ↗</a>{index < events.length - 1 ? ";" : "."}</span>)} Each event is evaluated against the applicable conditions; a statement alone does not open redemption.</li>
        <li><strong>Assessment.</strong> Version {current.version ?? version.version}, current state: {current.assessment.headline.toLowerCase()}. {current.assessment.deadline ? `Verified deadline ${current.assessment.deadline}.` : "No deadline verified."} <Link href="/monitor">Inspect conditions ↗</Link></li>
        <li><strong>Wallet connection.</strong> <Link href="/wallet">Check a public wallet ↗</Link> to see whether this exact mint is held. An asset event alone does not establish a particular holder&apos;s eligibility.</li>
      </ol>
      <p className="caption">Issuer statements, finalized Solana observations and CoinGecko market data answer different questions. Market price and mint controls do not establish contractual rights.</p>
      <div className="row-actions"><Link href={`/api/v1/assets/${tessera.mint}/events`}>Download event records ↗</Link><Link href={`/api/v1/assets/${tessera.mint}/versions`}>Download assessment versions ↗</Link></div>
    </section>
  </main>;
}
