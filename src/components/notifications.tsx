"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { assets } from "@/lib/registry";

type Notice = { id: string; asset_id: string; event_id: string; title: string; created_at: string; read_at: string | null };
export function NotificationsPanel() {
  const [data,setData] = useState<Notice[]>([]);
  const [available,setAvailable] = useState<boolean | null>(null);
  const [busy,setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/v1/me/notifications", { cache: "no-store" }).then(async response => {
      if (!response.ok) { setAvailable(false); return; }
      const body = await response.json(); setData(body.data); setAvailable(true);
    }).catch(() => setAvailable(false));
  }, []);
  async function deleteData() {
    if (!confirm("Delete this browser's private watchlist, subscriptions and notifications?")) return;
    setBusy(true);
    const response = await fetch("/api/v1/me/notifications", { method: "DELETE" });
    setBusy(false);
    if (response.ok) { setData([]); window.dispatchEvent(new Event("assetrights-watchlist")); }
  }
  async function markRead(id: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/v1/me/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      if (response.ok) {
        const body = await response.json();
        setData(previous => previous.map(item => item.id === id ? { ...item, read_at: body.readAt } : item));
      }
    } catch { setAvailable(false); }
    finally { setBusy(false); }
  }
  if (available === null) return <p className="caption">Loading in-app notices…</p>;
  if (!available) return <p className="caption">In-app notices are unavailable until persistent monitoring is configured.</p>;
  return <><ul className="source-list">{data.length ? data.map(item => {
    const asset = assets.find(a => a.id === item.asset_id);
    return <li key={item.id}><Link href={asset ? `/assets/${asset.id}` : "/monitor"}>{item.title} ↗</Link><small>{asset?.name ?? item.asset_id} · {new Date(item.created_at).toLocaleString()} · {item.read_at ? "Read" : "Unread"}</small>{!item.read_at && <button type="button" className="inline-button" onClick={() => markRead(item.id)} disabled={busy}>Mark read</button>}</li>;
  }) : <li>No reviewed changes for your watched assets.</li>}</ul><button type="button" className="inline-button" onClick={deleteData} disabled={busy}>Delete private monitoring data</button></>;
}
