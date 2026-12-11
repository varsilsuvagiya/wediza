import { afterEach, describe, expect, it, vi } from "vitest";
import { hydratePhotos, photoRef } from "@/features/previews/photos";
import { mediaBase, mediaUrl } from "@/lib/media-url";
import { sampleForTheme } from "@/templates/sample";
import { verifyMediaToken } from "../../workers/media/src/core";

vi.mock("@/lib/log", () => ({ log: { info() {}, warn() {}, error() {} }, withLogging: (_n: string, f: unknown) => f }));
vi.mock("server-only", () => ({}));

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const GONE = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

describe("mediaUrl", () => {
  it("uses the Worker when configured, otherwise this site's own gateway", () => {
    expect(mediaUrl("a-b", A, null, { MEDIA_BASE_URL: "https://wediza-media.example.workers.dev/" })).toBe(`https://wediza-media.example.workers.dev/w/a-b/${A}`);
    expect(mediaBase({ NEXT_PUBLIC_SITE_URL: "https://wediza.vercel.app" })).toBe("https://wediza.vercel.app/media");
    expect(mediaUrl("a-b", A, "123.sig", { MEDIA_BASE_URL: "https://m.dev" })).toBe(`https://m.dev/w/a-b/${A}?t=123.sig`);
  });
  it("escapes what it is given", () => expect(mediaUrl("a/b", "x y", null, { MEDIA_BASE_URL: "https://m.dev" })).toBe("https://m.dev/w/a%2Fb/x%20y"));
});

describe("hydratePhotos for published sites", () => {
  const base = sampleForTheme("kesariya");
  const data = { ...base, heroImage: photoRef(A), gallery: [{ url: photoRef(A)! }, { url: photoRef(GONE)! }, { url: photoRef(B)! }], music: { url: `upload:music-${A}`, title: "t" } };
  it("turns references into media URLs, dropping unpublished ones, and does the same for the music", () => {
    const out = hydratePhotos(data, (id) => ([A, B].includes(id) ? `https://m.dev/${id}` : undefined));
    expect(out.heroImage).toBe(`https://m.dev/${A}`);
    expect(out.gallery.map((g) => g.url)).toEqual([`https://m.dev/${A}`, `https://m.dev/${B}`]);
    expect(out.music).toBeNull(); // `music-<id>` was not offered: no track rather than a broken one
    const withMusic = hydratePhotos({ ...data, music: { url: "upload:music-x1", title: "t" } }, (id) => (id === "music-x1" ? "https://m.dev/music" : undefined));
    expect(withMusic.music).toEqual({ url: "https://m.dev/music", title: "t" });
  });
  it("leaves a ready-made music URL (previews, legacy) alone", () => {
    expect(hydratePhotos({ ...data, music: { url: "https://signed.example/m.mp3" } }, () => undefined).music).toEqual({ url: "https://signed.example/m.mp3" });
  });
});

describe("siteDataForRender", () => {
  const saved = { ...process.env };
  afterEach(() => { process.env = { ...saved }; });
  const site = (visibility: "public" | "password", v: 1 | 2 = 2) => ({
    id: "w", slug: "a-b", visibility, passwordHash: null, expiresAt: null, publishedAt: "x",
    snapshot: { v, config: {} as never, languages: ["en"] as never, primary: "en" as never, assets: [A], data: { ...sampleForTheme("kesariya"), heroImage: v === 2 ? photoRef(A) : "https://old.example/h.jpg", gallery: v === 2 ? [{ url: photoRef(A)! }, { url: photoRef(B)! }] : [] } },
  });
  it("only links assets that were published", async () => {
    process.env.MEDIA_BASE_URL = "https://m.dev";
    const { siteDataForRender } = await import("@/features/site/render-data");
    const d = await siteDataForRender(site("public"));
    expect(d.heroImage).toBe(`https://m.dev/w/a-b/${A}`);
    expect(d.gallery.map((g) => g.url)).toEqual([`https://m.dev/w/a-b/${A}`]); // B was never published
  });
  it("leaves a legacy v1 snapshot exactly as stored", async () => {
    const { siteDataForRender } = await import("@/features/site/render-data");
    expect((await siteDataForRender(site("public", 1))).heroImage).toBe("https://old.example/h.jpg");
  });
  it("gives a password site short-lived tokens that the Worker accepts", async () => {
    process.env.MEDIA_BASE_URL = "https://m.dev";
    process.env.MEDIA_SIGNING_SECRET = "shared-secret";
    const { siteDataForRender } = await import("@/features/site/render-data");
    const url = new URL((await siteDataForRender(site("password"))).heroImage!);
    expect(url.pathname).toBe(`/w/a-b/${A}`);
    expect(await verifyMediaToken("shared-secret", "a-b", url.searchParams.get("t"), Math.floor(Date.now() / 1000))).toBe(true);
    expect(await verifyMediaToken("shared-secret", "other", url.searchParams.get("t"), Math.floor(Date.now() / 1000))).toBe(false);
  });
  it("shows no media for a password site when no signing secret is set (fails closed)", async () => {
    delete process.env.MEDIA_SIGNING_SECRET;
    const { siteDataForRender } = await import("@/features/site/render-data");
    const d = await siteDataForRender(site("password"));
    expect(d.heroImage).toBeNull();
    expect(d.gallery).toEqual([]);
  });
});
