import type { TemplateSections } from "../extension";
import { FilmyBoxOffice, FilmyCertificate, FilmyCredits, FilmyEnd, FilmyHero, FilmyPlot, FilmyReviews, FilmySoundtrack, FilmyStills, FilmyTrailer } from "./sections";

/**
 * Filmy Forever sections. The page is a film release, so the engine's slots are used as its blocks: hero = poster, countdown = certificate
 * + the "now showing" marquee with the countdown, family = cast & crew (credits), story = the plot, invitation = the trailer, gallery =
 * stills (+ the interval), timeline = the original soundtrack (events), rsvp = box office, contact = early reviews, footer = the end.
 */
export const filmySections: TemplateSections = {
  hero: FilmyHero,
  countdown: FilmyCertificate,
  family: FilmyCredits,
  story: FilmyPlot,
  invitation: FilmyTrailer,
  gallery: FilmyStills,
  timeline: FilmySoundtrack,
  rsvp: FilmyBoxOffice,
  contact: FilmyReviews,
  footer: FilmyEnd,
};
