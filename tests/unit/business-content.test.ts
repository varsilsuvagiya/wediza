import { describe, expect, it, vi } from "vitest";
import sharp from "sharp";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/storage", () => ({ signedUrls: vi.fn() }));
vi.mock("@/features/site/media", () => ({ previewMusicUrl: vi.fn() }));

import type { ProjectDetail } from "@/features/projects/queries";
import { mapSubmissionToWedding } from "@/features/inquiries/convert";
import { buildSubmissionSchema, enabledFields, formForOccasion, formSchemaZ } from "@/features/inquiries/form-schema";
import { siteContentSchema } from "@/features/site/schema";
import { normalizeImage } from "@/lib/images";
import { weddingOccasion, type Occasion } from "@/lib/occasions";
import { buildWeddingData, photoPlan, siteContentOf } from "@/templates/data.server";

const T = (en: string) => ({ en, gu: "", hi: "" });
const opening: Occasion = { ...weddingOccasion, slug: "grand-opening", name: T("Grand opening"), people: [T("Business name")], date_label: T("Opening date"), hidden_fields: ["groom_parents", "bride_parents"], kankotri: false };
const LOGO = "11111111-1111-4111-8111-111111111111";
const PHOTO = "22222222-2222-4222-8222-222222222222";
const answers = { business_category: "Dental clinic", chief_guest: "Dr. Solanki", website: "https://example.com", social_link: "" };

const project = (over: Record<string, unknown> = {}) =>
  ({
    occasion: "grand-opening", groom_name: "Smit Dental", bride_name: null, wedding_date: "2029-10-18", city: "Surat", events: [],
    content: mapSubmissionToWedding(answers).wedding.content,
    uploads: [{ id: PHOTO, kind: "couple", path: "b", bucket: "customer-private" }, { id: LOGO, kind: "custom", path: "a", bucket: "customer-private" }],
    ...over,
  }) as unknown as ProjectDetail;
const site = {
  names: { bride: {}, groom: { en: "Smit Dental" } }, parents: { bride: {}, groom: {} }, city: {}, welcome: {}, story: {}, invitation: {}, blessing: "none", families: [], contacts: [],
  rsvp_enabled: true, rsvp_deadline: null, hero_upload_id: null, bride_photo_id: null, groom_photo_id: null, gallery_upload_ids: [], music_path: null,
};

describe("grand opening form", () => {
  const form = formForOccasion(opening);
  const keys = enabledFields(form).map((f) => f.key);
  it("asks for the business and never for a couple", () => {
    expect(formSchemaZ.safeParse(form).success).toBe(true);
    expect(keys).toEqual(expect.arrayContaining(["groom_name", "business_category", "chief_guest", "opening_offer", "logo"]));
    expect(keys).not.toContain("bride_name");
    expect(new Set(keys).size).toBe(keys.length);
    expect(JSON.stringify(form)).not.toMatch(/bride'|groom'|couple &|wedding functions/i);
  });
  it("needs none of the business details", () => {
    const ok = buildSubmissionSchema(form, "submit").safeParse({ groom_name: "Smit Dental", contact_person: "A", phone: "+919825012345", wedding_date: "2029-10-18", city: "Surat", languages: ["en"] });
    expect(ok.success).toBe(true);
  });
  it("leaves the form of every other occasion alone", () => {
    for (const slug of ["wedding", "engagement", "baby-shower"]) expect(enabledFields(formForOccasion({ ...opening, slug })).map((f) => f.key)).not.toContain("business_category");
  });
});

describe("grand opening content", () => {
  it("keeps business answers only when there are some", () => {
    expect(mapSubmissionToWedding(answers).wedding.content).toMatchObject({ business: { category: "Dental clinic", website: "https://example.com", social: null } });
    expect(mapSubmissionToWedding({ bride_name: "Kavya" }).wedding.content).not.toHaveProperty("business");
  });
  it("uses the customer's answers and logo until the admin saves", () => {
    const d = buildWeddingData(project(), (id) => id && `/u/${id}`, null);
    expect(d.business).toMatchObject({ category: { en: "Dental clinic" }, chiefGuest: { en: "Dr. Solanki" }, logo: `/u/${LOGO}`, website: "https://example.com", socials: [] });
    expect(d.heroImage).toBe(`/u/${PHOTO}`);
  });
  it("uses what the admin saved, and publishes the logo", () => {
    const business = { offer: { en: "20% off", gu: "" }, logo_upload_id: LOGO, website: "", socials: ["", "https://instagram.com/x"] };
    const p = project({ content: { site: { ...site, business } } });
    const d = buildWeddingData(p, (id) => id && `/u/${id}`, null);
    expect(d.business).toMatchObject({ offer: { en: "20% off" }, logo: `/u/${LOGO}`, website: null, socials: ["https://instagram.com/x"] });
    expect(photoPlan(p, siteContentOf(p)).logo).toBe(LOGO);
  });
  it("never uses a logo of another project", () => {
    const p = project({ uploads: [], content: { site: { ...site, business: { logo_upload_id: LOGO } } } });
    expect(photoPlan(p, siteContentOf(p)).logo).toBeNull();
  });
  it("gives a wedding no business, even with leftover data", () => {
    const d = buildWeddingData(project({ occasion: "wedding" }), () => null, null);
    expect(d).not.toHaveProperty("business");
  });
  it("accepts content saved before business details existed, and refuses unsafe links", () => {
    expect(siteContentSchema.safeParse(site).success).toBe(true);
    for (const website of ["http://example.com", "javascript:alert(1)", "example.com"]) expect(siteContentSchema.safeParse({ ...site, business: { website } }).success, website).toBe(false);
  });
});

describe("logo upload", () => {
  it("puts a transparent logo on white, not black", async () => {
    const png = await sharp({ create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    const { data } = await sharp((await normalizeImage(png)).data).raw().toBuffer({ resolveWithObject: true });
    expect([data[0], data[1], data[2]].every((v) => v > 250)).toBe(true);
  });
});
