import type { Metadata } from "next";
import Link from "next/link";
import "./style.css";
import "./frontend.css";
import "./cinematic.css";
import "./cinematic-expanded.css";
import "./workspace-refinement.css";
import { MotionController } from "@/components/motion-controller";
import { BrandMark } from "@/components/brand-mark";
import { SkipLink } from "@/components/skip-link";
import { MobileMenu } from "@/components/mobile-menu";

const title = "AssetRights — Investor rights for tokenized assets";
const description = "Understand what your tokenized assets actually give you. Explore investor rights with AssetRights or integrate RightsGate into your financial application. Powered by CoinGecko and Solana.";
export const metadata: Metadata = {
  metadataBase: new URL("https://assetrights.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "AssetRights" }
};
const links = [["Explore", "/assets"], ["Compare", "/compare"], ["Wallet", "/wallet"], ["Monitor", "/monitor"], ["RightsGate", "/#rightsgate"], ["Evidence", "/evidence"], ["Developers", "/developers"]];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><MotionController/><SkipLink/><header className="site-header"><Link className="brand" href="/" aria-label="AssetRights home"><BrandMark/><span>Asset<span className="brand-light">Rights</span></span></Link><nav className="desktop-nav" aria-label="Main navigation">{links.map(([label, path]) => <Link key={path} href={path}>{label}</Link>)}</nav><Link className="header-cta" href="/assets">Open workspace <span aria-hidden="true">↗</span></Link><MobileMenu links={links}/></header><div id="main-content" tabIndex={-1}>{children}</div><footer className="site-footer"><div><Link className="brand" href="/"><BrandMark/>Asset<span className="brand-light">Rights</span></Link><p>Evidence-backed intelligence for tokenized assets.</p></div><div className="footer-links"><Link href="/assets">Assets</Link><Link href="/#rightsgate">RightsGate</Link><Link href="/evidence">Sources</Link><Link href="/developers">Developers</Link><a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">Data provided by CoinGecko</a><a href="https://solana.com/" target="_blank" rel="noreferrer">Solana</a></div><p className="fine-print">AssetRights provides information, not legal or investment advice. Market values are references, not guaranteed proceeds.</p></footer></body></html>;
}
