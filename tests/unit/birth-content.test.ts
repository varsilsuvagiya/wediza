import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/storage", () => ({ signedUrls: vi.fn() }));
vi.mock("@/features/site/media", () => ({ previewMusicUrl: vi.fn() }));

import type { ProjectDetail } from "@/features/projects/queries";
import { mapSubmissionToWedding } from "@/features/inquiries/convert";
import { buildSubmissionSchema, enabledFields, formForOccasion, formSchemaZ } from "@/features/inquiries/form-schema";
import { siteContentSchema } from "@/features/site/schema";
import { weddingOccasion, type Occasion } from "@/lib/occasions";
import { buildWeddingData } from "@/templates/data.server";

const T = (en: string) => ({ en, gu: "", hi: "" });
const birth: Occasion = { ...weddingOccasion, slug: "birth-announcement", name: T("Birth announcement"), people: [T("Family name")], date_label: T("Date of birth"), functions: [T("Welcome party")], hidden_fields: ["family_photos", "music"], kankotri: false };
const min = { baby_gender: "girl", contact_person: "A", phone: "+919825012345", wedding_date: "2026-11-14", city: "Surat", languages: ["en"] };
const answers = { ...min, wedding_time: "06:42", birth_weight: "3.1 kg", baby_grandparents: "Ila and Ramesh" };
const project = (over: Record<string, unknown> = {}) =>
  ({ occasion: "birth-announcement", groom_name: null, bride_name: null, wedding_date: "2026-11-14", city: "Surat", events: [], uploads: [], content: mapSubmissionToWedding(answers).wedding.content, ...over }) as unknown as ProjectDetail;
const site = {
  names: { bride: {}, groom: {} }, parents: { bride: {}, groom: {} }, city: {}, welcome: {}, story: {}, invitation: {}, blessing: "none", families: [], contacts: [],
  rsvp_enabled: true, rsvp_deadline: null, hero_upload_id: null, bride_photo_id: null, groom_photo_id: null, gallery_upload_ids: [], music_path: null,
};

describe("birth announcement form", () => {
  const form = formForOccasion(birth);
  const keys = enabledFields(form).map((f) => f.key);
  it("asks about the baby, never about a couple or a venue", () => {
    expect(formSchemaZ.safeParse(form).success).toBe(true);
    expect(keys).toEqual(expect.arrayContaining(["groom_parents", "baby_gender", "birth_weight", "birth_length", "wedding_date", "wedding_time", "events", "couple_photos"]));
    for (const k of ["groom_name", "bride_name", "bride_parents", "venue_name", "venue_address", "maps_url"]) expect(keys).not.toContain(k);
    expect(new Set(keys).size).toBe(keys.length);
    expect(JSON.stringify(form)).not.toMatch(/bride'|groom'|couple &|wedding functions|muhurat/i);
  });
  it("does not need a name, weight or length, but needs the gender", () => {
    const schema = buildSubmissionSchema(form, "submit");
    expect(schema.safeParse(min).success).toBe(true);
    expect(schema.safeParse({ ...min, baby_gender: "" }).success).toBe(false);
  });
  it("leaves the form of every other occasion alone", () => {
    for (const slug of ["wedding", "engagement", "baby-shower", "grand-opening", "naming-ceremony"]) {
      const k = enabledFields(formForOccasion({ ...birth, slug })).map((f) => f.key);
      expect(k).not.toContain("baby_gender");
      expect(k).toContain("venue_name");
    }
  });
});

describe("birth announcement content", () => {
  it("uses the customer's answers until the admin saves", () => {
    const d = buildWeddingData(project(), () => null, null);
    expect(d.birth).toMatchObject({ gender: "girl", time: "06:42", weight: { en: "3.1 kg" }, length: {} });
    expect(d.grandparents).toEqual({ en: "Ila and Ramesh" });
  });
  it("uses what the admin saved", () => {
    const content = { ...mapSubmissionToWedding(answers).wedding.content, site: { ...site, birth: { gender: "boy", time: "", weight: {}, photo_position: "top" } } };
    const d = buildWeddingData(project({ content }), () => null, null);
    expect(d.birth).toMatchObject({ gender: "boy", time: null, photoPosition: "top" });
    expect(d.birth?.weight).toEqual({});
    expect(d.grandparents).toEqual({});
  });
  it("gives no other occasion birth facts, even with leftover data", () => {
    expect(buildWeddingData(project({ occasion: "wedding" }), () => null, null)).not.toHaveProperty("birth");
    expect(mapSubmissionToWedding({ bride_name: "Kavya" }).wedding.content).not.toHaveProperty("birth");
  });
  it("accepts content saved before birth facts existed and refuses a bad time", () => {
    expect(siteContentSchema.safeParse(site).success).toBe(true);
    expect(siteContentSchema.safeParse({ ...site, birth: { time: "25:10" } }).success).toBe(false);
  });
});
