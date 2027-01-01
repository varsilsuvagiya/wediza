import { describe, expect, it } from "vitest";
import { eventFormSchema, eventRow, isoToIst, istToIso, projectSchema } from "@/features/projects/schema";

describe("IST conversion", () => {
  it("round-trips", () => {
    const iso = istToIso("2027-01-21", "20:00")!;
    expect(new Date(iso).toISOString()).toBe("2027-01-21T14:30:00.000Z");
    expect(isoToIst("2027-01-21T14:30:00Z")).toEqual({ date: "2027-01-21", time: "20:00" });
  });
  it("handles times that cross UTC midnight", () => {
    expect(isoToIst(istToIso("2027-01-22", "02:00"))).toEqual({ date: "2027-01-22", time: "02:00" });
  });
  it("handles empty", () => expect(isoToIst(null)).toEqual({ date: "", time: "" }));
});

describe("eventFormSchema", () => {
  const base = { kind: "garba", name_en: "Garba night", name_gu: "", name_hi: "", date: "2027-01-21", start_time: "20:00", end_time: "23:30", venue_name: "", address: "", maps_url: "", dress_code: "", description: "", tagline: "", image_upload_id: "" };
  it("builds a row", () => {
    const row = eventRow(eventFormSchema.parse({ ...base, name_gu: "ગરબા" }));
    expect(row).toMatchObject({ kind: "garba", name: { en: "Garba night", gu: "ગરબા" }, starts_at: "2027-01-21T20:00:00+05:30", ends_at: "2027-01-21T23:30:00+05:30" });
  });
  it("rejects end before start and non-https maps", () => {
    expect(eventFormSchema.safeParse({ ...base, end_time: "19:00" }).success).toBe(false);
    expect(eventFormSchema.safeParse({ ...base, maps_url: "http://x.y" }).success).toBe(false);
  });
});

describe("projectSchema", () => {
  it("requires a customer and a language", () => {
    expect(projectSchema.safeParse({ customer_id: "", package_id: "", bride_name: "", groom_name: "", wedding_date: "", city: "", delivery_deadline: "", primary_language: "gu", languages: ["gu"], internal_notes: "" }).success).toBe(false);
    expect(projectSchema.safeParse({ customer_id: crypto.randomUUID(), package_id: "", bride_name: "", groom_name: "", wedding_date: "", city: "", delivery_deadline: "", primary_language: "gu", languages: [], internal_notes: "" }).success).toBe(false);
  });
  it("keeps the occasion and the second name, and reads a missing occasion as not submitted", () => {
    const base = { customer_id: crypto.randomUUID(), package_id: "", bride_name: "Priya", groom_name: "Aarav", wedding_date: "", city: "", delivery_deadline: "", primary_language: "gu", languages: ["gu"], internal_notes: "" };
    expect(projectSchema.parse({ ...base, occasion: "birthday" })).toMatchObject({ occasion: "birthday", bride_name: "Priya" });
    expect(projectSchema.parse(base).occasion).toBeNull();
    expect(projectSchema.parse({ ...base, occasion: "" }).occasion).toBeNull();
  });
});
