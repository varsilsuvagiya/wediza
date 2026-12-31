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

/**
 * One painted elephant: the body, and over it the trunk, a strip of eight drawings shown one at a time. The stylesheet decides which one
 * (hanging or raised) and steps through them when the opening runs.
 */
export function Elephant({ className, eager, sizes = "(max-width: 767px) 190px, 380px" }: { className?: string; eager?: boolean; sizes?: string }) {
  return (
    <span className={cn("gja-ele", className)} aria-hidden>
      <Pic name="body" sizes={sizes} eager={eager} />
      <span className="gja-trunk">
        {/* the strip is 960 units wide against the body's 260 */}
        <Pic name="trunks" sizes="(max-width: 767px) 700px, 1400px" eager={eager} />
      </span>
    </span>
  );
}

/** Half of the garland arch, drawn differently for tall and wide screens. */
export function Garland({ side, eager }: { side: "left" | "right"; eager?: boolean }) {
  const sizes = "(max-width: 767px) 200px, 360px", [w, h] = art["garland-tall"].box;
  const wide = "(min-aspect-ratio: 1/1)";
  return (
    <picture className={cn("gja-garland", `gja-garland-${side}`)}>
      <source media={wide} type="image/avif" srcSet={srcSet("garland-wide", "avif")} sizes={sizes} width={art["garland-wide"].box[0]} height={art["garland-wide"].box[1]} />
      <source media={wide} type="image/webp" srcSet={srcSet("garland-wide", "webp")} sizes={sizes} width={art["garland-wide"].box[0]} height={art["garland-wide"].box[1]} />
      <source type="image/avif" srcSet={srcSet("garland-tall", "avif")} sizes={sizes} />
      <img src={src("garland-tall")} srcSet={srcSet("garland-tall", "webp")} sizes={sizes} width={w} height={h} alt="" loading={eager ? undefined : "lazy"} decoding="async" draggable={false} />
    </picture>
  );
}

/**
 * The first screen: the canopy, the red carpet, the two elephants and the garland arch they hold, with the words inside it. The first screen
 * and the opening draw the same layers in the same places, so that the opening ends exactly on the first screen.
 */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="gja-stage">
      <div className="gja-canopy" aria-hidden />
      <div className="gja-carpet" aria-hidden />
      <div className="gja-board">
        <Garland side="left" eager />
        <Garland side="right" eager />
        <span className="gja-knot" aria-hidden><Pic name="knot" eager /></span>
        <Elephant className="gja-ele-left" eager />
        <Elephant className="gja-ele-right" eager />
        {children}
      </div>
    </div>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="gja-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("gja-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="gja-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A photograph in a gold palace arch. Without a photograph the arch shows the initial. */
export function Frame({ photo, alt = "", treatment, letter, className }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; className?: string }) {
  return (
    <span className={cn("gja-frame", className)}>
      <span className="gja-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="gja-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
        )}
      </span>
    </span>
  );
}

/** Photos are uploads (https) or files of this site. */
export const photoUrl = (u: string | null | undefined): string | null => safeUrl(u) ?? (u && /^\/(?!\/)/.test(u) ? u : null);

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

/** Ivory paper, or crimson brocade. */
export type Ground = "ivory" | "crimson";
const CRIMSON: SectionKey[] = ["timeline", "countdown", "gallery", "rsvp"];
export const groundOf = (key: SectionKey): Ground => (CRIMSON.includes(key) ? "crimson" : "ivory");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "gaja" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "gaja" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Gaja section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "gaja") === at,
  };
}
