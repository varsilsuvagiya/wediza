import { describe, expect, it } from "vitest";
import { blessingText, publishSchema, siteContentSchema } from "@/features/site/schema";

const base = {
  names: { bride: { en: "Kavya", gu: "કાવ્યા", hi: "" }, groom: { en: "Dhruv" } },
  parents: { bride: {}, groom: {} },
  city: { en: "Vadodara" },
  welcome: {}, story: {}, invitation: {},
  blessing: "ganesh",
  families: [],
  contacts: [{ name: "Karan", phone: "+919800000001", role: { en: "Brother" } }],
  rsvp_enabled: true,
  rsvp_deadline: null,
  hero_upload_id: null, bride_photo_id: null, groom_photo_id: null,
  gallery_upload_ids: [],
  music_path: null,
};

describe("siteContentSchema", () => {
  it("accepts valid content and drops empty translations", () => {
    const r = siteContentSchema.parse(base);
    expect(r.names.bride).toEqual({ en: "Kavya", gu: "કાવ્યા" });
  });
  it("rejects bad phones, unknown blessings and foreign music paths", () => {
    expect(siteContentSchema.safeParse({ ...base, contacts: [{ name: "x", phone: "98250", role: {} }] }).success).toBe(false);
    expect(siteContentSchema.safeParse({ ...base, blessing: "other" }).success).toBe(false);
    expect(siteContentSchema.safeParse({ ...base, music_path: "../../etc/passwd" }).success).toBe(false);
    expect(siteContentSchema.safeParse({ ...base, music_path: `w/${crypto.randomUUID()}/music-${crypto.randomUUID()}.mp3` }).success).toBe(true);
  });
  it("accepts short photo captions keyed by upload id and trims them", () => {
    const id = crypto.randomUUID();
    expect(siteContentSchema.parse({ ...base, photo_captions: { [id]: "  the promise  " } }).photo_captions).toEqual({ [id]: "the promise" });
    expect(siteContentSchema.safeParse({ ...base, photo_captions: { "not-a-uuid": "x" } }).success).toBe(false);
    expect(siteContentSchema.safeParse({ ...base, photo_captions: { [id]: "x".repeat(81) } }).success).toBe(false);
    expect(siteContentSchema.safeParse(base).success).toBe(true);
  });
  it("resolves blessing text", () => {
    expect(blessingText({ blessing: "none" })).toBeNull();
    expect(blessingText({ blessing: "custom", blessing_custom: "ॐ" })).toBe("ॐ");
    expect(blessingText({ blessing: "ganesh" })).toContain("वक्रतुण्ड");
  });
});

describe("publishSchema", () => {
  it("normalises slugs", () => expect(publishSchema.parse({ slug: " Dhruv-Weds-Kavya ", visibility: "public" }).slug).toBe("dhruv-weds-kavya"));
  it("rejects bad slugs", () => {
    for (const slug of ["ab", "has space", "double--hyphen", "-start", "emoji😀"]) expect(publishSchema.safeParse({ slug, visibility: "public" }).success).toBe(false);
  });
  it("requires 4+ char passwords when given", () => {
    expect(publishSchema.safeParse({ slug: "abc", visibility: "password", password: "123" }).success).toBe(false);
  });
});
