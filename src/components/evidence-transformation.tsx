"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import type { Asset, Evidence } from "@/lib/registry";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  asset: Asset;
  terms: Evidence;
  eventSource: Evidence;
  assessment: { state: string; headline: string; deadline: string | null };
  version: string | null;
  divestment: string;
  proceeds: string;
  start: string | null;
};

const labels = ["Issuer document", "Contractual clause", "Structured condition", "Exact Solana asset", "Issuer development", "Wallet match", "Holder assessment"];

export function EvidenceTransformation({ asset, terms, eventSource, assessment, version, divestment, proceeds, start }: Props) {
  const section = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const target = section.current;
    if (!target) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = ScrollTrigger.create({
        trigger: target, start: "top 86%", end: "bottom 28%",
        onUpdate: self => target.style.setProperty("--evidence-progress", String(self.progress))
      });
      return () => { trigger.kill(); target.style.removeProperty("--evidence-progress"); };
    });
    return () => media.revert();
  }, []);
  const conditionLabel = (value: string) => value === "verified" ? "Verified" : value === "conflicting" ? "Conflicting evidence" : "Unresolved";
  return <section className={`evidence-transformation evidence-stage-${stage}`} ref={section} aria-labelledby="evidence-transformation-title">
    <div className="evidence-transformation-layout">
      <div className="evidence-transformation-title"><span>Issuer evidence → investor assessment</span><h2 id="evidence-transformation-title">From a clause<br/>to a finding.</h2><p>See how a reviewed issuer condition is applied to one exact instrument. Every transition retains its source.</p><Link href="/monitor">Inspect full assessment ↗</Link></div>
      <div className="evidence-theatre">
        <div className="theatre-ambient" aria-hidden="true"/>
        <div className="folio-book" aria-hidden="true"><div className="folio-page folio-left"/><div className="folio-page folio-right"/><div className="folio-highlight"/></div>
        <svg className="theatre-lines" viewBox="0 0 900 540" preserveAspectRatio="none" aria-hidden="true"><path d="M175 360 C315 240 400 360 515 210 S720 160 800 265"/><circle cx="175" cy="360" r="4"/><circle cx="515" cy="210" r="4"/><circle cx="800" cy="265" r="4"/></svg>
        <div className="theatre-condition" inert={stage !== 2}><span>REVIEWED CONDITION / §2.2</span><strong>Full divestment</strong><strong>Proceeds received in full</strong><strong>Redemption Start Date announced</strong><small>No condition is inferred from market movement.</small><a href={terms.url} target="_blank" rel="noreferrer">Read the binding terms ↗</a></div>
        <div className="theatre-asset" inert={stage !== 3}><span>EXACT SOLANA INSTRUMENT</span><strong>{asset.symbol}</strong><code>{asset.mint.slice(0, 14)}…{asset.mint.slice(-12)}</code><small>{asset.legalIssuer}</small></div>
        <div className="theatre-event" inert={stage !== 4}><span>HISTORICAL ISSUER COMMENTARY</span><strong>{eventSource.title}</strong><small>{eventSource.published} · Not proof of completed divestment or proceeds receipt</small><a href={eventSource.url} target="_blank" rel="noreferrer">Open issuer statement ↗</a></div>
        <div className="theatre-wallet" inert={stage !== 5}><span>WALLET MATCH</span><strong>Exact mint required</strong><small>No T-SpaceX balance is asserted for the public example wallet. A wallet lookup is needed for holder-specific exposure.</small></div>
        <div className="theatre-result" inert={stage !== 6}><span>ASSESSMENT / {version ?? "Version unavailable"}</span><strong>{assessment.headline}</strong><small>Divestment: {conditionLabel(divestment)} · Proceeds: {conditionLabel(proceeds)} · Start: {start ? "Announced" : "Unresolved"}</small><em>{assessment.deadline ? `Verified deadline: ${assessment.deadline}` : "No verified deadline"}</em></div>
      </div>
      <div className="evidence-transformation-rail"><div className="evidence-stage-controls" aria-label="Evidence stages">{labels.map((label, index) => <button type="button" key={label} aria-pressed={stage === index} onClick={() => setStage(index)}>{label}</button>)}</div><div className="evidence-stage-label"><span>{String(stage + 1).padStart(2, "0")} / 07</span><strong>{labels[stage]}</strong></div><div className="evidence-rail-progress"><i style={{ transform: `scaleY(${(stage + 1) / labels.length})` }}/></div><div className="evidence-rail-fact">{stage < 2 ? <><a href={terms.url} target="_blank" rel="noreferrer">{terms.title} · {terms.section} ↗</a><small>{terms.published} · {terms.organization}</small></> : stage === 4 ? <><a href={eventSource.url} target="_blank" rel="noreferrer">Open historical issuer statement ↗</a><small>{eventSource.published} · {eventSource.organization}</small></> : stage === 5 ? <Link href="/wallet">Check a public wallet ↗</Link> : <Link href={`/assets/${asset.id}`}>Open evidence-backed profile ↗</Link>}</div></div>
    </div>
  </section>;
}
