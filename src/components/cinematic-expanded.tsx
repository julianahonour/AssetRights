"use client";

import Link from "next/link";
import { createElement, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Asset, Evidence } from "@/lib/registry";

gsap.registerPlugin(ScrollTrigger);

const shortMint = (mint: string) => `${mint.slice(0, 8)}…${mint.slice(-7)}`;

export function CinematicComparison({ instruments, sources }: { instruments: [Asset, Asset]; sources: [Evidence, Evidence] }) {
  const [selected, setSelected] = useState(0);
  const asset = instruments[selected];
  const source = sources[selected];
  return <section className="cine-comparison" aria-labelledby="comparison-title">
    <div className="cinematic-wrap">
      <div className="cine-comparison-heading"><div><p className="cine-eyebrow">ONE UNDERLYING / TWO INSTRUMENTS</p><h2 id="comparison-title">Same underlying asset.<br/> <i>Different investor rights.</i></h2></div><p>Two verified Solana mints reference SpaceX. Select either instrument to inspect what its issuer actually describes.</p></div>
      <div className="cine-comparison-stage">
        <div className="cine-origin"><span>UNDERLYING REFERENCE</span><strong>SpaceX</strong><small>Reference company · not direct share ownership</small></div>
        <svg className="cine-branch" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true"><path d="M500 0v42C500 95 218 75 218 180"/><path d="M500 42C500 95 782 75 782 180"/></svg>
        <div className="cine-instruments">{instruments.map((item, index) => <button className={`cine-instrument ${selected === index ? "is-selected" : ""}`} type="button" onClick={() => setSelected(index)} aria-pressed={selected === index} key={item.id}><span className="cine-instrument-head">{item.issuer} / SOLANA</span><strong>{item.symbol}</strong><code>{shortMint(item.mint)}</code><span className="cine-instrument-face">{item.instrument}</span><span className="cine-instrument-index">0{index + 1} / INSPECT RIGHTS ↗</span></button>)}</div>
      </div>
      <div className="cine-comparison-disclosure" aria-live="polite"><div><span className="cine-eyebrow">SELECTED STRUCTURE / {asset.issuer}</span><h3>{asset.name}</h3><p>{asset.instrument}</p></div><dl><div><dt>Direct ownership</dt><dd>{asset.directOwnership === "no" ? "No direct underlying shares" : asset.directOwnership}</dd></div><div><dt>Distribution rights</dt><dd>{asset.distributions === "conditional" ? "Conditional under issuer terms" : asset.distributions === "no" ? "No shareholder dividend right" : asset.distributions}</dd></div><div><dt>Redemption</dt><dd>{asset.redemption}</dd></div></dl><div className="cine-comparison-links"><a href={source.url} target="_blank" rel="noreferrer">Inspect {source.organization} source ↗</a><Link href={`/assets/${asset.id}`}>Full rights assessment ↗</Link></div></div>
      <p className="cine-method-note">These tokens have distinct legal structures. Nominal token prices are not treated as comparable ownership stakes.</p>
    </div>
  </section>;
}

type WalletHolding = { name: string; mint: string; balance: string; referenceValueUsd: string | null; entitlement: { headline: string } };
type WalletResult = { holdings: WalletHolding[]; observedAt: string; marketCoverage: string };
const exampleAddress = "shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3";

