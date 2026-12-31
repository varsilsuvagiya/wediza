import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SectionKey, WeddingData } from "../../engine/types";
import { safeUrl, tr } from "../../engine/style";
import { weddingMoment } from "../dsi/format";
import type { SectionProps } from "../shared";
import { art, src, srcSet, type ArtName } from "./art";
import type { NameFit, Script } from "./fit";
import { sparks } from "./sparks";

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

const SPARKS = sparks();

/** The brass havan kund with wood laid in it, and the fire in its mouth. The unlit kund has no flame. */
export function Fire({ lit = true, eager }: { lit?: boolean; eager?: boolean }) {
  return (
    <span className="agn-fire">
      <Pic name="kund" className="agn-kund" sizes="(max-width: 767px) 300px, 420px" eager={eager} />
      {lit && (
        <span className="agn-flame" data-flicker>
          <Pic name="flame" sizes="(max-width: 767px) 180px, 240px" eager={eager} />
        </span>
      )}
    </span>
  );
}

/**
 * The first screen: smoke, the toran, the names, seven sparks in an arc and the havan kund with its fire. The first screen and the opening
 * draw the same layers in the same places, so that the opening ends exactly on the first screen.
 */
export function Stage({ children, fire = true }: { children: ReactNode; fire?: boolean }) {
  return (
    <div className="agn-stage">
      <div className="agn-smoke" aria-hidden />
      <div className="agn-top" aria-hidden />
      <div className="agn-sparks" aria-hidden>
        {SPARKS.map((f, i) => (
          <i key={i} style={{ "--x": f.x - 195, "--y": f.y, "--d": `${f.delay}s` } as CSSProperties}>
            <Pic name="spark" eager />
          </i>
        ))}
      </div>
      {fire && <Fire eager />}
      {children}
    </div>
  );
}

/** Both names, cut into lines and sized by fitNames(). */
export function Names({ fit, and, as: Tag = "p", className }: { fit: NameFit; and: string; as?: "h1" | "p"; className?: string }) {
  const name = (lines: string[]) => (
    <span className="agn-n">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{l}</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <Tag className={cn("agn-names", className)} data-script={fit.script} style={fit.vars as CSSProperties}>
      {name(fit.a)} <span className="agn-amp">{and}</span> {name(fit.b)}
    </Tag>
  );
}

/** A photograph in an eight sided brass frame, the shape of the kund seen from above. Without a photograph the frame shows the initial. */
export function Frame({ photo, alt = "", treatment, letter, className }: { photo: string | null; alt?: string; treatment?: string; letter?: { text: string; script: Script }; className?: string }) {
  return (
    <span className={cn("agn-frame", className)}>
      <span className="agn-photo">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
          <img src={photo} alt={alt} loading="lazy" decoding="async" data-treatment={treatment} />
        ) : (
          letter && <span className="agn-letter" data-script={letter.script} aria-hidden>{letter.text}</span>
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

/** "paper" is ivory handmade paper, "ember" the dark smoke of the fire. */
export type Ground = "paper" | "ember";
const EMBER: SectionKey[] = ["rituals", "countdown", "gallery", "rsvp", "footer"];
export const groundOf = (key: SectionKey): Ground => (EMBER.includes(key) ? "ember" : "paper");

/** What stands before and after a section. The admin can reorder, hide and mix sections, so every join is decided here. */
export function neighbours(p: Pick<SectionProps, "config" | "data">, key: SectionKey) {
  const list = p.config.sections.filter((s) => s.enabled && (s.variant !== "agni" || hasContent(s.key, p.data)));
  const at = list.findIndex((s) => s.key === key);
  const side = (i: number): Ground | "hero" | "other" | "none" => (!list[i] ? "none" : list[i].variant !== "agni" ? "other" : list[i].key === "hero" ? "hero" : groundOf(list[i].key));
  return {
    before: side(at - 1),
    after: side(at + 1),
    /** The first Agni section of the page brings the music and share buttons. */
    first: list.findIndex((s) => s.variant === "agni") === at,
  };
}
