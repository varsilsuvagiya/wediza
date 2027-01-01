import { z } from "zod";

/**
 * Occasions: what an invitation is for (wedding, engagement, baby shower, …).
 * They are rows in the `occasions` table, managed at /admin/occasions, so a new one needs no code.
 * A project is still a `weddings` row whatever its occasion; `weddings.occasion` says which one.
 * Not to be confused with `template_categories`, which describes a design's style.
 */

export const DEFAULT_OCCASION = "wedding";
/** Shop, office or clinic openings: the first person is the business, and its details are `content.site.business`. */
export const BUSINESS_OCCASION = "grand-opening";
/** Birth announcements: the first person is only the project's label for the admin (the card never prints a name), the date is the birth date, the facts are `content.site.birth`. */
export const BIRTH_OCCASION = "birth-announcement";

const required = (max: number) => z.string().trim().min(1, "Required").max(max);
/** English is required; Gujarati and Hindi fall back to it. */
export const occasionTextSchema = z.object({
  en: required(80),
  gu: z.string().trim().max(80).default(""),
  hi: z.string().trim().max(80).default(""),
});
export type OccasionText = z.infer<typeof occasionTextSchema>;

export const occasionStatuses = ["draft", "active", "archived"] as const;
export type OccasionStatus = (typeof occasionStatuses)[number];

/** Columns of `weddings` that hold the names, in the order of `Occasion.people`. */
export const personColumns = ["groom_name", "bride_name"] as const;

/** Form fields an occasion may switch off by default (the admin can still enable them per form). */
export const optionalFormFields = ["groom_parents", "bride_parents", "wedding_time", "events", "styles", "color_palette", "reference_images", "couple_photos", "family_photos", "music", "special_message"] as const;

export const occasionSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens").max(40),
  name: occasionTextSchema,
  /** One or two people the invitation is about. The first is stored in groom_name, the second in bride_name. */
  people: z.array(occasionTextSchema).min(1, "Add at least one person").max(2),
  date_label: occasionTextSchema,
  /** Suggested functions. Empty: the built-in list (Haldi, Mehndi, …) for the wedding, free text for any other occasion. */
  functions: z.array(occasionTextSchema).max(20),
  hidden_fields: z.array(z.enum(optionalFormFields)),
  /** Offer the printed kankotri. */
  kankotri: z.boolean(),
  status: z.enum(occasionStatuses),
  sort_order: z.number().int().min(0).max(9999),
});
export type Occasion = z.infer<typeof occasionSchema>;

/** Used when the table can't be read, and for every project made before occasions existed. */
export const weddingOccasion: Occasion = {
  slug: DEFAULT_OCCASION,
  name: { en: "Wedding", gu: "લગ્ન", hi: "विवाह" },
  people: [
    { en: "Groom", gu: "વર", hi: "वर" },
    { en: "Bride", gu: "કન્યા", hi: "वधू" },
  ],
  date_label: { en: "Wedding date", gu: "લગ્ન તારીખ", hi: "विवाह तिथि" },
  functions: [],
  hidden_fields: [],
  kankotri: true,
  status: "active",
  sort_order: 0,
};

export function occasionText(t: OccasionText, locale: "en" | "gu" | "hi"): string {
  return t[locale] || t.en;
}

/** Project title: "Dhruv & Kavya", one name when there is only one, otherwise the fallback (usually the code). */
export function projectTitle(p: { groom_name: string | null; bride_name: string | null }, fallback: string): string {
  return [p.groom_name, p.bride_name].filter(Boolean).join(" & ") || fallback;
}
