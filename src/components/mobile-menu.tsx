"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function MobileMenu({ links }: { links: string[][] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [path]);
  return <details className="mobile-menu" ref={ref}><summary>Menu</summary><nav aria-label="Mobile navigation">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => { if (ref.current) ref.current.open = false; }}>{label}</Link>)}</nav></details>;
}
