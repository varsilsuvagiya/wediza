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

/** The strands of the first screen: place across the board, length in board px. Those marked `wide` hang on wide screens only. */
const HANGING: { side: "left" | "right"; at: number; len: number; wide?: boolean }[] = [
  { side: "left", at: 1, len: 400 },
  { side: "left", at: 30, len: 120 },
  { side: "right", at: 30, len: 180 },
  { side: "right", at: 1, len: 340 },
  { side: "left", at: 84, len: 260, wide: true },
  { side: "left", at: 140, len: 150, wide: true },
  { side: "right", at: 84, len: 190, wide: true },
  { side: "right", at: 140, len: 290, wide: true },
];

/**
 * The night of the wedding: jasmine swags and strands above, the moon with the words in it, the jasmine bush below. The first screen and the
 * opening draw the same layers in the same places, so that the opening ends exactly on the first screen.
 */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="mgr-stage">
      <Pic name="moon" className="mgr-moon" sizes="(max-aspect-ratio: 23/20) 110vw, 60vh" eager />
      {HANGING.map((s, i) => (
        <i key={i} className={cn("mgr-hung", s.wide && "mgr-wide-only")} data-side={s.side} style={{ "--at": s.at, "--len": s.len } as CSSProperties} aria-hidden />
      ))}
      <i className="mgr-swags" aria-hidden />
      <i className="mgr-bush" aria-hidden />
      {children}
    </div>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="mgr-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("mgr-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="mgr-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A round photograph inside a jasmine wreath. Without a photograph the wreath holds the initial. */
export function Wreath({ photo, alt = "", treatment, letter, sizes, className }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; sizes?: string; className?: string }) {
  return (
    <span className={cn("mgr-wreath", className)}>
      <span className="mgr-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="mgr-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
        )}
      </span>
      <Pic name="wreath" sizes={sizes} className="mgr-wreath-art" />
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

/** "night" is the starred sky, "pearl" the moonlit ivory. */
export type Ground = "night" | "pearl";
const PEARL: SectionKey[] = ["couple", "dresscode", "family", "travel", "contact"];
export const groundOf = (key: SectionKey): Ground => (PEARL.includes(key) ? "pearl" : "night");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "mogra" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "mogra" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Mogra section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "mogra") === at,
  };
}
