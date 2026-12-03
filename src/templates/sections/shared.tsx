import type { ReactNode } from "react";
import type { BaseVariant, ResolvedConfig, SiteLocale, WeddingData } from "../engine/types";
import type { SiteStrings } from "../engine/strings";
import { cn } from "@/lib/utils";

export type SectionProps = {
  /** Base variant; "toran" is routed to its own components or falls back to a base variant in render.tsx. */
  variant: BaseVariant;
  data: WeddingData;
  locale: SiteLocale;
  t: SiteStrings;
  config: ResolvedConfig;
  mode: "preview" | "live";
  /** Present only on published sites. */
  live?: { slug: string; url: string; languages: SiteLocale[] };
  /** The public sample page of a template (templates may add demo-only extras). */
  demo?: boolean;
};

export function Shell({ id, children, className, narrow }: { id: string; children: ReactNode; className?: string; narrow?: boolean }) {
  return (
    <section id={id} className={cn("reveal relative px-6 py-20 sm:py-28", className)}>
      <div className={cn("mx-auto", narrow ? "max-w-2xl" : "max-w-5xl")}>{children}</div>
    </section>
  );
}

export function Heading({ label, title, align = "center", className }: { label?: string; title: string; align?: "center" | "left"; className?: string }) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {label && <p className="w-label">{label}</p>}
      <h2 className="w-display w-h2 mt-3">{title}</h2>
    </div>
  );
}

/** Small ornamental divider drawn in the accent colour. */
export function Ornament({ kind = "lotus", className }: { kind?: "lotus" | "line" | "diamond" | "leaf"; className?: string }) {
  if (kind === "line") return <div className={cn("mx-auto h-px w-16 bg-[var(--w-accent)]", className)} aria-hidden />;
  if (kind === "diamond")
    return (
      <div className={cn("mx-auto flex items-center justify-center gap-3", className)} aria-hidden>
        <span className="h-px w-12 bg-[var(--w-line)]" />
        <span className="size-1.5 rotate-45 bg-[var(--w-accent)]" />
        <span className="h-px w-12 bg-[var(--w-line)]" />
      </div>
    );
  if (kind === "leaf")
    return (
      <svg viewBox="0 0 120 20" className={cn("mx-auto h-4 w-28 text-[var(--w-accent2)]", className)} aria-hidden>
        <path d="M10 10h100" stroke="currentColor" strokeWidth="0.8" />
        {[30, 50, 70, 90].map((x, i) => (
          <ellipse key={x} cx={x} cy={i % 2 ? 6 : 14} rx="6" ry="2.5" fill="currentColor" opacity="0.6" transform={`rotate(${i % 2 ? -25 : 25} ${x} ${i % 2 ? 6 : 14})`} />
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 60 24" className={cn("mx-auto h-6 w-16 w-accent-text", className)} aria-hidden>
      <path d="M30 2c4 5 4 11 0 18-4-7-4-13 0-18zM30 20c-6-1-11-5-13-11 6 0 11 4 13 11zM30 20c6-1 11-5 13-11-6 0-11 4-13 11z" fill="currentColor" opacity="0.85" />
      <path d="M2 21h20M38 21h20" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

/** Ganesh mark: simple line drawing, used where a traditional invocation is expected. */
export function GaneshMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-14 w-accent-text", className)} aria-hidden>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M32 14c-7 0-12 5-12 11 0 4 2 6 4 8-2 2-3 5-2 8 1 4 5 6 8 5m2-32c7 0 12 5 12 11 0 4-2 6-4 8m-8-19v6m-5 11c2 3 6 3 8 0m-1 3c0 6-2 11-7 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="27" cy="25" r="1.2" fill="currentColor" />
      <circle cx="37" cy="25" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Initials monogram used when no photo is provided. */
export function Monogram({ a, b, className }: { a: string; b: string; className?: string }) {
  const first = (s: string) => Array.from(s.trim())[0] ?? "";
  return (
    <div className={cn("w-display grid place-items-center rounded-full border border-[var(--w-accent)] w-accent-text", className)} aria-hidden>
      <span>
        {first(a)}
        <span className="mx-1 text-[0.6em] opacity-70">·</span>
        {first(b)}
      </span>
    </div>
  );
}

export function PersonPhoto({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  if (!src)
    return (
      <div className={cn("w-display grid place-items-center bg-[color-mix(in_oklab,var(--w-accent)_12%,var(--w-surface))] w-accent-text", className)} aria-hidden>
        <span className="text-4xl">{Array.from(name.trim())[0] ?? ""}</span>
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time
  return <img src={src} alt={name} loading="lazy" decoding="async" className={cn("object-cover", className)} />;
}
