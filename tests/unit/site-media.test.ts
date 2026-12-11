import { beforeEach, describe, expect, it, vi } from "vitest";

const W = "11111111-1111-1111-1111-111111111111";
const P = "22222222-2222-2222-2222-222222222222";
const M = "33333333-3333-3333-3333-333333333333";
const photo = `w/${W}/${P}.jpg`;
const music = `w/${W}/music-${M}.mp3`;

const buckets = { "customer-private": new Set<string>(), "wedding-public": new Set<string>() } as Record<string, Set<string>>;

vi.mock("@/lib/storage", () => ({
  listObjects: async (b: string, prefix: string) => [...buckets[b]].filter((k) => k.startsWith(prefix)),
  objectExists: async (b: string, k: string) => buckets[b].has(k),
  downloadObject: async (b: string, k: string) => {
    if (!buckets[b].has(k)) throw new Error("missing");
    return Buffer.from("x");
  },
  uploadObject: async (b: string, k: string) => void buckets[b].add(k),
  removeObjects: async (b: string, keys: string[]) => keys.forEach((k) => buckets[b].delete(k)),
  publicUrl: (b: string, k: string) => `https://cdn/${b}/${k}`,
  signedUrl: async (b: string, k: string) => `https://signed/${b}/${k}`,
}));
vi.mock("@/lib/db/sql", () => ({
  sql: async (strings: TemplateStringsArray) => (strings.join("").trim().startsWith("select id from uploads") ? [{ id: P }] : []),
}));

const { retractPublicMedia, publishMusic, resolveSnapshotMusic } = await import("@/features/site/media");

beforeEach(() => {
  buckets["customer-private"] = new Set();
  buckets["wedding-public"] = new Set();
});

describe("retractPublicMedia", () => {
  it("removes public copies and keeps a private original of older music", async () => {
    buckets["wedding-public"] = new Set([photo, music]);
    await expect(retractPublicMedia(W)).resolves.toEqual({ removed: 2, leftovers: false });
    expect(buckets["wedding-public"].size).toBe(0);
    expect(buckets["customer-private"].has(music)).toBe(true);
  });
  it("does not touch other weddings", async () => {
    buckets["wedding-public"] = new Set(["w/other/a.jpg"]);
    await expect(retractPublicMedia(W)).resolves.toEqual({ removed: 0, leftovers: false });
    expect(buckets["wedding-public"].has("w/other/a.jpg")).toBe(true);
  });
});

describe("music", () => {
  it("publishes a private track", async () => {
    buckets["customer-private"].add(music);
    await expect(publishMusic(music)).resolves.toBe(`https://cdn/wedding-public/${music}`);
    expect(buckets["wedding-public"].has(music)).toBe(true);
  });
  it("signs preview music, but never another wedding's path", async () => {
    buckets["customer-private"].add(music);
    await expect(resolveSnapshotMusic(W, `https://cdn/wedding-public/${music}`)).resolves.toBe(`https://signed/customer-private/${music}`);
    await expect(resolveSnapshotMusic(P, `https://cdn/wedding-public/${music}`)).resolves.toBe(`https://cdn/wedding-public/${music}`);
  });
});
