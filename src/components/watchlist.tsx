"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { assets } from "@/lib/registry";

const KEY = "assetrights.watchlist.v1";
function read(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value.filter(id => typeof id === "string" && assets.some(asset => asset.id === id)) : [];
  } catch { return []; }
}

export function WatchlistButton({ assetId }: { assetId: string }) {
  const [ids,setIds] = useState<string[]>([]);
  const [persistent,setPersistent] = useState(false);
  useEffect(() => {
    fetch("/api/v1/me/watchlist", { cache: "no-store" }).then(async response => {
      if (!response.ok) { setIds(read()); return; }
      const body = await response.json();
      setPersistent(true); setIds(body.data);
    }).catch(() => setIds(read()));
  }, []);
  const saved = ids.includes(assetId);
  async function toggle() {
    const next = saved ? ids.filter(id => id !== assetId) : [...ids, assetId];
    if (persistent) {
      const response = await fetch("/api/v1/me/watchlist", { method: saved ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assetId }) });
      if (!response.ok) return;
    } else localStorage.setItem(KEY, JSON.stringify(next));
    setIds(next);
    window.dispatchEvent(new Event("assetrights-watchlist"));
  }
  return <button type="button" className="button secondary" onClick={toggle} aria-pressed={saved}>{saved ? "Remove from watchlist" : "Add to watchlist"}</button>;
}

export function WatchlistPanel() {
  const [ids,setIds] = useState<string[]>([]);
  const [persistent,setPersistent] = useState(false);
  useEffect(() => {
    const update = () => { fetch("/api/v1/me/watchlist", { cache: "no-store" }).then(async response => {
      if (!response.ok) { setPersistent(false); setIds(read()); return; }
      const body = await response.json(); setPersistent(true); setIds(body.data);
    }).catch(() => { setPersistent(false); setIds(read()); }); };
    update();
    window.addEventListener("assetrights-watchlist", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("assetrights-watchlist", update); window.removeEventListener("storage", update); };
  }, []);
  const saved = assets.filter(asset => ids.includes(asset.id));
  return <><p className="caption">{persistent ? "Saved to your private in-app monitoring list." : "Saved in this browser. Persistent monitoring is unavailable."}</p>{saved.length ? <ul className="source-list">{saved.map(asset => <li key={asset.id}><Link href={`/assets/${asset.id}`}>{asset.name} ↗</Link><small>{asset.issuer} · {asset.identity === "verified" ? "Issuer mint verified" : "Mint cross-checked"}</small></li>)}</ul> : <p>No assets saved. Add one from an asset assessment.</p>}</>;
}
