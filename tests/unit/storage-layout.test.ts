import { describe, expect, it } from "vitest";
import { isR2, logicalPath, maxSignedSeconds, resolvePrefix, resolveTarget, safeKey } from "@/lib/storage-layout";

const r2 = { STORAGE_LAYOUT: "r2" };

describe("legacy layout", () => {
  it("changes nothing", () => {
    expect(isR2({})).toBe(false);
    expect(resolveTarget("customer-private", "forms/1/a.jpg", {})).toEqual({ Bucket: "customer-private", Key: "forms/1/a.jpg" });
    expect(maxSignedSeconds({})).toBe(3600);
    expect(logicalPath("customer-private", "forms/1/a.jpg", {})).toBe("forms/1/a.jpg");
  });
});

describe("r2 layout", () => {
  it("maps logical buckets to two private buckets with prefixes", () => {
    expect(resolveTarget("customer-private", "forms/1/a.jpg", r2)).toEqual({ Bucket: "wediza-private", Key: "originals/forms/1/a.jpg" });
    expect(resolveTarget("deliverables", "kankotri/1/x.pdf", r2)).toEqual({ Bucket: "wediza-private", Key: "deliverables/kankotri/1/x.pdf" });
    expect(resolveTarget("staging", "u1", r2)).toEqual({ Bucket: "wediza-private", Key: "staging/u1" });
    expect(resolveTarget("wedding-public", "w1/a.jpg", r2)).toEqual({ Bucket: "wediza-published", Key: "published/w1/a.jpg" });
    expect(resolveTarget("state", "rahul-weds-priya.json", r2)).toEqual({ Bucket: "wediza-published", Key: "state/rahul-weds-priya.json" });
  });
  it("uses the configured bucket names (staging)", () => {
    const env = { ...r2, R2_PRIVATE_BUCKET: "wediza-private-staging", R2_PUBLISHED_BUCKET: "wediza-published-staging" };
    expect(resolveTarget("customer-private", "a", env).Bucket).toBe("wediza-private-staging");
    expect(resolveTarget("state", "a.json", env).Bucket).toBe("wediza-published-staging");
  });
  it("keeps originals and published files in different buckets", () => {
    expect(resolveTarget("customer-private", "a", r2).Bucket).not.toBe(resolveTarget("wedding-public", "a", r2).Bucket);
    expect(resolveTarget("deliverables", "a", r2).Bucket).not.toBe(resolveTarget("state", "a", r2).Bucket);
  });
  it("refuses unknown buckets and unused ones", () => {
    expect(() => resolveTarget("studio-assets", "a", r2)).toThrow();
    expect(() => resolveTarget("nope", "a", r2)).toThrow();
  });
  it("limits signed links to five minutes", () => expect(maxSignedSeconds(r2)).toBe(300));
  it("lists and un-prefixes", () => {
    expect(resolvePrefix("customer-private", "forms/1/", r2)).toEqual({ Bucket: "wediza-private", Key: "originals/forms/1/" });
    expect(logicalPath("customer-private", "originals/forms/1/a.jpg", r2)).toBe("forms/1/a.jpg");
    expect(logicalPath("customer-private", "deliverables/x.pdf", r2)).toBeNull(); // another logical bucket's key is not ours
  });
});

describe("safeKey", () => {
  it("accepts plain paths", () => expect(safeKey("forms/3f2a/9c1.jpg")).toBe("forms/3f2a/9c1.jpg"));
  it.each(["", "/abs", "a//b", "a/../b", "../x", "./x", "a/./b", "a\\b", "trailing/", "ctl\u0000char", "x".repeat(901)])("refuses %j", (p) => expect(() => safeKey(p)).toThrow());
  it("cannot be used to leave a prefix in the r2 layout", () => {
    expect(() => resolveTarget("customer-private", "../deliverables/x.pdf", r2)).toThrow();
    expect(() => resolveTarget("wedding-public", "a/../../state/x.json", r2)).toThrow();
  });
});
