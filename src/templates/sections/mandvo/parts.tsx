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

/** The four posts of the mandvo in the order they are planted; the two far ones show on wide screens only. */
const POSTS = ["back-left", "back-right", "left", "right", "far-left", "far-right"] as const;

/**
 * The mandvo: rangoli floor, banana posts, turmeric canopy, leaf strings and clay pots, with whatever stands inside it. The first screen and
 * the opening draw the same layers in the same places, so that the opening ends exactly on the first screen.
 */
export function Mandvo({ children }: { children: ReactNode }) {
  return (
    <div className="mdv-stage">
      <span className="mdv-ground" aria-hidden />
      <span className="mdv-chowk" aria-hidden><Pic name="chowk" sizes="(max-width: 699px) 60vw, 320px" eager /></span>
      {POSTS.map((at, i) => (
        <span key={at} className="mdv-post" data-at={at} style={{ "--i": i % 4 } as CSSProperties} aria-hidden>
          <Pic name="post" sizes="(max-width: 699px) 45vw, 260px" eager />
        </span>
      ))}
      <span className="mdv-pots" data-at="left" aria-hidden><Pic name="pots" eager /></span>
      <span className="mdv-pots" data-at="right" aria-hidden><Pic name="pots" eager /></span>
      <span className="mdv-toran" aria-hidden />
      <span className="mdv-canopy" aria-hidden />
      {children}
    </div>
  );
}

/** The brass kalash above the closing words' border. */
export function Kalash({ className }: { className?: string }) {
  return (
    <span className={cn("mdv-lamp", className)} aria-hidden>
      <Pic name="kalash" sizes="100px" />
    </span>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="mdv-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("mdv-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="mdv-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A photograph in a leaf frame. Without a photograph the frame shows the initial. */
export function Frame({ photo, alt = "", treatment, letter, sizes, className }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; sizes?: string; className?: string }) {
  return (
    <span className={cn("mdv-frame", className)}>
      <span className="mdv-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="mdv-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
        )}
      </span>
      <Pic name="frame" sizes={sizes} className="mdv-frame-art" />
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

/** "marble" is morning cream, "stone" is deep leaf green. */
export type Ground = "marble" | "stone";
const STONE: SectionKey[] = ["rituals", "countdown", "gallery", "family", "rsvp"];
export const groundOf = (key: SectionKey): Ground => (STONE.includes(key) ? "stone" : "marble");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "mandvo" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "mandvo" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Mandvo section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "mandvo") === at,
  };
}
