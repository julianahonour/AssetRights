import Link from "next/link";
import { assets, evidence } from "@/lib/registry";
import { currentAssessment } from "@/lib/reviewed-assessments";
import { persistentEventsForAsset, persistentVersionsForAsset } from "@/lib/persistent-events";
import { WatchlistPanel } from "@/components/watchlist";
import { NotificationsPanel } from "@/components/notifications";

const assetId = "tessera-spacex-tokenized-share";
export const dynamic = "force-dynamic";
export default async function MonitorPage() {
  const terms = evidence.find(source => source.id === "tessera-terms")!;
  const asset = assets.find(item => item.id === assetId)!;
  const current = await currentAssessment(asset);
  const assessment = current.assessment;
  const facts = current.eventEvidence;
  const factStatus = (value: "verified" | "not_verified" | "conflicting" | undefined) => value === "verified" ? "Verified by reviewed evidence" : value === "conflicting" ? "Conflicting evidence" : "Not independently verified";
  const steps = [
    ["01", "Issuer fully divests the relevant private equity investment", factStatus(facts?.divestment)],
    ["02", "Issuer receives the liquidity proceeds in full", factStatus(facts?.proceedsReceived)],
    ["03", "Tessera announces the Redemption Start Date", facts?.announcedStart ? `Reviewed start ${facts.announcedStart}` : "No official date established"],
    ["04", "A 90-day holder burn and claim window begins", assessment.state === "window_open" ? "Verified open window" : "Not open or verified"]
  ];
  const events = await persistentEventsForAsset(assetId);
  const version = (await persistentVersionsForAsset(assetId))[0];
  return <main className="workspace wrap">
    <div className="page-header"><div className="kicker">ENTITLEMENT MONITOR / SOURCE-DERIVED RULE</div><h1>Conditions before action.</h1><p>Tessera&apos;s terms describe a holder-initiated burn and claim. AssetRights evaluates each prerequisite separately and only shows an action window when its start is verified.</p></div>
    <div className="detail-grid"><div>
      <section className="card"><h2>Tessera liquidity event rule</h2><div className="monitor-steps">{steps.map(([number, title, status]) => <div key={number}><span>{number}</span><div><strong>{title}</strong><small>{status}</small></div></div>)}</div><div className="notice" style={{ marginTop: 22 }}><strong>Current assessment: {assessment.headline}.</strong> {assessment.deadline ? `Verified deadline: ${assessment.deadline}.` : "No deadline or open redemption has been verified."} An underlying company event alone does not satisfy the issuer-specific conditions.</div></section>
      <section className="card"><h2>Reviewed event timeline</h2>{events.map(event => {
        const source = evidence.find(item => item.id === event.evidenceIds[0]);
        return <article className="timeline-event" key={event.id}><small>{event.sourcePublishedAt} · {event.reviewStatus.replaceAll("_", " ")} · {event.conditionEffect.replaceAll("_", " ")}</small><h3>{event.title}</h3><p>{event.summary}</p>{source && <a className="text-link" href={source.url} target="_blank" rel="noreferrer">Read {source.organization} source ↗</a>}</article>;
      })}<p className="caption">These issuer statements are historical; the current assessment above is evaluated separately.</p></section>
      <section className="card"><h2>Assessment history</h2><p><strong>{version.version}</strong> · recorded {version.assessedAt.slice(0, 10)}</p><p>{version.note}</p><p className="caption">State: {version.state.replaceAll("_", " ")}. {version.deadline ? `Deadline: ${version.deadline}.` : "No deadline verified in this version."}</p><Link className="text-link" href="/evidence">Inspect the complete evidence trace ↗</Link></section>
      <section className="card"><h2>Watchlist and monitoring</h2><WatchlistPanel/><p className="caption">Watched assets receive in-app notices for newly reviewed source events. Source changes are checked daily and reviewed before any entitlement conclusion is published.</p><Link className="text-link" href="/assets">Explore assets ↗</Link></section>
      <section className="card"><h2>In-app notices</h2><NotificationsPanel/></section>
    </div><aside><section className="card"><h2>Source trace</h2><p><strong>1. Binding condition</strong><br/>{terms.title}, {terms.section}</p><p><strong>2. Applicable asset</strong><br/>T-SpaceX exact Solana mint confirmed against Tessera&apos;s on-chain programs document.</p><p><strong>3. Event evidence</strong><br/>{events[0]?.title ?? "No reviewed event identified."} Open the dated issuer statement before relying on this assessment.</p><p><strong>4. Result</strong><br/>{assessment.action ?? "No current holder action identified."} {assessment.deadline ? `Verified deadline: ${assessment.deadline}.` : "No verified deadline."}</p><a className="text-link" href={terms.url} target="_blank" rel="noreferrer">Read issuer terms ↗</a></section></aside></div>
  </main>;
}
