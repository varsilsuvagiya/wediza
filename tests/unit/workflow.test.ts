import { describe, expect, it } from "vitest";
import { attentionGroups, statusMeta, weddingStatuses } from "@/lib/workflow";
import { daysUntil, formatDate, formatPaise } from "@/lib/format";
import { loginSchema } from "@/features/auth/schema";

describe("workflow", () => {
  it("has metadata for every status", () => {
    for (const s of weddingStatuses) expect(statusMeta[s]).toBeDefined();
  });
  it("attention groups don't overlap and skip terminal states", () => {
    const all = attentionGroups.flatMap((g) => g.statuses);
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain("completed");
    expect(all).not.toContain("cancelled");
  });
});

describe("format", () => {
  it("formats paise as INR", () => expect(formatPaise(349900)).toBe("₹3,499"));
  it("formats date-only strings without timezone shift", () => expect(formatDate("2027-02-12")).toBe("12 Feb 2027"));
  it("counts days", () => {
    expect(daysUntil("2027-02-12", "2027-02-01")).toBe(11);
    expect(daysUntil("2027-01-30", "2027-02-01")).toBe(-2);
  });
});

describe("loginSchema", () => {
  it("normalises email", () => {
    expect(loginSchema.parse({ email: " Owner@Wediza.in ", password: "longenough" }).email).toBe("owner@wediza.in");
  });
  it("rejects short passwords and bad emails", () => {
    expect(loginSchema.safeParse({ email: "x", password: "longenough" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "short" }).success).toBe(false);
  });
});
