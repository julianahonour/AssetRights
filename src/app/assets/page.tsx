"use client";
import Link from "next/link";
import { useState } from "react";
import { assets } from "@/lib/registry";

export default function AssetsPage() {
  const [query,setQuery] = useState("");
  const matches = assets.filter(a => [a.name,a.symbol,a.underlying,a.issuer,a.mint].some(x => x.toLowerCase().includes(query.toLowerCase().trim())));
  return <main className="workspace wrap"><div className="page-header"><div className="kicker">ASSET EXPLORER / SOLANA</div><h1>Start with the exact asset.</h1><p>Search by name, issuer, underlying or mint. CoinGecko identifies market representations; issuer evidence determines rights.</p></div><label className="search"><span className="sr-only">Search assets</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search OpenAI, SpaceX, issuer or mint" aria-label="Search assets"/><button type="button" onClick={()=>setQuery("")}>Clear</button></label><div className="asset-list">{matches.length ? matches.map(a=><Link className="asset-row" href={`/assets/${a.id}`} key={a.id}><div><strong>{a.name}</strong><small>{a.underlying} · {a.symbol}</small></div><span>{a.issuer}</span><span className="mono">{a.mint.slice(0,8)}…{a.mint.slice(-7)}</span><span className={`status ${a.identity !== "verified" ? "partial" : ""}`}>{a.identity === "verified" ? "Issuer mint verified" : "Mint cross-checked"}</span></Link>) : <div className="empty">No supported asset matches this search. Similar symbols do not inherit another asset&apos;s rights.</div>}</div><p className="caption">Coverage is limited to the listed assets. A cross-checked mint matches CoinGecko and Solana RPC but still needs an issuer-controlled mint reference.</p></main>;
}