export function InvestorChapters({ asset, source, assessmentHeadline, assessmentDeadline }: { asset: Asset; source: Evidence; assessmentHeadline: string; assessmentDeadline: string | null }) {
  const section = useRef<HTMLElement>(null);
  const walletRequested = useRef(false);
  const [active, setActive] = useState(0);
  const [wallet, setWallet] = useState<WalletResult | null>(null);
  const [walletState, setWalletState] = useState<"idle" | "loading" | "available" | "unavailable">("idle");
  useEffect(() => {
    const target = section.current;
    if (!target) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: target, start: "top 78%", end: "bottom 42%",
        onUpdate: self => target.style.setProperty("--chapter-progress", String(self.progress))
      });
      return () => { trigger.kill(); target.style.removeProperty("--chapter-progress"); };
    });
    return () => media.revert();
  }, []);
  useEffect(() => {
    if (active !== 1 || walletRequested.current) return;
    walletRequested.current = true;
    setWalletState("loading");
    fetch(`/api/v1/wallet/${exampleAddress}`).then(async response => {
      if (!response.ok) throw new Error("Unavailable");
      const value = await response.json() as WalletResult;
      setWallet(value); setWalletState("available");
    }).catch(() => setWalletState("unavailable"));
  }, [active]);
  const chapters = [
    { title: "Know before you buy.", detail: "RightsGate places an exact-mint disclosure inside an external purchase workflow.", href: "/rightsgate-integration-example.html", action: "Open integration example" },
    { title: "Understand what you hold.", detail: "A read-only Solana wallet lookup matches genuine token accounts to reviewed instruments.", href: "/wallet", action: "Inspect a wallet" },
    { title: "Know when rights change.", detail: "Issuer source updates are detected, versioned and held for review before they affect an assessment.", href: "/evidence", action: "Inspect source history" },
    { title: "Know when to act.", detail: "Reviewed events are evaluated against contractual conditions and applicable holdings.", href: "/monitor", action: "Open entitlement monitor" },
    { title: "Trace every finding.", detail: "Issuer documents, exact Solana mints and market observations remain independently inspectable.", href: "/evidence", action: "Open Evidence Center" }
  ];
  return <section className="cine-chapters" ref={section} aria-label="Investor intelligence journey"><div className="cine-chapters-layout"><div className="cine-chapter-copy"><p className="cine-eyebrow">THE INVESTOR JOURNEY / 0{active + 1}—05</p><h2>{chapters[active].title}</h2><p>{chapters[active].detail}</p><Link href={chapters[active].href}>{chapters[active].action} ↗</Link><div className="cine-chapter-steps" aria-label="Select investor journey chapter">{chapters.map((chapter, index) => <button type="button" aria-label={`Chapter ${index + 1}: ${chapter.title}`} aria-pressed={active === index} className={active === index ? "is-current" : ""} onClick={() => setActive(index)} key={chapter.title}>{String(index + 1).padStart(2, "0")}</button>)}</div></div><div className={`cine-chapter-scene cine-chapter-scene-${active}`}>
    <div className="cine-scene-light" aria-hidden="true"/>
    <div className="cine-scene-screen"><div className="cine-scene-screen-top"><span>ASSETRIGHTS / VERIFIED INTELLIGENCE</span><span>0{active + 1} / 05</span></div>
      {active === 0 && <div className="cine-scene-readout"><span>EXACT SOLANA MINT</span><strong>{asset.symbol}</strong><code>{shortMint(asset.mint)}</code><div className="cine-scene-rule"><span>INSTRUMENT</span><b>{asset.instrument}</b></div><div className="cine-scene-rule"><span>DIRECT OWNERSHIP</span><b>No underlying shares</b></div><small>Issuer evidence remains one step away.</small></div>}
      {active === 1 && <div className="cine-scene-readout"><span>PUBLIC EXAMPLE WALLET / LIVE READ</span><strong>Holdings in context.</strong>{walletState === "available" && wallet ? <><small>{wallet.holdings.length} supported exact-mint holdings · checked {new Date(wallet.observedAt).toISOString().slice(0, 16).replace("T", " ")} UTC</small>{wallet.holdings.slice(0, 3).map(holding => <div className="cine-scene-rule" key={holding.mint}><span>{holding.name}</span><b>{holding.balance} tokens</b></div>)}<small>Reference values depend on CoinGecko availability. This is a public example address, not an AssetRights-owned wallet.</small></> : <small>{walletState === "unavailable" ? "Wallet providers unavailable. Open the wallet workspace to retry." : "Checking Solana token accounts…"}</small>}</div>}
      {active === 2 && <div className="cine-scene-readout"><span>ISSUER SOURCE / REVIEW BOUNDARY</span><strong>{source.title}</strong><small>{source.organization} · {source.published ?? "Publication date not stated"}</small><div className="cine-scene-rule"><span>PROCESS</span><b>Detect → preserve version → review clause</b></div><small>An observed page change does not automatically become a holder obligation.</small></div>}
      {active === 3 && <div className="cine-scene-readout"><span>DETERMINISTIC ENTITLEMENT</span><strong>{assessmentHeadline}</strong><div className="cine-scene-rule"><span>DEADLINE</span><b>{assessmentDeadline ?? "No verified deadline"}</b></div><small>Underlying divestment commentary alone does not open redemption.</small></div>}
      {active === 4 && <div className="cine-scene-readout"><span>EVIDENCE TRACE</span><strong>Every finding has a source.</strong><div className="cine-scene-rule"><span>ISSUER</span><b>{source.organization} terms and commentary</b></div><div className="cine-scene-rule"><span>BLOCKCHAIN</span><b>{shortMint(asset.mint)}</b></div><div className="cine-scene-rule"><span>MARKET</span><b>CoinGecko reference context</b></div></div>}
    </div><div className="cine-scene-side" aria-hidden="true"><span>INSTRUMENT</span><strong>{asset.symbol}</strong><i/><span>ISSUER RIGHTS</span><strong>{asset.issuer}</strong><i/><span>ASSESSMENT</span><strong>CONDITIONAL</strong></div></div></div></section>;
}

