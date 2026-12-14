"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function MotionController() {
  const pathname = usePathname();
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || !('IntersectionObserver' in window)) return;
    const sections = document.querySelectorAll<HTMLElement>("main > .section, main > .comparison-section, main > .feature-section");
    document.documentElement.dataset.motion = "enabled";
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    sections.forEach(section => observer.observe(section));

    const loops = document.querySelectorAll(".hero-art-glint, .intelligence-ticker-track, .cine-activity-track");
    const loopObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle("motion-offscreen", !entry.isIntersecting);
    });
    loops.forEach(loop => loopObserver.observe(loop));
    return () => {
      observer.disconnect();
      loopObserver.disconnect();
      loops.forEach(loop => loop.classList.remove("motion-offscreen"));
      delete document.documentElement.dataset.motion;
    };
  }, [pathname]);
  return null;
}
