import Link from "next/link";
import { evidence } from "@/lib/registry";
import { assessmentVersionsForAsset, eventsForAsset } from "@/lib/events";
import { WatchlistPanel } from "@/components/watchlist";

const assetId = "tessera-spacex-tokenized-share";
const steps = [
  ["01", "Issuer fully divests the relevant private equity investment", "Not independently verified"],
  ["02", "Issuer receives the liquidity proceeds in full", "Not independently verified"],
  ["03", "Tessera announces the Redemption Start Date", "No official date established"],
  ["04", "A 90-day holder burn and claim window begins", "Not open or verified"]
];

export default function MonitorPage() {
  const terms = evidence.find(source => source.id === "tessera-terms")!;
  const events = eventsForAsset(assetId);
  const version = assessmentVersionsForAsset(assetId)[0];
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">ENTITLEMENT MONITOR / SOURCE-DERIVED RULE</div><h1>Conditions before action.</h1><p>Tessera&apos;s terms describe a holder-initiated burn and claim. AssetRights evaluates each prerequisite separately and only shows an action window when its start is verified.</p></div>
    <div className="detail-grid"><div>
      <section className="card"><h2>Tessera liquidity event rule</h2><div className="monitor-steps">{steps.map(([number, title, status]) => <div key={number}><span>{number}</span><div><strong>{title}</strong><small>{status}</small></div></div>)}</div><div className="notice" style={{ marginTop: 22 }}><strong>Current assessment: conditions unresolved.</strong> No deadline or open redemption has been verified. An underlying company event alone does not satisfy the issuer-specific conditions.</div></section>
      <section className="card"><h2>Reviewed event timeline</h2>{events.map(event => {
        const source = evidence.find(item => item.id === event.evidenceIds[0]);
        return <article className="timeline-event" key={event.id}><small>{event.sourcePublishedAt} · {event.reviewStatus.replaceAll("_", " ")} · context only</small><h3>{event.title}</h3><p>{event.summary}</p>{source && <a className="text-link" href={source.url} target="_blank" rel="noreferrer">Read {source.organization} source ↗</a>}</article>;
      })}<p className="caption">These statements are historical. Current status after 2 December 2026 is unresolved.</p></section>
      <section className="card"><h2>Assessment history</h2><p><strong>{version.version}</strong> · recorded {version.assessedAt}</p><p>{version.note}</p><p className="caption">State: {version.state.replaceAll("_", " ")}. Deadline: none verified.</p><Link className="text-link" href="/evidence">Inspect the complete evidence trace ↗</Link></section>
      <section className="card"><h2>Watchlist and monitoring</h2><WatchlistPanel/><p className="caption">This watchlist is stored only in this browser. Daily issuer terms and blog index checks run in GitHub Actions and flag changes for review. This watchlist does not subscribe you to alerts.</p><Link className="text-link" href="/assets">Explore affected assets ↗</Link></section>
    </div><aside><section className="card"><h2>Source trace</h2><p><strong>1. Binding condition</strong><br/>{terms.title}, {terms.section}</p><p><strong>2. Applicable asset</strong><br/>T-SpaceX exact Solana mint confirmed against Tessera&apos;s on-chain programs document.</p><p><strong>3. Event evidence</strong><br/>Historical divestment progress statements; no qualifying completed event or official start date verified.</p><p><strong>4. Result</strong><br/>No current holder action or deadline shown.</p><a className="text-link" href={terms.url} target="_blank" rel="noreferrer">Read issuer terms ↗</a></section></aside></div>
  </main>;
}
