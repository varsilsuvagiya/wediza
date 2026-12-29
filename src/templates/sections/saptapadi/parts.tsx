import { Fragment, type CSSProperties } from "react";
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

/** Landscape screens get the wide drawing (the same rule as in saptapadi.css). */
const WIDE = "(min-aspect-ratio: 23/20)";

/** The night mandap of the first screen with its name panel; only the drawing in use is loaded. */
export function Field() {
  return (
    <picture>
      <source media={WIDE} type="image/avif" srcSet={srcSet("field-d", "avif")} sizes="max(150vw, 214vh)" />
      <source media={WIDE} type="image/webp" srcSet={srcSet("field-d", "webp")} sizes="max(150vw, 214vh)" />
      <source type="image/avif" srcSet={srcSet("field-m", "avif")} sizes="max(100vw, min(167vw, 90vh))" />
      <img className="spt-arch" src={src("field-m")} srcSet={srcSet("field-m", "webp")} sizes="max(100vw, min(167vw, 90vh))" width={650} height={844} alt="" aria-hidden fetchPriority="high" decoding="async" draggable={false} />
    </picture>
  );
}

/** The altar with the sacred fire. */
export function Fire({ className }: { className?: string }) {
  return (
    <span className={cn("spt-fire", className)} aria-hidden>
      <span className="spt-glow" />
      <span className="spt-flame" data-flicker=""><Pic name="flame" eager /></span>
      <Pic name="kund" eager />
    </span>
  );
}

/** The seven heaps of rice, one for each step. */
export function Heaps({ className }: { className?: string }) {
  return (
    <span className={cn("spt-heaps", className)} aria-hidden>
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} style={{ "--i": i, "--far": Math.abs(i - 3) } as CSSProperties}>
          <Pic name="heap" eager />
        </i>
      ))}
    </span>
  );
}

/** The altar with its fire as one picture, above the closing words' border. */
export function Kalash({ className }: { className?: string }) {
  return (
    <span className={cn("spt-lamp", className)} aria-hidden>
      <Pic name="crest" sizes="132px" />
    </span>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="spt-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("spt-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="spt-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A photograph in a brass frame. Without a photograph the frame shows the initial. */
export function Frame({ photo, alt = "", treatment, letter, sizes, className }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; sizes?: string; className?: string }) {
  return (
    <span className={cn("spt-frame", className)}>
      <span className="spt-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="spt-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
        )}
      </span>
      <Pic name="frame" sizes={sizes} className="spt-frame-art" />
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

/** "marble" is ivory paper, "stone" is the night sky. */
export type Ground = "marble" | "stone";
const STONE: SectionKey[] = ["rituals", "countdown", "gallery", "family", "rsvp"];
export const groundOf = (key: SectionKey): Ground => (STONE.includes(key) ? "stone" : "marble");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "saptapadi" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "saptapadi" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Saptapadi section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "saptapadi") === at,
  };
}
