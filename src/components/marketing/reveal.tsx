import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Gentle fade-up as the element scrolls into view, using CSS scroll-driven animations.
 * No JavaScript: content is always visible in the server HTML, and browsers without
 * `animation-timeline` support (or users preferring reduced motion) simply see it static.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    // The fade runs from entry (0% + delay) to entry (60% + delay). Past a 0.4 delay it would end after the element is
    // fully in view, so the element would stay half-transparent. Cap it.
    <div className={cn("reveal", className)} style={{ "--reveal-delay": `${Math.min(Math.max(delay, 0), 0.4) * 100}%` } as CSSProperties}>
      {children}
    </div>
  );
}
