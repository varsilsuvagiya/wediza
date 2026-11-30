import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Gentle fade-up as the element scrolls into view, using CSS scroll-driven animations.
 * No JavaScript: content is always visible in the server HTML, and browsers without
 * `animation-timeline` support (or users preferring reduced motion) simply see it static.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={cn("reveal", className)} style={{ "--reveal-delay": `${delay * 100}%` } as CSSProperties}>
      {children}
    </div>
  );
}
