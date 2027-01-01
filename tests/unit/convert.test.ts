import { describe, expect, it } from "vitest";
import { mapSubmissionToWedding } from "@/features/inquiries/convert";

describe("mapSubmissionToWedding", () => {
  const { wedding, events } = mapSubmissionToWedding({
    bride_name: " Kavya ", groom_name: "Dhruv", wedding_date: "2027-01-23", city: "Vadodara",
    languages: ["en", "gu"], bride_parents: "", phone: "+919825012345",
    events: [
      { kind: "garba", name: "", date: "2027-01-21", start_time: "20:00", end_time: "23:30", venue: "Party plot", address: "", maps_url: "", description: "", dress_code: "Chaniya choli" },
      { kind: "custom", name: "Mameru", date: "", start_time: "", end_time: "", venue: "", address: "", maps_url: "", description: "", dress_code: "" },
    ],
  });

  it("maps core fields and prefers Gujarati as primary", () => {
    expect(wedding).toMatchObject({ bride_name: "Kavya", groom_name: "Dhruv", city: "Vadodara", primary_language: "gu" });
    expect(wedding.content.families.bride_parents).toBeNull();
  });
  it("converts event times to IST timestamps", () => {
    expect(events[0]).toMatchObject({ kind: "garba", starts_at: "2027-01-21T20:00:00+05:30", ends_at: "2027-01-21T23:30:00+05:30", dress_code: "Chaniya choli" });
    expect(events[0].name.en).toBe("Garba / Raas");
  });
  it("keeps custom names and handles missing dates", () => {
    expect(events[1]).toMatchObject({ name: { en: "Mameru" }, starts_at: null, ends_at: null });
  });
  it("saves a suggested function in all three languages and leaves other names alone", () => {
    const names = [{ en: "Lunch", gu: "ભોજન", hi: "भोजन" }];
    const mapped = mapSubmissionToWedding({ events: [{ kind: "custom", name: "Lunch" }, { kind: "custom", name: "Games" }, { kind: "custom", name: "" }] }, names);
    expect(mapped.events.map((e) => e.name)).toEqual([names[0], { en: "Games" }, { en: "Other function" }]);
  });
});
