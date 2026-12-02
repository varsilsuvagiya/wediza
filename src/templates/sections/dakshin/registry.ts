import type { TemplateSections } from "../extension";
import {
  DakshinCountdown,
  DakshinDressCode,
  DakshinFamily,
  DakshinFooter,
  DakshinHero,
  DakshinTimeline,
  DakshinVenue,
} from "./sections";

/** Dakshin section designs. The rest (RSVP, gallery, story, contact…) fall back to the shared "gulbahar" design. */
export const dakshinSections: TemplateSections = {
  hero: DakshinHero,
  countdown: DakshinCountdown,
  timeline: DakshinTimeline,
  dresscode: DakshinDressCode,
  family: DakshinFamily,
  venue: DakshinVenue,
  footer: DakshinFooter,
};
