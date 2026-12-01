import type { TemplateSections } from "../extension";
import {
  VelvetCountdownSection,
  VelvetCouple,
  VelvetFamily,
  VelvetFooter,
  VelvetGallery,
  VelvetHero,
  VelvetStory,
  VelvetTimeline,
  VelvetVenue,
  VelvetWelcome,
} from "./sections";

/** Velvet Maharaja section designs. Sections not listed (RSVP, contact, extras) fall back to "shwet". */
export const velvetSections: TemplateSections = {
  hero: VelvetHero,
  welcome: VelvetWelcome,
  couple: VelvetCouple,
  story: VelvetStory,
  countdown: VelvetCountdownSection,
  timeline: VelvetTimeline,
  venue: VelvetVenue,
  gallery: VelvetGallery,
  family: VelvetFamily,
  footer: VelvetFooter,
};
