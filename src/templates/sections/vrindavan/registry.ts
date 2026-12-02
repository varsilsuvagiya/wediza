import type { TemplateSections } from "../extension";
import {
  VrindavanCountdown,
  VrindavanFamily,
  VrindavanFooter,
  VrindavanHero,
  VrindavanInvitation,
  VrindavanTimeline,
  VrindavanVenue,
  VrindavanWelcome,
} from "./sections";

/** Vrindavan section designs. The rest (RSVP, gallery, story…) fall back to the shared "gulbahar" design. */
export const vrindavanSections: TemplateSections = {
  hero: VrindavanHero,
  invitation: VrindavanInvitation,
  welcome: VrindavanWelcome,
  countdown: VrindavanCountdown,
  timeline: VrindavanTimeline,
  family: VrindavanFamily,
  venue: VrindavanVenue,
  footer: VrindavanFooter,
};
