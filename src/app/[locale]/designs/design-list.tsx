"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container, PhoneFrame } from "@/components/marketing/ui";
import { Reveal } from "@/components/marketing/reveal";

/**
 * The design rows, with occasion chips when there is a choice to make.
 * Filtered-out rows stay in the page (hidden), so links to #key and the scroll analytics keep working.
 */
export function DesignList({
  designs, occasions, allLabel, filterLabel,
}: {
  designs: { key: string; mock: ReactNode; details: ReactNode }[];
  occasions: { slug: string; label: string; designs: string[] }[];
  allLabel: string;
  filterLabel: string;
}) {
  const [slug, setSlug] = useState<string | null>(null);
  const only = occasions.find((o) => o.slug === slug)?.designs;
  const shown = designs.filter((d) => !only || only.includes(d.key)).map((d) => d.key);

  return (
    <>
      {occasions.length > 1 && (
        <Container className="mb-12 flex flex-wrap justify-center gap-2 sm:mb-16" role="group" aria-label={filterLabel}>
          {[{ slug: null, label: allLabel }, ...occasions].map((o) => (
            <button
              key={o.slug ?? "all"}
              type="button"
              aria-pressed={slug === o.slug}
              onClick={() => setSlug(o.slug)}
              className={cn("rounded-full border px-4 py-2 text-sm transition-colors", slug === o.slug ? "border-kumkum bg-kumkum text-primary-foreground" : "border-hairline bg-paper hover:border-ink/30")}
            >
              {o.label}
            </button>
          ))}
        </Container>
      )}
      <Container className="space-y-20 sm:space-y-28">
        {designs.map(({ key, mock, details }) => {
          const i = shown.indexOf(key);
          const odd = i % 2 === 1;
          return (
            <Reveal key={key} className={i < 0 ? "hidden" : undefined}>
              <article id={key} data-design-key={key} className={cn("grid scroll-mt-24 items-center gap-10 md:gap-16", odd ? "md:grid-cols-[1fr_280px]" : "md:grid-cols-[280px_1fr]")}>
                {/* Same phone size for every design; odd rows only swap sides. */}
                <PhoneFrame className={cn("mx-auto w-[240px] md:w-[280px]", odd && "md:order-2")}>{mock}</PhoneFrame>
                <div className={odd ? "md:order-1" : undefined}>{details}</div>
              </article>
            </Reveal>
          );
        })}
      </Container>
    </>
  );
}
