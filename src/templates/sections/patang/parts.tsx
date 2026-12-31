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
 * The first screen: sky, clouds and far kites, the rooftops, and the two kites that carry the words, with their strings. The first screen and
 * the opening draw the same layers in the same places, so that the opening ends exactly on the first screen.
 */
export function Stage({ words, marks, children }: { words: ReactNode; /** The two names as printed: each kite wears one initial. */ marks: [string, string]; children?: ReactNode }) {
  const [a, b] = marks.map((name) => Array.from(new Intl.Segmenter().segment(name.trim()), (s) => s.segment)[0] ?? "");
  return (
    <div className="ptg-stage">
      <div className="ptg-flock" aria-hidden />
      <div className="ptg-clouds" aria-hidden>
        <Pic name="cloud" className="ptg-cloud" eager />
        <Pic name="cloud" className="ptg-cloud ptg-cloud-low" eager />
      </div>
      <div className="ptg-board">
        <div className="ptg-lift">
          <svg className="ptg-threads" viewBox="0 0 390 740" aria-hidden focusable="false">
            <path d="M78 146Q60 380 14 640M312 134Q332 370 376 628M80 146L170 204M310 134L220 204" />
          </svg>
          <span className="ptg-lead ptg-lead-a"><Pic name="kite-red" sizes="(max-width: 767px) 130px, 170px" eager /><b>{a}</b></span>
          <span className="ptg-lead ptg-lead-b"><Pic name="kite-teal" sizes="(max-width: 767px) 120px, 160px" eager /><b>{b}</b></span>
          <div className="ptg-words">{words}</div>
        </div>
      </div>
      <div className="ptg-roofs" aria-hidden />
      {children}
    </div>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="ptg-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("ptg-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="ptg-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A photograph in the round window of a large paper kite. Without a photograph the window shows the initial. */
export function KitePhoto({ photo, alt = "", treatment, letter, sizes }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; sizes?: string }) {
  return (
    <span className="ptg-kitephoto">
      <span className="ptg-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="ptg-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
        )}
      </span>
      <Pic name="frame" sizes={sizes} className="ptg-frame-art" />
    </span>
  );
}

/** A photograph pasted on white paper, for the story and the families. */
export function Print({ photo, alt = "", treatment }: { photo: string; alt?: string; treatment?: string }) {
  return (
    <span className="ptg-print">
      {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
      <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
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

/** "paper" is kite paper white, "sky" the winter blue, "dusk" the evening of the lanterns. */
export type Ground = "paper" | "sky" | "dusk";
const SKY: SectionKey[] = ["timeline", "rituals", "story", "family", "travel"];
const DUSK: SectionKey[] = ["countdown", "rsvp", "footer"];
export const groundOf = (key: SectionKey): Ground => (SKY.includes(key) ? "sky" : DUSK.includes(key) ? "dusk" : "paper");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "patang" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "patang" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Patang section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "patang") === at,
  };
}
