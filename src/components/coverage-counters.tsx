"use client";
import { useEffect, useRef, useState } from "react";

function Counter({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [display,setDisplay] = useState(value);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, started = false;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || started) return;
      started = true; observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => { const p = Math.min((now-start)/900,1); setDisplay(Math.max(1,Math.round(value*(1-Math.pow(1-p,3))))); if(p<1) frame=requestAnimationFrame(tick); };
      frame=requestAnimationFrame(tick);
    }, { threshold: .4 });
    observer.observe(ref.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <div ref={ref}><strong aria-label={`${value} ${label}`}>{display}</strong><span>{label}</span></div>;
}
export function CoverageCounters({ assets, evidence, events }: { assets: number; evidence: number; events: number }) {
  return <div className="coverage-counters"><Counter value={assets} label="curated exact-mint entries"/><Counter value={evidence} label="registered evidence sources"/><Counter value={events} label="reviewed historical events"/></div>;
}
