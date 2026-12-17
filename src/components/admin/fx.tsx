"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import CountUp from "@/components/reactbits/CountUp";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { cn } from "@/lib/utils";

/*
 * Studio wrappers around React Bits components, themed with the design tokens.
 * Both are skipped when the visitor prefers reduced motion.
 */

const reduceQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(reduceQuery);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(reduceQuery).matches,
    () => true, // server: render the final number, never a 0 that then jumps
  );
}

/** A count that rolls up once on load (React Bits CountUp). The final value is in the DOM for screen readers. */
export function StatNumber({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce || value === 0) return <span className={cn("tabular-nums", className)}>{value.toLocaleString("en-IN")}</span>;
  return (
    <span className={cn("relative inline-block tabular-nums", className)}>
      <span className="sr-only">{value.toLocaleString("en-IN")}</span>
      <span aria-hidden>
        <CountUp to={value} duration={0.9} separator="," trigger="load" />
      </span>
    </span>
  );
}

/** Surface card with a soft kumkum spotlight that follows the pointer (React Bits SpotlightCard). */
export function GlowCard({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={cn("rounded-xl border border-line bg-surface", className)}>{children}</div>;
  return (
    <SpotlightCard
      theme="light"
      spotlightColor="var(--kumkum)"
      intensity={0.12}
      spotlightSize={220}
      borderGlow={0.45}
      proximity={40}
      className={cn("rounded-xl p-0", className)}
      style={{ ["--spotlight-card-surface" as string]: "var(--surface)", ["--spotlight-card-border" as string]: "var(--line)", ["--spotlight-card-shadow" as string]: "none" }}
    >
      {children}
    </SpotlightCard>
  );
}
