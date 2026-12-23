"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Elements that fade and slide up as they scroll into view. Styles live in globals.css under "Motion".
const REVEAL = [
  ".section-label",
  ".section-title",
  ".heading-sidecopy",
  ".body-copy",
  ".feature-card",
  ".service-tile",
  ".price-card",
  ".visual-card",
  ".solution-photo-card",
  ".services-photo-card",
  ".service-area-card",
  ".stat-item",
  ".timeline-row",
  ".score-row",
  ".compare-wrap",
  ".faq-item",
  ".msec-bar",
  ".faq-heading",
  ".final-cta-inner"
].join(",");

/** Adds scroll-reveal animations. Does nothing for visitors who prefer reduced motion. */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add("is-revealed");
          observer.unobserve(el);
          // Once revealed, drop the reveal styles so hover effects run at normal speed.
          const done = (e: TransitionEvent) => {
            if (e.target !== el || e.propertyName !== "opacity") return;
            delete el.dataset.reveal;
            el.removeEventListener("transitionend", done);
          };
          el.addEventListener("transitionend", done);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    const vh = window.innerHeight;
    const els = Array.from(document.querySelectorAll<HTMLElement>(REVEAL));
    for (const el of els) {
      if (el.dataset.reveal !== undefined || el.classList.contains("is-revealed")) continue;
      const rect = el.getBoundingClientRect();
      const hidden = el.offsetParent === null;
      // Leave anything already on screen alone so nothing flickers on load.
      if (!hidden && rect.top < vh) continue;
      const siblings = el.parentElement
        ? Array.from(el.parentElement.children).filter((c) => c.matches(REVEAL))
        : [];
      const index = Math.max(0, siblings.indexOf(el));
      el.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 90}ms`);
      el.dataset.reveal = "";
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
