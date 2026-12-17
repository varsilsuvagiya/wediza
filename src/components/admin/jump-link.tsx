"use client";

import type { ReactNode } from "react";

/**
 * In-page jump link. Scrolls to the section without adding a history entry (a plain "#anchor" does, and
 * then Back has to step over it). The href stays for open-in-new-tab and assistive tech.
 */
export function JumpLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`#${id}`}
      className={className}
      onClick={(e) => {
        const el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }}
    >
      {children}
    </a>
  );
}
