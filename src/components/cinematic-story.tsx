"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Asset, Evidence } from "@/lib/registry";
import { InstrumentModel } from "@/components/instrument-model";

gsap.registerPlugin(ScrollTrigger);

const shortMint = (mint: string) => `${mint.slice(0, 8)}…${mint.slice(-7)}`;

type InstrumentProps = { asset: Asset; terms: Evidence; assessmentState: string; deadline: string | null };
const layers = [
  { title: "Economic exposure", detail: "Linked to the underlying reference; the token is a separate instrument.", source: "Issuer structure" },
  { title: "Legal ownership", detail: "No direct ownership of the underlying company.", source: "Issuer terms" },
  { title: "Distribution rights", detail: "No direct shareholder dividend right is established.", source: "Issuer terms" },
  { title: "Redemption", detail: "A holder burn and claim depends on full divestment, proceeds receipt and an announced start.", source: "Tessera Terms §2.2" },
  { title: "Eligibility", detail: "Holder-specific eligibility requires confirmation.", source: "Issuer terms" },
  { title: "Evidence", detail: "Each finding remains linked to an inspectable issuer document.", source: "Reviewed sources" }
];

export function CinematicInstrument({ asset, terms, assessmentState, deadline }: InstrumentProps) {
  const section = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!section.current || !visual.current || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 780) return;
    const target = visual.current;
    const trigger = ScrollTrigger.create({ trigger: section.current, start: "top top+=70", end: "bottom bottom", scrub: 0.35,
      onUpdate: self => { target.style.setProperty("--split", String(Math.sin(self.progress * Math.PI) * 1.25)); setProgress(self.progress); setActive(Math.min(5, Math.floor(self.progress * 6))); }
    });
    return () => { trigger.kill(); target.style.removeProperty("--split"); };
  }, []);
  return <section className="cinematic-instrument" ref={section} aria-labelledby="instrument-title">
    <div className="cinematic-instrument-sticky">
      <div className="cinematic-instrument-intro"><p className="cinematic-index">THE INSTRUMENT / {asset.symbol}</p><h2 id="instrument-title">Look beyond<br/><i>the token.</i></h2><p>One exact Solana mint contains several different questions. Separate the layers to see the claim, the conditions and the evidence behind it.</p><a href={terms.url} target="_blank" rel="noreferrer">Read Tessera Terms §2.2 ↗</a></div>
      <div className="instrument-stage" ref={visual} style={{ "--split": 0 } as React.CSSProperties}>
        <div className="instrument-slices" aria-hidden="true">{layers.map((layer, index) => <div className={`instrument-slice slice-${index}`} key={layer.title}/>)}</div>
        <InstrumentModel symbol={asset.symbol} mint={asset.mint} mode="decomposition" progress={progress} active={active}/>
        <div className="instrument-stage-caption"><span>{asset.issuer} / SOLANA</span><strong>{shortMint(asset.mint)}</strong></div>
        <div className="instrument-inspection" aria-live="polite"><span>{String(active + 1).padStart(2, "0")} / 06 · {layers[active].source}</span><h3>{layers[active].title}</h3><p>{layers[active].detail}</p>{active === 3 && <small>{assessmentState === "window_open" ? "Verified action window open" : assessmentState === "window_closed" ? "Verified action window closed" : "Redemption conditions unresolved"} · {deadline ? `Deadline ${deadline}` : "No verified deadline"}</small>}</div>
      </div>
      <nav className="instrument-layer-nav" aria-label="Instrument layers">{layers.map((layer, index) => <button type="button" className={index === active ? "active" : ""} key={layer.title} onClick={() => { setActive(index); visual.current?.style.setProperty("--split", "1.25"); }} aria-pressed={index === active}><span>{String(index + 1).padStart(2, "0")}</span>{layer.title}</button>)}</nav>
    </div>
  </section>;
}
