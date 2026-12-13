import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#101d29", color: "#f5f3ee", padding: 72, fontFamily: "Arial, sans-serif", flexDirection: "column", justifyContent: "space-between" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 27, fontWeight: 700 }}><svg width="48" height="48" viewBox="0 0 40 40" fill="none"><path d="M20 5v10M20 15 7 28M20 15l13 13M7 28h26M15 35h10" stroke="#8dd9bf" strokeWidth="2.5" strokeLinecap="round"/><circle cx="20" cy="5" r="3" fill="#8dd9bf"/><circle cx="7" cy="28" r="3" fill="#8dd9bf"/><circle cx="33" cy="28" r="3" fill="#8dd9bf"/></svg>AssetRights</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}><div style={{ display: "flex", flexDirection: "column", fontSize: 63, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.08 }}><span>Know what you buy.</span><span>Understand what you own.</span></div><div style={{ fontSize: 25, color: "#b4d1d0" }}>Evidence-backed rights and entitlement intelligence for tokenized assets.</div></div>
    <div style={{ display: "flex", justifyContent: "space-between", width: "100%", borderTop: "1px solid #466069", paddingTop: 22, fontSize: 20, color: "#8dd9bf" }}><span>EXACT MINT → ISSUER TERMS → HOLDER ACTION</span><span>CoinGecko × Solana</span></div>
  </div>, size);
}
