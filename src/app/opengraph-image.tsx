import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/brand-mark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#101d29", color: "#f5f3ee", padding: 72, fontFamily: "Arial, sans-serif", flexDirection: "column", justifyContent: "space-between" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 27, fontWeight: 700 }}><BrandMark width={48} height={48} color="#bfe8ae"/>AssetRights</div>
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}><div style={{ display: "flex", flexDirection: "column", fontSize: 63, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.08 }}><span>Know what you buy.</span><span>Understand what you own.</span></div><div style={{ fontSize: 25, color: "#b4d1d0" }}>Explore tokenized asset rights or integrate RightsGate into your platform.</div></div>
    <div style={{ display: "flex", justifyContent: "space-between", width: "100%", borderTop: "1px solid #466069", paddingTop: 22, fontSize: 20, color: "#8dd9bf" }}><span>INVESTOR INTELLIGENCE / EMBEDDABLE DISCLOSURE</span><span>CoinGecko × Solana</span></div>
  </div>, size);
}
