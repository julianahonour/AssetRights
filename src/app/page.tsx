import Link from "next/link";
import { assets, evidence } from "@/lib/registry";
import { currentAssessment } from "@/lib/reviewed-assessments";
import { CinematicInstrument } from "@/components/cinematic-story";
import { EvidenceTransformation } from "@/components/evidence-transformation";
import { MarketIntelligenceTicker } from "@/components/market-intelligence-ticker";

const tessera = assets.find(a => a.id === "tessera-spacex-tokenized-share")!;
const sec = evidence.find(e => e.id === "sec-2026")!;
const csa = evidence.find(e => e.id === "csa-2026")!;
const terms = evidence.find(e => e.id === "tessera-terms")!;

export const dynamic = "force-dynamic";
export default async function Home() {
  const current = await currentAssessment(tessera);
  const assessment = current.assessment;
  const event = current.eventEvidence;
  return <main className="landing-cinematic">
    <section className="cinematic-hero"><div className="hero-atmosphere" aria-hidden="true"/><div className="cinematic-hero-content"><div className="hero-copy-cinematic"><p className="hero-context">Investor rights intelligence for tokenized assets</p><h1>Same underlying asset.<br/><em>Different investor rights.</em></h1><p>AssetRights reveals the ownership rights, redemption conditions and restrictions behind tokenized assets, and helps investors identify when their holdings may require action.</p><div className="hero-actions"><Link className="cinematic-button" href="/assets">Explore asset rights <span aria-hidden="true">↗</span></Link><Link className="cinematic-link" href="/wallet">Check a wallet ↗</Link></div><div className="hero-sponsors">Powered by <strong>CoinGecko</strong> market intelligence <span aria-hidden="true">/</span> <strong>Solana</strong> account verification</div></div><div className="hero-art"><div className="hero-art-frame"><div className="hero-art-glint"/><div className="hero-art-label label-top"><span>01 / EXACT INSTRUMENT</span><strong>{tessera.symbol}</strong><small>{tessera.mint.slice(0, 8)}…{tessera.mint.slice(-7)}</small></div><div className="hero-art-label label-bottom"><span>02 / HOLDER CONDITION</span><strong>{assessment.state === "window_open" ? "Action window open" : "Redemption unresolved"}</strong><small>{assessment.deadline ? `Verified deadline: ${assessment.deadline}` : "No verified deadline"}</small></div></div></div></div><div className="hero-bottom"><span>Issuer terms</span><span>Exact Solana mint</span><span>Reviewed conditions</span><MarketIntelligenceTicker mint={tessera.mint}/></div></section>

    <div className="intelligence-ticker" aria-label="AssetRights intelligence process"><div className="intelligence-ticker-track">{[0,1].map(copy => <div className="intelligence-ticker-group" key={copy} aria-hidden={copy === 1}><span>EXACT MINT IDENTITY</span><span>ISSUER RIGHTS</span><span>CONDITIONAL ENTITLEMENTS</span><span>VERIFIED EVENTS</span><span>AFFECTED HOLDINGS</span><span>EVIDENCE TRACE</span></div>)}</div></div>

    <section className="cinematic-research"><div className="cinematic-wrap research-layout"><div><h2>Exposure is not ownership.</h2><p>Tokenized instruments can reference the same company while giving holders different legal claims. The issuer structure and applicable terms establish the distinction.</p><Link href="/evidence">Explore the research foundation ↗</Link></div><div className="research-documents"><a href={sec.url} target="_blank" rel="noreferrer"><span>US SEC STAFF · 28 JAN 2026</span><strong>Different tokenized structures can confer different investor rights.</strong><small>{sec.title} · {sec.section} ↗</small></a><a href={csa.url} target="_blank" rel="noreferrer"><span>CANADIAN SECURITIES ADMINISTRATORS · 10 NOV 2026</span><strong>Tokenization alone does not change the rights a holder receives.</strong><small>{csa.title} · {csa.section} ↗</small></a></div></div></section>

    <CinematicInstrument asset={tessera} terms={terms} assessmentState={assessment.state} deadline={assessment.deadline}/>

    <EvidenceTransformation asset={tessera} terms={terms} eventSource={evidence.find(item => item.id === "tessera-spacex-dec2")!} assessment={assessment} version={current.version} divestment={event?.divestment ?? "not_verified"} proceeds={event?.proceedsReceived ?? "not_verified"} start={event?.announcedStart ?? null}/>

    <section className="visual-checkpoint-exits"><div className="cinematic-wrap"><h2>Know what you buy.<br/><i>Understand what you own.</i></h2><p>Continue into the working investor workspace.</p><div><Link href="/assets">Explore assets ↗</Link><Link href="/wallet">Check a wallet ↗</Link><Link href="/evidence">Inspect evidence ↗</Link><Link href="/developers">Developer API ↗</Link></div></div></section>
  </main>;
}