const workspaceViews = [
  { label: "Asset Explorer", href: "/assets", image: "assets", note: "Discover exact Solana mints and distinguish reviewed coverage." },
  { label: "RightsGate", href: "/assets/tessera-spacex-tokenized-share", image: "assessment", note: "Read the instrument, rights and restrictions beside their evidence." },
  { label: "Wallet Intelligence", href: "/wallet", image: "wallet", note: "Connect public holdings to issuer rights and reference market data." },
  { label: "Entitlement Monitor", href: "/monitor", image: "monitor", note: "Inspect reviewed events, unresolved conditions and history." },
  { label: "Evidence Center", href: "/evidence", image: "evidence", note: "Trace each conclusion to issuer, blockchain and market sources." }
];

export function IntelligenceCenter() {
  const [active, setActive] = useState(0);
  return <section className="cine-center" aria-labelledby="intelligence-center-title"><div className="cinematic-wrap"><div className="cine-center-head"><p className="cine-eyebrow">THE INTELLIGENCE CENTER</p><h2 id="intelligence-center-title">Research the instrument.<br/><i>Follow the evidence.</i></h2><p>Select a captured application view, then open its live workspace for full interaction and current data.</p></div><div className="cine-center-tabs" role="tablist" aria-label="Application preview">{workspaceViews.map((view, index) => <button key={view.href} type="button" role="tab" aria-selected={active === index} onClick={() => setActive(index)}>{String(index + 1).padStart(2, "0")} <span>{view.label}</span></button>)}</div><div className="cine-center-environment"><div className="cine-center-halo" aria-hidden="true"/><div className="cine-center-monitor"><div className="cine-center-monitor-head"><span>ASSETRIGHTS / {workspaceViews[active].label.toUpperCase()} · VERIFIED SCREENSHOT</span><Link href={workspaceViews[active].href}>Open live workspace ↗</Link></div><picture><source media="(max-width: 700px)" srcSet={`/visuals/workspace-mobile-${workspaceViews[active].image}.webp`}/><img src={`/visuals/workspace-${workspaceViews[active].image}.webp`} alt={`${workspaceViews[active].label} application screenshot captured 14 December 2026`} loading="lazy"/></picture></div><div className="cine-center-device"><span>APPLICATION / 0{active + 1}</span><strong>{workspaceViews[active].label}</strong><p>{workspaceViews[active].note}</p><Link href={workspaceViews[active].href}>Inspect live view ↗</Link></div></div></div></section>;
}

export function RightsGateEmbed({ choices }: { choices: { name: string; mint: string }[] }) {
  const [ready, setReady] = useState(false);
  const [mint, setMint] = useState(choices[0].mint);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (customElements.get("asset-rights-gate")) { setReady(true); return; }
    const script = document.createElement("script");
    script.src = "/rightsgate-widget.js";
    script.onload = () => setReady(true);
    script.onerror = () => setFailed(true);
    document.body.append(script);
  }, []);
  return <div className="cine-gate-frame"><div className="cine-gate-frame-top">EXTERNAL APPLICATION / WORKING WEB COMPONENT</div><div className="cine-gate-embed-body"><label htmlFor="cine-gate-mint">Select an exact Solana mint</label><select id="cine-gate-mint" value={mint} onChange={event => setMint(event.target.value)}>{choices.map(item => <option key={item.mint} value={item.mint}>{item.name}</option>)}</select>{failed ? <p role="alert">Disclosure component unavailable. Open the integration example to retry.</p> : ready ? createElement("asset-rights-gate", { mint, key: mint }) : <div className="cine-frame-loading" role="status"><span>LOADING EXTERNAL DISCLOSURE</span><strong>Exact-mint RightsGate</strong><small>The Web Component requests its assessment from the public API.</small></div>}<div className="cine-gate-purchase">Illustrative purchase step · disabled. Inspect rights and source evidence before using any real service.</div></div></div>;
}
