import { describe, expect, it } from "vitest";
import { buildSubmissionSchema, configureForm, defaultFormSchema, enabledFields, eventNamesOf, formForOccasion, formSchemaZ } from "@/features/inquiries/form-schema";
import { weddingOccasion, type Occasion } from "@/lib/occasions";

const valid = {
  bride_name: "Kavya Patel",
  groom_name: "Dhruv Shah",
  contact_person: "Rajesh Patel",
  phone: "+91 98250 12345",
  wedding_date: "2027-01-23",
  city: "Vadodara",
  languages: ["gu", "en"],
  events: [{ kind: "garba", date: "2027-01-21", start_time: "20:00", venue: "Party plot" }],
};

describe("default form", () => {
  it("is a valid snapshot", () => expect(formSchemaZ.safeParse(defaultFormSchema).success).toBe(true));
  it("has unique field keys", () => {
    const keys = enabledFields(defaultFormSchema).map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("submission validation", () => {
  const submit = buildSubmissionSchema(defaultFormSchema, "submit");
  const draft = buildSubmissionSchema(defaultFormSchema, "draft");

  it("accepts a complete submission", () => {
    expect(submit.safeParse(valid).success).toBe(true);
  });

  it("requires required fields on submit but not on draft", () => {
    const partial = { bride_name: "Kavya" };
    expect(submit.safeParse(partial).success).toBe(false);
    expect(draft.safeParse(partial).success).toBe(true);
  });

  it("rejects unknown keys", () => {
    expect(draft.safeParse({ is_admin: true }).success).toBe(false);
  });

  it("rejects non-https map links and bad options", () => {
    expect(submit.safeParse({ ...valid, maps_url: "javascript:alert(1)" }).success).toBe(false);
    expect(submit.safeParse({ ...valid, maps_url: "http://maps.google.com" }).success).toBe(false);
    expect(submit.safeParse({ ...valid, languages: ["fr"] }).success).toBe(false);
  });

  it("validates events", () => {
    expect(submit.safeParse({ ...valid, events: [{ kind: "party" }] }).success).toBe(false);
    expect(submit.safeParse({ ...valid, events: [{ kind: "haldi", start_time: "25:00" }] }).success).toBe(false);
  });

  it("limits file count and requires uuids", () => {
    expect(submit.safeParse({ ...valid, couple_photos: ["not-a-uuid"] }).success).toBe(false);
    const ids = Array.from({ length: 13 }, () => crypto.randomUUID());
    expect(submit.safeParse({ ...valid, couple_photos: ids }).success).toBe(false);
  });
});

describe("configureForm", () => {
  it("disables fields and drops them from validation", () => {
    const cfg = configureForm(defaultFormSchema, { email: { enabled: false, required: false } });
    const s = buildSubmissionSchema(cfg, "draft");
    expect(s.safeParse({ email: "a@b.co" }).success).toBe(false); // now an unknown key
  });

  it("can make an optional field required", () => {
    const cfg = configureForm(defaultFormSchema, { venue_name: { enabled: true, required: true } });
    expect(buildSubmissionSchema(cfg, "submit").safeParse(valid).success).toBe(false);
    expect(buildSubmissionSchema(cfg, "submit").safeParse({ ...valid, venue_name: "Laxmi Vilas" }).success).toBe(true);
  });

  it("a disabled field is never required", () => {
    const cfg = configureForm(defaultFormSchema, { city: { enabled: false, required: true } });
    expect(enabledFields(cfg).find((f) => f.key === "city")).toBeUndefined();
  });
});

describe("formForOccasion", () => {
  const shower: Occasion = {
    ...weddingOccasion,
    slug: "baby-shower",
    name: { en: "Baby shower", gu: "શ્રીમંત", hi: "" },
    people: [{ en: "Mother-to-be", gu: "", hi: "" }],
    date_label: { en: "Baby shower date", gu: "", hi: "" },
    functions: [{ en: "Lunch", gu: "ભોજન", hi: "" }],
    hidden_fields: ["groom_parents", "music"],
  };
  const form = formForOccasion(shower);
  const field = (key: string) => form.sections.flatMap((s) => s.fields).find((f) => f.key === key);

  it("keeps the wedding form unchanged", () => {
    expect(formForOccasion(weddingOccasion)).toBe(defaultFormSchema);
    expect(eventNamesOf(defaultFormSchema)).toBeUndefined();
  });

  it("is a valid snapshot worded for the occasion, falling back to English", () => {
    expect(formSchemaZ.parse(form)).toEqual(form);
    expect(form.sections.find((s) => s.key === "wedding")?.title).toMatchObject({ en: "Baby shower details", hi: "Baby shower की जानकारी" });
    expect(field("wedding_date")?.label.gu).toBe("Baby shower date");
    expect(eventNamesOf(form)).toEqual([{ en: "Lunch", gu: "ભોજન", hi: "Lunch" }]);
    expect(eventNamesOf(formForOccasion({ ...shower, functions: [] }))).toEqual([]);
  });

  it("asks only for the occasion's people", () => {
    expect(field("groom_name")).toMatchObject({ required: true, label: { en: "Mother-to-be: full name" } });
    expect(field("bride_name")).toBeUndefined();
    expect(field("bride_parents")).toBeUndefined();
  });

  it("switches hidden fields off, and the admin can switch them back on", () => {
    expect(field("music")?.enabled).toBe(false);
    const cfg = configureForm(form, { music: { enabled: true, required: false } });
    expect(enabledFields(cfg).map((f) => f.key)).toContain("music");
    expect(enabledFields(cfg).map((f) => f.key)).not.toContain("groom_parents");
  });
});
