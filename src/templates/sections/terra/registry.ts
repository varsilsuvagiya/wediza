import type { TemplateSections } from "../extension";
import {
  TerraCountdownSection,
  TerraCouple,
  TerraFamily,
  TerraFooter,
  TerraGallery,
  TerraHero,
  TerraStory,
  TerraTimeline,
  TerraVenue,
} from "./sections";

/** Terra Modern section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const terraSections: TemplateSections = {
  hero: TerraHero,
  couple: TerraCouple,
  story: TerraStory,
  countdown: TerraCountdownSection,
  timeline: TerraTimeline,
  venue: TerraVenue,
  gallery: TerraGallery,
  family: TerraFamily,
  footer: TerraFooter,
};
