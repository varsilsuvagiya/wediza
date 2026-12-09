import { z } from "zod";

/**
 * Content of the traditional kankotri (the Gujarati digital card: cover, વિવાહ સંસ્કાર, અનેરા ઉત્સવો, family lists and
 * free pages). Stored in `weddings.content.kankotri`. Every text is per language; an empty text is generated from the
 * wedding data in that language (see defaults.ts), so a project with no kankotri content still prints a full card.
 */

const l10n = (max: number) =>
  z
    .object({ en: z.string().trim().max(max).optional(), gu: z.string().trim().max(max).optional(), hi: z.string().trim().max(max).optional() })
    .transform((v) => Object.fromEntries(Object.entries(v).filter(([, s]) => s)) as Partial<Record<"en" | "gu" | "hi", string>>);

const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const block = z.object({ title: l10n(120), text: l10n(3000) });

/** Deity shown at the head of the pages (painted medallion or symbol); `custom` uses the uploaded image. */
export const DEITIES = ["ganesh", "radha-krishna", "shiv-parvati", "ram-darbar", "hanuman", "lakshmi", "saraswati", "mataji", "om", "swastik", "kalash", "trishul", "custom", "none"] as const;
export type Deity = (typeof DEITIES)[number];

/** Illustrated marks for the functions (mandap, haldi bowl, dandiya, horse of the jaan …). */
export const EVENT_ICONS = ["mandap", "ganesh", "haldi", "mehndi", "garba", "sangeet", "wedding", "reception", "dinner", "baraat", "hastmelap", "mameru", "ring", "puja", "none"] as const;
export type EventIcon = (typeof EVENT_ICONS)[number];

/** A photo: "" picks one from the project automatically, "none" prints none, else an https URL or a site path. */
const photoRef = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v === "none" || /^https:\/\//i.test(v) || /^\/[^/\\]/.test(v), "Use an https:// link or a site path")
  .default("");

const person = z.object({ name: l10n(80).default({}), parents: l10n(300).default({}) }).default({ name: {}, parents: {} });

export const kankotriContentSchema = z.object({
  /** Whose family sends the card: their child is named first and their parents in the opening paragraph. */
  side: z.enum(["bride", "groom"]).default("bride"),
  /** Lines over the cover title, e.g. "॥ શ્રી ગણેશાય નમઃ ॥", "॥ શ્રીનાથજી બાવા સત્ય છે ॥". */
  invocations: z.array(l10n(120)).max(4).default([]),
  cover_title: l10n(60).default({}),
  /** "Isha Weds Urjit"; empty: the two first names. */
  couple_line: l10n(120).default({}),
  /** Prints "વ્હાલા સ્નેહીશ્રી, ________" for the guest's name. */
  guest_line: z.boolean().default(true),
  invitation: z
    .object({
      invocation: l10n(120).default({}),
      title: l10n(80).default({}),
      /** Opening paragraph up to the host child's name (kuldevi, host parents). */
      lead: l10n(1500).default({}),
      /** Words between the two names, e.g. "ના શુભ લગ્ન". */
      connector: l10n(60).default({}),
      /** Paragraph after the second name (native place, other parents, the request to come). */
      after: l10n(1500).default({}),
      bride_prefix: l10n(20).default({}),
      groom_prefix: l10n(20).default({}),
    })
    .default({ invocation: {}, title: {}, lead: {}, connector: {}, after: {}, bride_prefix: {}, groom_prefix: {} }),
  /** નિમંત્રક: the inviting family and town. */
  inviter: z.object({ title: l10n(40).default({}), text: l10n(300).default({}) }).default({ title: {}, text: {} }),
  events: z
    .object({
      invocation: l10n(120).default({}),
      title: l10n(80).default({}),
      venue_title: l10n(60).default({}),
      /** Venue text; empty: the venue's name and address. */
      venue_text: l10n(500).default({}),
      /** Short place word after an event's time, keyed by event id ("સમાજે"). */
      notes: z.record(z.string().max(64), l10n(60)).default({}),
      /** Illustrated mark per function, keyed by event id; absent: chosen from the function's kind and name. */
      icons: z.record(z.string().max(64), z.enum(EVENT_ICONS)).default({}),
    })
    .default({ invocation: {}, title: {}, venue_title: {}, venue_text: {}, notes: {}, icons: {} }),
  /** Tithi line per wedding day (YYYY-MM-DD); empty: computed (Vikram Samvat, Amanta month). */
  tithis: z.record(ymd, l10n(100)).default({}),
  family: z
    .object({
      invocation: l10n(120).default({}),
      /** One name per line; "Name A | Name B" sets two names side by side (husband and wife). Empty list: the website's family groups. */
      sections: z.array(z.object({ title: l10n(80), members: l10n(4000) })).max(10).default([]),
    })
    .default({ invocation: {}, sections: [] }),
  /** Deity at the head of the pages. */
  deity: z
    .object({ kind: z.enum(DEITIES).default("ganesh"), image: photoRef, every_page: z.boolean().default(true) })
    .default({ kind: "ganesh", image: "", every_page: true }),
  /** Titles in brush calligraphy (Shrikhand in Gujarati, Tillana in Hindi) or the template's own title face. */
  title_style: z.enum(["calligraphy", "plain"]).default("calligraphy"),
  /** Couple photo on the cover; family photo on the closing page. */
  photos: z.object({ cover: photoRef, closing: photoRef }).default({ cover: "", closing: "" }),
  /** Closing page: the family photo with "આપની પ્રતિક્ષામાં …" and the OK-reply request. */
  closing: z.object({ enabled: z.boolean().default(true), title: l10n(120).default({}), text: l10n(1500).default({}) }).default({ enabled: true, title: {}, text: {} }),
  /** Sajode: a second couple married at the same ceremony (names, parents, their own paragraph). */
  sajode: z
    .object({ enabled: z.boolean().default(false), bride: person, groom: person, after: l10n(1500).default({}) })
    .default({ enabled: false, bride: { name: {}, parents: {} }, groom: { name: {}, parents: {} }, after: {} }),
  /** Photo page ("અમારી યાદગાર પળો"): 1-6 couple photos in frames, printed after the functions when any are chosen. */
  gallery: z
    .object({ title: l10n(80).default({}), photos: z.array(photoRef).max(6).default([]) })
    .default({ title: {}, photos: [] }),
  /** Location links: the venue's clickable link and QR code (for printed copies), and links for functions held elsewhere. */
  maps: z
    .object({
      venue_link: z.boolean().default(true),
      venue_qr: z.boolean().default(true),
      event_links: z.boolean().default(true),
      /** Replaces the venue's map link (e.g. a Google Maps share link); empty: the project's link, else a search for the venue. */
      venue_url: z.string().trim().max(2000).default(""),
    })
    .default({ venue_link: true, venue_qr: true, event_links: true, venue_url: "" }),
  /** Free pages after the family lists (છોટીસી અભિલાષા, ફર્મ, અવસરનું આંગણું, ક્ષમા યાચના, a poem…). */
  pages: z.array(z.object({ invocation: l10n(120).default({}), blocks: z.array(block).max(6) })).max(5).default([]),
});

export type KankotriContent = z.output<typeof kankotriContentSchema>;
export type KankotriContentInput = z.input<typeof kankotriContentSchema>;

/** Saved content, or the empty content when none is saved or it no longer validates. */
export function kankotriContentOf(raw: unknown): KankotriContent {
  const parsed = kankotriContentSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : kankotriContentSchema.parse({});
}
