import { describe, expect, it } from "vitest";
import { buildSubmissionSchema, configureForm, defaultFormSchema, enabledFields, formSchemaZ } from "@/features/inquiries/form-schema";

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
