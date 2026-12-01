import type { TemplateSections } from "../extension";
import {
  GlasshouseCountdownSection,
  GlasshouseCouple,
  GlasshouseFamily,
  GlasshouseFooter,
  GlasshouseGallery,
  GlasshouseHero,
  GlasshouseStory,
  GlasshouseTimeline,
  GlasshouseVenue,
} from "./sections";

/** Garden Romance section designs. Sections not listed (RSVP, contact…) fall back to the "shwet" design. */
export const glasshouseSections: TemplateSections = {
  hero: GlasshouseHero,
  couple: GlasshouseCouple,
  story: GlasshouseStory,
  timeline: GlasshouseTimeline,
  venue: GlasshouseVenue,
  countdown: GlasshouseCountdownSection,
  gallery: GlasshouseGallery,
  family: GlasshouseFamily,
  footer: GlasshouseFooter,
};
