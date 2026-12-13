"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Asset, Evidence } from "@/lib/registry";

gsap.registerPlugin(ScrollTrigger);

type Pair = { prestocks: Asset; tessera: Asset; sources: Evidence[] };
const short = (mint: string) => `${mint.slice(0, 7)}…${mint.slice(-6)}`;

export function IdentityGraph({ prestocks, tessera, sources }: Pair) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Asset>(tessera);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = ref.current.querySelectorAll(".graph-lines path");
    const animation = gsap.fromTo(paths, { strokeDasharray: 400, strokeDashoffset: 400 }, { strokeDashoffset: 0, ease: "none", stagger: 0.08, scrollTrigger: { trigger: ref.current, start: "top 90%", end: "bottom 25%", scrub: 1 } });
    return () => { animation.scrollTrigger?.kill(); animation.kill(); };
  }, []);
  const source = sources.find(item => item.id === (active.issuer === "Tessera" ? "tessera-terms" : "prestocks-page"));
  return <div className="identity-graph" ref={ref} aria-label="Two verified SpaceX token representations with different issuer rights">
    <div className="graph-heading"><span>UNDERLYING REFERENCE</span><strong>SpaceX</strong><small>One company · two reviewed instruments</small></div>
    <svg className="graph-lines" viewBox="0 0 620 210" preserveAspectRatio="none" aria-hidden="true"><path d="M310 0 V58 Q310 80 145 80 Q80 80 80 130 V210"/><path d="M310 58 Q310 80 475 80 Q540 80 540 130 V210"/></svg>
    <div className="graph-options">{[prestocks,tessera].map(asset => <button key={asset.id} type="button" className={`graph-token ${active.id === asset.id ? "selected" : ""}`} onClick={() => setActive(asset)} aria-pressed={active.id === asset.id}><span className="graph-token-top">{asset.issuer} / SOLANA</span><strong>{asset.name}</strong><code>{short(asset.mint)}</code><small>{asset.instrument}</small></button>)}</div>
    <div className="graph-inspector" aria-live="polite"><div><span>SELECTED REPRESENTATION</span><strong>{active.symbol}</strong></div><dl><div><dt>Direct ownership</dt><dd>{active.directOwnership === "no" ? "No" : active.directOwnership}</dd></div><div><dt>Voting rights</dt><dd>{active.voting === "no" ? "No" : active.voting}</dd></div><div><dt>Holder redemption</dt><dd>{active.redemption}</dd></div></dl><div className="graph-inspector-foot"><a href={source?.url} target="_blank" rel="noreferrer">{source?.organization} · {source?.section} ↗</a><Link href={`/assets/${active.id}`}>Full assessment ↗</Link></div></div>
  </div>;
}

const journey = [
  { title: "Discover", detail: "Search by underlying, issuer, symbol or exact mint.", datum: "SpaceX / two verified issuer representations" },
  { title: "Resolve", detail: "Match the exact Solana address before applying a rights profile.", datum: "Issuer mint reference + finalized Solana state" },
  { title: "Disclose", detail: "RightsGate shows ownership, restrictions and conditions before purchase.", datum: "Instrument rights + source clauses" },
  { title: "Match holdings", detail: "A public wallet read connects supported mints to reviewed instruments.", datum: "Read-only account balances" },
  { title: "Evaluate", detail: "Reviewed events are tested against the applicable contractual condition.", datum: "Tessera §2.2 / conditions unresolved" },
  { title: "Trace", detail: "The conclusion links back to documents, blockchain state and market context.", datum: "Evidence references + assessment version" }
];

export function InvestorJourney() {
  const ref = useRef<HTMLElement>(null);
  const [step,setStep] = useState(0);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 780) return;
    const trigger = ScrollTrigger.create({ trigger: ref.current, start: "top top+=80", end: "bottom bottom", onUpdate: self => setStep(Math.min(journey.length - 1, Math.floor(self.progress * journey.length))) });
    return () => trigger.kill();
  }, []);
  return <section className="journey-section" ref={ref} aria-labelledby="journey-title"><div className="journey-sticky wrap"><div className="journey-story"><p className="story-index">ASSET → RIGHT → ACTION</p><h2 id="journey-title">From a token address to an answer you can inspect.</h2><p>Each step adds a different kind of evidence. The assessment changes only when a reviewed condition is satisfied.</p><div className="journey-progress" aria-hidden="true"><span style={{ width: `${(step + 1) / journey.length * 100}%` }}/></div><ol>{journey.map((item,i)=><li key={item.title} className={i===step?"active":""}><button type="button" onClick={() => setStep(i)} aria-current={i===step?"step":undefined}><span>{String(i+1).padStart(2,"0")}</span>{item.title}</button></li>)}</ol></div><div className="journey-display"><div className="journey-display-head"><span>ASSETRIGHTS / INTELLIGENCE TRACE</span><span>{String(step+1).padStart(2,"0")} / 06</span></div><div className="journey-rings" aria-hidden="true"><span className="ring-one"/><span className="ring-two"/><span className="ring-core">AR</span></div><div className="journey-readout" key={step}><small>NOW RESOLVING</small><h3>{journey[step].title}</h3><p>{journey[step].detail}</p><div>{journey[step].datum}</div></div></div></div><div className="journey-scroll-space" aria-hidden="true"/></section>;
}
