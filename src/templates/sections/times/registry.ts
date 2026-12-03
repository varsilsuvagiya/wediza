import type { TemplateSections } from "../extension";
import { TimesBack, TimesClassifieds, TimesFeatures, TimesFun, TimesGallery, TimesHero, TimesLetters, TimesStory } from "./sections";

/**
 * The Shaadi Times sections. The page is one newspaper sheet, so the engine's slots are used as the paper's blocks:
 * hero = masthead + front page, countdown = the three side columns, story, gallery, timeline = classifieds,
 * rituals = puzzle corner + horoscope, rsvp = letters to the editor, footer = back page.
 */
export const timesSections: TemplateSections = {
  hero: TimesHero,
  countdown: TimesFeatures,
  story: TimesStory,
  gallery: TimesGallery,
  timeline: TimesClassifieds,
  rituals: TimesFun,
  rsvp: TimesLetters,
  footer: TimesBack,
};
