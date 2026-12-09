import type { ComponentType } from "react";
import type { SiteLocale } from "../../engine/types";

/** Pages of the traditional kankotri, in order: cover, invitation, one or more of events/family, then free pages. */
export type TraditionalPageKind = "cover" | "invitation" | "events" | "family" | "page";

/** A box on the page in reference px (`--k-u`: 1/559 of the page width; an A4 or A5 page is 559 × 791). */
export type Box = { top: number; left: number; right: number; bottom: number };

export type TraditionalTokens = {
  /** Invocations, titles, event names. */
  title: string;
  /** Paragraphs and lists. */
  text: string;
  /** The couple's names, dates and other highlights. */
  name: string;
  /** Section badges: background and ink. */
  label: string;
  labelInk: string;
  /** Rules beside the date and between event columns. */
  rule: string;
  /** Font stacks (Latin first, then Gujarati and Devanagari so each script gets its own face). */
  fontTitle: string;
  fontText: string;
  fontName: string;
};

/**
 * What a template supplies to print the traditional kankotri in its own look: colours and fonts, the page artwork (painting,
 * border, scenery), the text window on each page and, optionally, the ornament under titles and the cover monogram. Structure
 * and wording come from the shared engine (pages.tsx), so every template prints the same traditional content.
 */
export type TraditionalSkin = {
  tokens: TraditionalTokens | ((locale: SiteLocale) => TraditionalTokens);
  /** Artwork behind the text (fills the page). `index` counts pages of the same kind (events 0, 1 …) so the art can vary. */
  Art: ComponentType<{ kind: TraditionalPageKind; index: number }>;
  /** Where the text goes on a page of this kind. */
  window: (kind: TraditionalPageKind, index: number) => Box;
  /** Base text size in reference px (default 13); the text then shrinks to fit its window when needed. */
  base?: number;
  Ornament?: ComponentType;
  Monogram?: ComponentType<{ a: string; b: string }>;
};
