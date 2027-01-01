"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container, PhoneFrame } from "@/components/marketing/ui";
import { Reveal } from "@/components/marketing/reveal";

/**
 * The design rows and the grids of eCards (one per occasion), with occasion chips when there is a choice to make.
 * Filtered-out designs stay in the page (hidden), so links to #key and the scroll analytics keep working.
 */
export function DesignList({
  designs, cardGroups, occasions, allLabel, filterLabel,
}: {
  designs: { key: string; mock: ReactNode; details: ReactNode }[];
  cardGroups: { id: string; title: string; lede: string; cards: { key: string; name: string; style: string; alt: string; href: string; thumb: string }[] }[];
  occasions: { slug: string; label: string; designs: string[] }[];
  allLabel: string;
  filterLabel: string;
}) {
  const [slug, setSlug] = useState<string | null>(null);
  const only = occasions.find((o) => o.slug === slug)?.designs;
  const shown = designs.filter((d) => !only || only.includes(d.key)).map((d) => d.key);
  const cardShown = (key: string) => !only || only.includes(key);

  /** Groups with something to show; the first one needs no divider when no website design is shown above it. */
  const groups = cardGroups.filter((g) => g.cards.some((c) => cardShown(c.key))).map((g) => g.id);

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
      {cardGroups.map(({ id, title, lede, cards }) => (
        <Container key={id} id={id} className={cn("scroll-mt-24", (shown.length > 0 || groups.indexOf(id) > 0) && "mt-24 border-t border-hairline pt-20 sm:mt-32", !cards.some((c) => cardShown(c.key)) && "hidden")}>
          <h2 className="font-display text-center text-5xl text-ink sm:text-6xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-muted-foreground">{lede}</p>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4">
            {cards.map((c) => (
              <li key={c.key} id={c.key} data-design-key={c.key} className={cn("scroll-mt-24", !cardShown(c.key) && "hidden")}>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="group block">
                  {/* Small still of the card: live cards would load all their artwork at once. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.thumb} alt={c.alt} width={400} height={800} loading="lazy" decoding="async" className="w-full rounded-xl border border-hairline transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" />
                  <h3 className="font-display mt-4 text-2xl text-ink group-hover:text-kumkum sm:text-3xl">{c.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.style}</p>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      ))}
    </>
  );
}
