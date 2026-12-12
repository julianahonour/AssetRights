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
  useEffect(() => { setIds(read()); }, []);
  const saved = ids.includes(assetId);
  function toggle() {
    const next = saved ? ids.filter(id => id !== assetId) : [...ids, assetId];
    localStorage.setItem(KEY, JSON.stringify(next));
    setIds(next);
    window.dispatchEvent(new Event("assetrights-watchlist"));
  }
  return <button type="button" className="button secondary" onClick={toggle} aria-pressed={saved}>{saved ? "Remove from watchlist" : "Add to watchlist"}</button>;
}

export function WatchlistPanel() {
  const [ids,setIds] = useState<string[]>([]);
  useEffect(() => {
    const update = () => setIds(read());
    update();
    window.addEventListener("assetrights-watchlist", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("assetrights-watchlist", update); window.removeEventListener("storage", update); };
  }, []);
  const saved = assets.filter(asset => ids.includes(asset.id));
  return saved.length ? <ul className="source-list">{saved.map(asset => <li key={asset.id}><Link href={`/assets/${asset.id}`}>{asset.name} ↗</Link><small>{asset.issuer} · {asset.identity === "verified" ? "Issuer mint verified" : "Mint cross-checked"}</small></li>)}</ul> : <p>No assets saved on this device. Add one from an asset assessment.</p>;
}
