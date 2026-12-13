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
  const [mode,setMode] = useState<"loading" | "persistent" | "local">("loading");
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState(false);
  useEffect(() => {
    fetch("/api/v1/me/watchlist", { cache: "no-store" }).then(async response => {
      if (!response.ok) { setIds(read()); setMode("local"); return; }
      const body = await response.json();
      setMode("persistent"); setIds(body.data);
    }).catch(() => { setIds(read()); setMode("local"); });
  }, []);
  const saved = ids.includes(assetId);
  async function toggle() {
    if (mode === "loading" || saving) return;
    setSaving(true); setError(false);
    const next = saved ? ids.filter(id => id !== assetId) : [...ids, assetId];
    if (mode === "persistent") {
      try {
        const response = await fetch("/api/v1/me/watchlist", { method: saved ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assetId }) });
        if (!response.ok) throw new Error("Watchlist update failed");
      } catch { setError(true); setSaving(false); return; }
    } else localStorage.setItem(KEY, JSON.stringify(next));
    setIds(next);
    setSaving(false);
    window.dispatchEvent(new Event("assetrights-watchlist"));
  }
  return <span className="watchlist-control"><button type="button" className="button secondary" onClick={toggle} aria-pressed={saved} data-storage={mode} disabled={mode === "loading" || saving}>{mode === "loading" ? "Loading watchlist…" : saving ? "Saving…" : saved ? "Remove from watchlist" : "Add to watchlist"}</button>{mode === "local" && <small role="status">Saved on this device; in-app monitoring is unavailable.</small>}{error && <small role="alert">Could not update watchlist. Try again.</small>}</span>;
}

export function WatchlistPanel() {
  const [ids,setIds] = useState<string[]>([]);
  const [persistent,setPersistent] = useState(false);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    const update = () => { fetch("/api/v1/me/watchlist", { cache: "no-store" }).then(async response => {
      if (!response.ok) { setPersistent(false); setIds(read()); setLoading(false); return; }
      const body = await response.json(); setPersistent(true); setIds(body.data); setLoading(false);
    }).catch(() => { setPersistent(false); setIds(read()); setLoading(false); }); };
    update();
    window.addEventListener("assetrights-watchlist", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("assetrights-watchlist", update); window.removeEventListener("storage", update); };
  }, []);
  const saved = assets.filter(asset => ids.includes(asset.id));
  if (loading) return <p className="caption" role="status">Loading watchlist…</p>;
  return <><p className="caption">{persistent ? "Saved to your private in-app monitoring list." : "Saved in this browser. Persistent monitoring is unavailable."}</p>{saved.length ? <ul className="source-list">{saved.map(asset => <li key={asset.id}><Link href={`/assets/${asset.id}`}>{asset.name} ↗</Link><small>{asset.issuer} · {asset.identity === "verified" ? "Issuer mint verified" : "Mint cross-checked"}</small></li>)}</ul> : <p>No assets saved. Add one from an asset assessment.</p>}</>;
}
