import type { ComponentType, ReactNode } from "react";
import type { ResolvedConfig, SectionKey, SiteLocale, WeddingData } from "../engine/types";
import type { SectionProps } from "./shared";
import type { TraditionalSkin } from "../kankotri/traditional/skin";

/**
 * Contract for self-contained templates (Midnight, Ivory, Velvet). Each template folder exports
 * these pieces; the shared engine files import them, so a template's work stays inside its folder.
 */

/** Sections the template designs itself; the rest fall back to the template's fallback base design. */
export type TemplateSections = Partial<Record<SectionKey, ComponentType<SectionProps>>>;

/** Props every template opening receives (rendered inside the shared Intro overlay). */
export type TemplateIntroProps = {
  opening: boolean;
  /** Reduced-motion preference. Unknown on the server: never let markup depend on it (use CSS motion-reduce:). */
  reduce: boolean;
  groom: string;
  bride: string;
  date: string;
  /** The wedding date as YYYY-MM-DD, for openings that print it in their own format. */
  isoDate?: string;
  /** The bride's name comes first. */
  brideFirst?: boolean;
  locale: SiteLocale;
  /** Texts a template's opening needs from the site's data (Filmy Forever: the presenter line, the title and the date line). */
  extra?: Record<string, string>;
  /** Call when the guest chooses to enter. */
  onOpen: () => void;
};

/** Everything a template's own Kankotri cover needs; text is already translated for the card's language. */
export type KankotriCoverProps = {
  config: ResolvedConfig;
  /** The whole wedding, for covers whose website hero prints template-specific fields (press, film, welcome, hashtag, events). */
  data: WeddingData;
  locale: SiteLocale;
  /** "two" (the cover also carries the invitation text), "booklet" (the invitation is on page 2) or "full" (the website's own page list, see `Pages`). */
  format: "two" | "booklet" | "full";
  size: "a5" | "a4" | "card";
  groom: string;
  bride: string;
  /** "Shri Ganeshaya Namah" in the card's language. Faith-specific: a template may ignore it. */
  invocation: string;
  /** Opening blessing or verse from the wedding data, if any. */
  blessing?: string;
  /** "Wedding Invitation" in the card's language. */
  title: string;
  /** The invitation paragraph (the couple's own, or the written default). */
  invitation: string;
  /** "Sunday, 20 February 2027". */
  date: string;
  /** The wedding date as YYYY-MM-DD, for covers that print it in their own format. */
  isoDate: string | null;
  city: string;
  /** Cover photo, if the wedding has one (already checked with safeUrl). */
  photo: string | null;
  /** The bride is named first. */
  brideFirst: boolean;
  /** Parents' lines, empty when not given. */
  groomParents: string;
  brideParents: string;
};

/** What a template's own page list receives: everything the cover gets, plus the QR code for the wedding site. */
export type KankotriPagesProps = KankotriCoverProps & {
  /** QR code (SVG markup, square, dark on white) that opens the wedding website; null when the wedding has no site yet. */
  qrSvg: string | null;
  /** QR code of the venue's map link (https), or null when the venue has none. */
  mapQrSvg: string | null;
};

/** Optional Kankotri style. Every member is optional except `match`. */
export type KankotriStyle = {
  match: (config: ResolvedConfig) => boolean;
  /**
   * Replaces page 1 of the "two" and "booklet" formats entirely (no frame, no inset): the component fills
   * the page (position:absolute; inset:0) and composes the cover itself, so it can reproduce the website's hero.
   * The single-page card and pages 2+ keep using Frame/Invocation/Marker/Qr.
   * Size units: `.k-root` defines `--k-u` (1 CSS px of a 559 px wide A5 page, scaled to the real page width) and
   * `--k-vw` (1% of the page width); write `calc(18 * var(--k-u))` where the website says 18px, so the cover scales
   * with A5/A4/card and matches the website hero rendered at 559 x 794.
   */
  Cover?: ComponentType<KankotriCoverProps>;
  /**
   * The "full invitation" format: the template's own list of print pages, mirroring the sections of its website
   * (cover, invitation, date, couple, families, events, story, gallery, venue, RSVP, finale), one or more pages per
   * section. Each returned node is ONE page: it must fill the page itself (see `KFit` in kankotri/fit.tsx, which gives a
   * 559 px wide virtual page scaled to A5/A4/card, so website CSS values can be used as they are). Interactive parts
   * become print versions (scratch card -> the revealed date, RSVP form -> QR code, map embed -> address + QR, music and
   * countdown -> omitted). Templates without `Pages` print "full" as the booklet.
   */
  Pages?: (p: KankotriPagesProps) => ReactNode[];
  /** Page frame drawn behind content; `page` is the page index. */
  Frame?: ComponentType<{ page: number }>;
  /** Replaces the Ganesh mark + invocation header. */
  Invocation?: ComponentType<{ text: string; groom: string; bride: string }>;
  /** Small marker cell at the start of each programme row. */
  Marker?: ComponentType<{ kind: string }>;
  /** Replaces the QR block (keep the code itself square). */
  Qr?: ComponentType<{ svg: string; caption: ReactNode }>;
  /** Class for the couple's names (default "k-script"); "k-display" uses the display font. */
  nameClass?: string;
  /** The template's look for the "traditional" format (the Gujarati digital kankotri); without one it uses the default skin. */
  Traditional?: TraditionalSkin;
};
