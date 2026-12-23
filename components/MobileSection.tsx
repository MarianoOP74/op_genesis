"use client";

import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * On phones, shows a section as a single tap-to-open button so the home page stays short.
 * On tablets and desktop the section is always shown and the buttons are hidden (see .msec in globals.css).
 * `anchor` is the section's id: links to /#anchor open the section and scroll to it.
 */
export function MobileSection({
  label,
  teaser,
  anchor,
  children
}: {
  label: string;
  teaser: string;
  anchor?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!anchor) return;
    const reveal = () => {
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" }));
    };
    const onHash = () => {
      if (window.location.hash === `#${anchor}`) reveal();
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest("a");
      if (link && link.getAttribute("href")?.endsWith(`#${anchor}`) && window.location.hash === `#${anchor}`) reveal();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [anchor]);

  const show = () => {
    setOpen(true);
    requestAnimationFrame(() => bodyRef.current?.scrollIntoView({ block: "start", behavior: "instant" }));
  };
  const hide = () => {
    setOpen(false);
    requestAnimationFrame(() => barRef.current?.scrollIntoView({ block: "center", behavior: "instant" }));
  };

  return (
    <div className="msec" data-open={open ? "" : undefined}>
      <div className="msec-bar-wrap">
        <button ref={barRef} type="button" className="msec-bar" aria-expanded={open} onClick={show}>
          <span className="msec-bar-text">
            <span className="msec-bar-label">{label}</span>
            <span className="msec-bar-teaser">{teaser}</span>
          </span>
          <IconChevronDown size={20} aria-hidden="true" className="msec-bar-icon" />
        </button>
      </div>
      <div ref={bodyRef} className="msec-body">
        {children}
        <div className="msec-close-wrap">
          <button type="button" className="msec-close" onClick={hide}>
            Show less <IconChevronUp size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
