import Link from "next/link";
import { preload } from "react-dom";
import { BrandMark } from "@/components/brand-mark";
import { assets, evidence } from "@/lib/registry";
import { currentAssessment } from "@/lib/reviewed-assessments";
import { CinematicInstrument } from "@/components/cinematic-story";
import { EvidenceTransformation } from "@/components/evidence-transformation";
import { MarketIntelligenceTicker } from "@/components/market-intelligence-ticker";
import { CinematicComparison, InvestorChapters, IntelligenceCenter, RightsGateEmbed } from "@/components/cinematic-expanded";
import { CoverageCounters } from "@/components/coverage-counters";
import { persistentEventsForAsset } from "@/lib/persistent-events";

const tessera = assets.find(a => a.id === "tessera-spacex-tokenized-share")!;
const sec = evidence.find(e => e.id === "sec-2026")!;
const csa = evidence.find(e => e.id === "csa-2026")!;
const terms = evidence.find(e => e.id === "tessera-terms")!;
const prestocks = assets.find(a => a.id === "spacex-prestocks-2")!;
const prestocksSource = evidence.find(e => e.id === "prestocks-page")!;

export const dynamic = "force-dynamic";
export default async function Home() {
  preload("/visuals/instrument.webp", { as: "image", fetchPriority: "high" });
  const [current, historicalEvents] = await Promise.all([currentAssessment(tessera), persistentEventsForAsset(tessera.id)]);
  const assessment = current.assessment;
  const event = current.eventEvidence;
  return <main className="landing-cinematic">
    <section className="cinematic-hero"><div className="hero-atmosphere" aria-hidden="true"/><div className="cinematic-hero-content"><div className="hero-copy-cinematic"><h1>Know what <span>you buy.</span><br/> <em>Understand</em> <span>what you own.</span></h1><p>AssetRights connects tokenized assets with issuer terms, investor rights, redemption conditions and entitlement monitoring. Every finding leads back to evidence.</p><div className="hero-actions"><Link className="cinematic-button" href="/assets">Explore assets <span aria-hidden="true">↗</span></Link><Link className="cinematic-link" href="/wallet">Check a wallet ↗</Link></div><div className="hero-sponsors">Powered by <strong>CoinGecko</strong> market intelligence and <strong>Solana</strong> account verification.</div></div><div className="hero-art"><div className="hero-art-frame"><div className="hero-art-glint"/><div className="hero-art-label label-top"><span>01 / EXACT INSTRUMENT</span><strong>{tessera.symbol}</strong><small>{tessera.mint.slice(0, 8)}…{tessera.mint.slice(-7)}</small></div><div className="hero-art-label label-bottom"><span>02 / HOLDER CONDITION</span><strong>{assessment.state === "window_open" ? "Action window open" : "Redemption unresolved"}</strong><small>{assessment.deadline ? `Verified deadline: ${assessment.deadline}` : "No verified deadline"}</small></div></div></div></div><div className="hero-bottom"><span>Issuer terms</span><span>Exact Solana mint</span><span>Reviewed conditions</span><MarketIntelligenceTicker mint={tessera.mint}/></div></section>

    <div className="intelligence-ticker" aria-label="AssetRights intelligence process"><div className="intelligence-ticker-track">{[0,1].map(copy => <div className="intelligence-ticker-group" key={copy} aria-hidden={copy === 1}><span>EXACT MINT IDENTITY</span><span>ISSUER RIGHTS</span><span>CONDITIONAL ENTITLEMENTS</span><span>VERIFIED EVENTS</span><span>AFFECTED HOLDINGS</span><span>EVIDENCE TRACE</span></div>)}</div></div>

    <section className="cinematic-research"><div className="cinematic-wrap research-layout"><div><h2>Exposure is not ownership.</h2><p>Tokenized instruments can reference the same company while giving holders different legal claims. The issuer structure and applicable terms establish the distinction.</p><Link href="/evidence">Explore the research foundation ↗</Link></div><div className="research-documents"><a href={sec.url} target="_blank" rel="noreferrer"><span>US SEC STAFF · 28 JAN 2026</span><strong>Different tokenized structures can confer different investor rights.</strong><small>{sec.title} · {sec.section} ↗</small></a><a href={csa.url} target="_blank" rel="noreferrer"><span>CANADIAN SECURITIES ADMINISTRATORS · 10 NOV 2026</span><strong>Tokenization alone does not change the rights a holder receives.</strong><small>{csa.title} · {csa.section} ↗</small></a></div></div></section>

    <CinematicInstrument asset={tessera} terms={terms} assessmentState={assessment.state} deadline={assessment.deadline}/>

    <CinematicComparison instruments={[prestocks, tessera]} sources={[prestocksSource, terms]}/>

    <InvestorChapters asset={tessera} source={terms} assessmentHeadline={assessment.headline} assessmentDeadline={assessment.deadline}/>

    <EvidenceTransformation asset={tessera} terms={terms} eventSource={evidence.find(item => item.id === "tessera-spacex-dec2")!} assessment={assessment} version={current.version} divestment={event?.divestment ?? "not_verified"} proceeds={event?.proceedsReceived ?? "not_verified"} start={event?.announcedStart ?? null}/>

    <IntelligenceCenter/>

    <section className="cine-gate" aria-labelledby="cine-gate-title"><div className="cinematic-wrap"><div className="cine-gate-copy"><p className="cine-eyebrow">RIGHTSGATE / EXTERNAL INFRASTRUCTURE</p><h2 id="cine-gate-title">Disclosure, where the decision happens.</h2><p>RightsGate resolves an exact Solana mint and places its reviewed rights assessment inside an external purchase workflow. This working integration example uses the public AssetRights API and embeddable Web Component.</p><div className="cine-gate-flow" aria-label="RightsGate integration flow"><span>EXTERNAL APP</span><i/><span>EXACT MINT</span><i/><span>ASSETRIGHTS API</span><i/><span>DISCLOSURE + EVIDENCE</span></div><div className="cine-gate-actions"><Link href="/rightsgate-integration-example.html">Open the integration example ↗</Link><Link href="/developers">Read developer documentation ↗</Link></div><small>Illustrative pre-purchase flow. No wallet or exchange partnership, signature or trade is involved.</small></div><RightsGateEmbed choices={[{ name: `${prestocks.name} · ${prestocks.issuer}`, mint: prestocks.mint }, { name: `${tessera.name} · ${tessera.issuer}`, mint: tessera.mint }]}/></div></section>

    <section className="cine-coverage" aria-labelledby="cine-coverage-title"><div className="cinematic-wrap"><div><p className="cine-eyebrow">VERIFIED PRODUCT COVERAGE</p><h2 id="cine-coverage-title">Precision before scale.</h2><p>CoinGecko discovers a wider Solana RWA market. AssetRights publishes rights only for exact instruments with applicable evidence. The figures below describe current curated coverage, not customers or adoption.</p><Link href="/assets?browse=all">Explore the discovery catalogue ↗</Link></div><CoverageCounters assets={assets.length} evidence={evidence.length} events={historicalEvents.length}/></div></section>

    <section className="cine-activity" aria-labelledby="cine-activity-title"><div className="cinematic-wrap"><p className="cine-eyebrow">HISTORICAL EVIDENCE ACTIVITY</p><h2 id="cine-activity-title">A record behind each finding.</h2><p>Reviewed issuer developments and source records. Dates below describe the original evidence, not a live transaction feed.</p></div><div className="cine-activity-window"><div className="cine-activity-track">{[0, 1].map(copy => <div className="cine-activity-group" key={copy} aria-hidden={copy === 1}>{historicalEvents.map(item => { const source = evidence.find(e => e.id === item.evidenceIds[0]); return <a key={item.id} href={source?.url ?? "/evidence"} target="_blank" rel="noreferrer"><span>REVIEWED HISTORICAL EVENT · {item.happenedAt}</span><strong>{item.title}</strong><small>{source?.organization ?? "Issuer source"} · {item.conditionEffect === "context_only" ? "Context only; no condition satisfied" : item.conditionEffect}</small></a>; })}{[terms, prestocksSource, sec, csa].map(item => <a key={item.id} href={item.url} target="_blank" rel="noreferrer"><span>ORIGINAL SOURCE · {item.published ?? "DATE NOT STATED"}</span><strong>{item.title}</strong><small>{item.organization} · accessed {item.accessed}</small></a>)}</div>)}</div></div></section>

    <section className="cine-ecosystem"><div className="cinematic-wrap"><span>PRODUCTION TECHNOLOGY</span><div>CoinGecko <i/> Solana <i/> Neon PostgreSQL</div><small>Issuer and research organizations are evidence sources, not commercial partners or endorsers.</small></div></section>

    <section className="cinematic-closing" aria-labelledby="closing-title"><div className="cinematic-wrap"><BrandMark width={48} height={48}/><p className="cine-eyebrow">ASSET / RIGHTS / EVIDENCE</p><h2 id="closing-title">Know what you buy.<br/><i>Understand what you own.</i></h2><p>Inspect the exact instrument, the issuer's terms and the evidence behind every assessment.</p><div className="closing-actions"><Link className="cinematic-button" href="/assets">Explore asset rights ↗</Link><Link href="/wallet">Check a wallet ↗</Link><Link href="/evidence">Inspect evidence ↗</Link></div></div></section>
  </main>;
}
