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

/** A template's Kankotri: which designs it is for, and its look for the traditional card (the default skin without one). */
export type KankotriStyle = {
  match: (config: ResolvedConfig) => boolean;
  Traditional?: TraditionalSkin;
};
