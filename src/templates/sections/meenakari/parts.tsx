import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SectionKey, WeddingData } from "../../engine/types";
import { safeUrl, tr } from "../../engine/style";
import { weddingMoment } from "../dsi/format";
import type { SectionProps } from "../shared";
import { art, src, srcSet, type ArtName } from "./art";
import type { NameFit, Script } from "./fit";

/* Pieces used by the sections and by the opening. No hooks and no server-only code, so both sides can render them. */

/** One picture of the design: AVIF with a WebP fallback, fixed size, decorative. */
export function Pic({ name, sizes, className, eager }: { name: ArtName; sizes?: string; className?: string; eager?: boolean }) {
  const [width, height] = art[name].box, many = art[name].w.length > 1;
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(name, "avif")} sizes={many ? sizes : undefined} />
      <img className={className} src={src(name)} srcSet={many ? srcSet(name, "webp") : undefined} sizes={many ? sizes : undefined} width={width} height={height} alt="" aria-hidden loading={eager ? undefined : "lazy"} decoding="async" draggable={false} />
    </picture>
  );
}

// ───────────────────────────── the stage: opening and first screen ─────────────────────────────

/** Landscape screens get the wide doorway (the same rule as in meenakari.css). */
const WIDE = "(min-aspect-ratio: 23/20)";

/** Two drawings of the same piece, one for upright and one for landscape screens. Only the one in use is loaded; `later`: the picture is hardly missed on a slow line; `lazy`: it stands far down the page. */
export function StagePic({ upright, wide, sizes, wideSizes, className, later, lazy }: { upright: ArtName; wide: ArtName; sizes?: string; wideSizes?: string; className: string; later?: boolean; lazy?: boolean }) {
  const [width, height] = art[upright].box;
  return (
    <picture>
      <source media={WIDE} type="image/avif" srcSet={srcSet(wide, "avif")} sizes={wideSizes} />
      <source media={WIDE} type="image/webp" srcSet={srcSet(wide, "webp")} sizes={wideSizes} />
      <source type="image/avif" srcSet={srcSet(upright, "avif")} sizes={sizes} />
      <img className={className} src={src(upright)} srcSet={art[upright].w.length > 1 ? srcSet(upright, "webp") : undefined} sizes={sizes} width={width} height={height} alt="" aria-hidden fetchPriority={later || lazy ? undefined : "high"} loading={lazy ? "lazy" : undefined} decoding="async" draggable={false} />
    </picture>
  );
}

/** Enamel wall, and the kalash niches that fill the sides of wide screens. */
export function Backdrop() {
  return (
    <>
      <div className="mee-wall" />
      <i className="mee-niche" />
      <i className="mee-niche mee-niche-r" />
    </>
  );
}

/** Doorway, jewelled belt, peacocks and lamp. The opening and the first screen both draw it in the same place. */
export function Front() {
  return (
    <div className="mee-front" aria-hidden>
      <div className="mee-door">
        <StagePic upright="door-m" wide="door-d" className="mee-door-art" sizes="(max-width: 599px) 100vw, min(100vw, 47vh)" wideSizes="min(131vh, 98vw)" />
      </div>
      <div className="mee-belt" />
      <StagePic upright="figures-m" wide="figures-d" className="mee-birds" sizes="(max-width: 599px) 100vw, min(100vw, 47vh)" wideSizes="min(118vh, 89vw)" />
    </div>
  );
}

/** The three flames and their glow. Without `still` they flicker while they are on screen. */
export function Lamp({ still }: { still?: boolean }) {
  return (
    <div className="mee-lamp" data-flicker={still ? undefined : ""} aria-hidden>
      <i className="mee-glow" />
      <i className="mee-flame" />
      <i className="mee-flame" />
      <i className="mee-flame" />
    </div>
  );
}

const KINDS = [0, 2, 1, 0, 1, 2];
/** 49 pearl strings for landscape screens; upright screens show every second one. Where each hangs follows from its place `q`, -1 to 1. */
const STRINGS = Array.from({ length: 49 }, (_, i) => {
  const q = i / 24 - 1, n = (v: number) => +v.toFixed(4);
  return {
    kinds: `mee-w${KINDS[i % 6]} mee-u${KINDS[(i >> 1) % 6]}`,
    vars: { "--q": n(q), "--arc": n(1 - Math.sqrt(1 - q * q)), "--side": q < 0 ? -1 : 1, "--odd": i % 2, "--odd-u": (i >> 1) % 2 } as CSSProperties,
  };
});

