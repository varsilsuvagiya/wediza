import { z } from "zod";
import { photoTreatments, travelIcons } from "@/templates/engine/types";

/** Localized text: each language optional. */
const l10n = (max: number) =>
  z.object({ en: z.string().trim().max(max).optional(), gu: z.string().trim().max(max).optional(), hi: z.string().trim().max(max).optional() }).transform((v) =>
    Object.fromEntries(Object.entries(v).filter(([, s]) => s)),
  );

export const blessingPresets = {
  ganesh: { label: "Shri Ganesh (Vakratunda)", text: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥" },
  mangalam: { label: "Mangalam Bhagwan Vishnu", text: "मङ्गलम् भगवान विष्णुः मङ्गलम् गरुडध्वजः ।\nमङ्गलम् पुण्डरीकाक्षः मङ्गलाय तनो हरिः ॥" },
  jain: { label: "Jain (Mangalam Bhagwan Veero)", text: "मंगलं भगवान वीरो, मंगलं गौतमो गणी ।\nमंगलं स्थूलिभद्राद्या, जैन धर्मोऽस्तु मंगलम् ॥" },
  shree: { label: "॥ શ્રી ગણેશાય નમઃ ॥ (short)", text: "॥ श्री गणेशाय नमः ॥" },
} as const;
export type BlessingPreset = keyof typeof blessingPresets;

const uuid = z.string().uuid();
const phone = z.string().trim().regex(/^\+[1-9]\d{6,14}$/, "Use international format, e.g. +919825012345");

const httpsLink = z.string().trim().max(300).url("Use a full link starting with https://").startsWith("https://", "Use a full link starting with https://").or(z.literal(""));

export const siteContentSchema = z.object({
  names: z.object({ bride: l10n(120), groom: l10n(120) }),
  parents: z.object({ bride: l10n(200), groom: l10n(200) }),
  city: l10n(100),
  welcome: l10n(1500),
  story: l10n(3000),
  invitation: l10n(2000),
  blessing: z.union([z.enum(Object.keys(blessingPresets) as [BlessingPreset, ...BlessingPreset[]]), z.literal("none"), z.literal("custom")]),
  blessing_custom: z.string().trim().max(500).optional(),
  families: z.array(z.object({ title: l10n(100), members: z.array(z.string().trim().min(1).max(120)).max(30) })).max(4),
  contacts: z.array(z.object({ name: z.string().trim().min(1).max(80), phone, role: l10n(80) })).max(4),
  rsvp_enabled: z.boolean(),
  rsvp_deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  hero_upload_id: uuid.nullable(),
  bride_photo_id: uuid.nullable(),
  groom_photo_id: uuid.nullable(),
  gallery_upload_ids: z.array(uuid).max(24),
  music_path: z.string().regex(/^w\/[0-9a-f-]{36}\/music-[0-9a-f-]{36}\.mp3$/).nullable(),
  music_title: z.string().trim().max(120).optional(),
  story_milestones: z
    .array(z.object({ label: l10n(80), title: l10n(120), text: l10n(800), photo_ids: z.array(uuid).max(2) }))
    .max(8)
    .optional(),
  rituals: z.array(z.object({ title: l10n(80), native: z.string().trim().max(60).optional(), text: l10n(600) })).max(14).optional(),
  travel: z.array(z.object({ icon: z.enum(travelIcons), title: l10n(80), text: l10n(500) })).max(6).optional(),
  closing: l10n(400).optional(),
  /** Invitation extras some templates print: whose blessings (deity, kuldevi) and the grandparents who invite. */
  blessed_by: l10n(200).optional(),
  grandparents: l10n(300).optional(),
  hashtag: z.string().trim().max(40).regex(/^(#[\p{L}\p{N}_]+)?$/u, "Use one hashtag, e.g. #DhruvKiKavya").optional(),
  /** Site-wide photo treatment and per-photo overrides (keyed by upload id). Display only. */
  photo_treatment: z.enum(photoTreatments).optional(),
  photo_treatments: z.record(uuid, z.enum(photoTreatments)).optional(),
  /** Short caption per gallery photo (keyed by upload id); shown by templates that caption photos and used as the image's alt text. */
  photo_captions: z.record(uuid, z.string().trim().max(80)).optional(),
  /** Birth announcement only: facts of the birth. The parents are parents.groom; no name is printed. */
  birth: z
    .object({
      gender: z.enum(["boy", "girl"]).nullable().optional(),
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM").or(z.literal("")).optional(),
      weight: l10n(40).optional(),
      length: l10n(40).optional(),
      photo_position: z.enum(["top", "middle", "bottom"]).optional(),
    })
    .optional(),
  /** Grand opening only: details of the business. Its name is names.groom. */
  business: z
    .object({
      category: l10n(80).optional(),
      tagline: l10n(120).optional(),
      owner: l10n(120).optional(),
      chief_guest: l10n(120).optional(),
      inauguration: l10n(160).optional(),
      offer: l10n(120).optional(),
      logo_upload_id: uuid.nullable().optional(),
      website: httpsLink.optional(),
      socials: z.array(httpsLink).max(3).transform((v) => v.filter(Boolean)).optional(),
    })
    .optional(),
});
export type SiteContent = z.output<typeof siteContentSchema>;
export type SiteContentInput = z.input<typeof siteContentSchema>;

export function blessingText(c: Pick<SiteContent, "blessing" | "blessing_custom">): string | null {
  if (c.blessing === "none") return null;
  if (c.blessing === "custom") return c.blessing_custom || null;
  return blessingPresets[c.blessing].text;
}

export const publishSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "At least 3 characters")
      .max(60)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and single hyphens"),
    visibility: z.enum(["public", "unlisted", "password"]),
    password: z.string().max(100).optional(),
  })
  .refine((v) => v.visibility !== "password" || !v.password || v.password.length >= 4, { message: "At least 4 characters", path: ["password"] });

/** Slugs that would collide with app routes or look official. */
export const reservedSlugs = new Set(["admin", "api", "demo", "preview", "w", "f", "p", "print", "login", "wediza", "test", "www"]);
