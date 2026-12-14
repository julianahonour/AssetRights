"use client";

import Link from "next/link";

export function SkipLink() {
  return <Link className="skip-link" href="#main-content" onNavigate={() => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }}>Skip to main content</Link>;
}