export function Strings() {
  return (
    <div className="mee-strings" aria-hidden>
      {STRINGS.map((s, i) => (
        <i key={i} className={`mee-string ${s.kinds}`} style={s.vars} />
      ))}
    </div>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="mee-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("mee-names", className)} data-script={fit.script} data-stacked={fit.stacked || undefined} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="mee-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

// ───────────────────────────── frames ─────────────────────────────

const FRAMES = {
  bride: { art: "portrait-a", empty: "letter-a" },
  groom: { art: "portrait-b", empty: "letter-b" },
  large: { art: "frame", empty: "frame" },
  small: { art: "frame-s", empty: "frame-s" },
} as const;

/** A photograph in a pendant frame. Without a photograph the couple's frames show enamel with the initial. */
export function Frame({ kind, photo, alt = "", treatment, letter, sizes, className }: { kind: keyof typeof FRAMES; photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; sizes?: string; className?: string }) {
  return (
    <span className={cn("mee-frame", `mee-frame-${kind}`, className)}>
      {photo && (
        <span className="mee-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        </span>
      )}
      <Pic name={FRAMES[kind][photo ? "art" : "empty"]} sizes={sizes} className="mee-frame-art" />
      {!photo && letter && (
        <span className="mee-letter" data-script={letter.script} aria-hidden>
          {letter.text}
        </span>
      )}
    </span>
  );
}

/** Photos are uploads (https) or files of this site. */
export const photoUrl = (u: string | null | undefined): string | null => safeUrl(u) ?? (u && /^\/(?!\/)/.test(u) ? u : null);

// ───────────────────────────── which sections show, and how they meet ─────────────────────────────

/** The place of the wedding: the project's venue, otherwise where the ceremony is held. */
export function weddingPlace(d: WeddingData): { name: string | null; address: string | null; mapsUrl: string | null } | null {
  if (d.venue?.name || d.venue?.address) return d.venue;
  const e = d.events.find((x) => x.kind === "ceremony" && (x.venue || x.address));
  return e ? { name: e.venue, address: e.address, mapsUrl: e.mapsUrl } : null;
}

/** Photos of the gallery: the main photograph first, each only once. */
export function albumPhotos(d: WeddingData): { url: string; caption?: string }[] {
  const all = [...(d.heroImage ? [{ url: d.heroImage, alt: d.gallery.find((g) => g.url === d.heroImage)?.alt }] : []), ...d.gallery];
  const seen = new Set<string>();
  return all.flatMap((g) => {
    const url = photoUrl(g.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{ url, caption: g.alt }];
  });
}

const filled = (v: Parameters<typeof tr>[0]) => tr(v, "en").trim().length > 0;

/** Does this section have anything to show? A section without content is left out completely. */
export function hasContent(key: SectionKey, d: WeddingData): boolean {
  switch (key) {
    case "welcome": return filled(d.welcome);
    case "countdown": return !!weddingMoment(d);
    case "timeline": return d.events.length > 0;
    case "rituals": return !!d.rituals?.length;
    case "story": return !!d.storyMilestones?.length || filled(d.story);
    case "gallery": return albumPhotos(d).length > 0;
    case "venue": return !!weddingPlace(d);
    case "travel": return !!d.travel?.length;
    case "dresscode": return d.events.some((e) => e.dressCode?.trim() || e.colors?.length);
    case "family": return d.families.some((f) => f.members.length > 0);
    case "rsvp": return d.rsvp.enabled;
    case "contact": return d.contacts.length > 0;
    default: return true;
  }
}

export type Ground = "ivory" | "garnet" | "peacock";
const DARK: Partial<Record<SectionKey, Ground>> = { countdown: "garnet", family: "garnet", footer: "garnet", rituals: "peacock", gallery: "peacock" };
export const groundOf = (key: SectionKey): Ground => DARK[key] ?? "ivory";

/** What stands before and after a section on this page. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "meenakari" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "meenakari" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Meenakari section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "meenakari") === at,
  };
}

/** Icon or number on an enamel coin. */
export function Coin({ kind, children }: { kind: "peacock" | "garnet" | "gold"; children: ReactNode }) {
  return (
    <span className={`mee-coin mee-coin-${kind}`} aria-hidden>
      <Pic name={`coin-${kind}`} />
      <span>{children}</span>
    </span>
  );
}
