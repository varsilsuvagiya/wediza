import type { ComponentType, ReactNode } from "react";
import type { ResolvedConfig, SectionKey, SiteLocale } from "../engine/types";
import type { SectionProps } from "./shared";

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

/** Optional Kankotri style. Every member is optional except `match`. */
export type KankotriStyle = {
  match: (config: ResolvedConfig) => boolean;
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
};
