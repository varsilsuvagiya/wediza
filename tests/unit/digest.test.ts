import { describe, expect, it } from "vitest";
import { daysBetween, planDigest } from "@/features/ops/digest";

const base = { today: "2027-01-10", expiring: [], weddings: [], deadlines: [], stalePreviews: [], expiringLinks: [], alreadySent: new Set<string>() };

describe("planDigest", () => {
  it("is empty when nothing needs attention", () => expect(planDigest(base).isEmpty).toBe(true));

  it("sends each expiry reminder once per bucket", () => {
    const expiring = [
      { id: "a", title: "A & B", slug: "a-weds-b", expires_at: "2027-01-20T10:00:00Z" }, // 10 days → 14d bucket
      { id: "c", title: "C & D", slug: null, expires_at: "2027-01-12T10:00:00Z" }, // 2 days → 3d bucket
      { id: "e", title: "E & F", slug: null, expires_at: "2027-03-01T10:00:00Z" }, // far away
    ];
    const first = planDigest({ ...base, expiring });
    expect(first.reminderKeys).toEqual(["expiry_14d:a", "expiry_3d:c"]);
    const again = planDigest({ ...base, expiring, alreadySent: new Set(first.reminderKeys) });
    expect(again.reminderKeys).toEqual([]);
    expect(again.isEmpty).toBe(true);
  });

  it("lists this week's weddings, overdue deadlines, stale previews and expiring links", () => {
    const p = planDigest({
      ...base,
      weddings: [{ id: "1", title: "Dhruv & Kavya", wedding_date: "2027-01-10" }, { id: "2", title: "Later", wedding_date: "2027-02-10" }],
      deadlines: [{ id: "1", title: "Dhruv & Kavya", delivery_deadline: "2027-01-08" }],
      stalePreviews: [{ wedding_id: "1", title: "Dhruv & Kavya", number: 2, sent_at: "2027-01-02T00:00:00Z" }, { wedding_id: "3", title: "Fresh", number: 1, sent_at: "2027-01-09T00:00:00Z" }],
      expiringLinks: [{ id: "x", title: "Dhruv & Kavya", amount_paise: 349900, link_expires_at: "2027-01-11T00:00:00Z" }],
    });
    const text = p.lines.join("\n");
    expect(text).toContain("Dhruv & Kavya: today");
    expect(text).not.toContain("Later");
    expect(text).toContain("overdue by 2 days");
    expect(text).toContain("preview 2, sent 8 days ago");
    expect(text).not.toContain("Fresh");
    expect(text).toContain("₹3,499");
  });

  it("counts whole days", () => {
    expect(daysBetween("2027-01-10", "2027-01-11T23:59:00Z")).toBe(1);
    expect(daysBetween("2027-01-10", "2027-01-09")).toBe(-1);
  });
});
