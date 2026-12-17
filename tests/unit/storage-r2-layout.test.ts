/**
 * The storage module against a real S3-compatible server (s3rver, in-process), using the R2 layout:
 * two private buckets, prefixes, presigned direct upload, multipart, copy, ranges, listing, deletion.
 * R2 itself is checked later on staging (this proves our code and the S3 protocol, not Cloudflare).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { REAL_STORE, startStore } from "../helpers/s3";

let store: Awaited<ReturnType<typeof startStore>>;
let st: typeof import("@/lib/storage");

beforeAll(async () => {
  store = await startStore();
  Object.assign(process.env, {
    ...store.env,
    STORAGE_LAYOUT: "r2",
  });
  st = await import("@/lib/storage");
}, 60_000);
afterAll(async () => {
  await store.stop();
});

const put = (url: string, body: Uint8Array | Buffer, headers: Record<string, string> = {}) => fetch(url, { method: "PUT", body: new Uint8Array(body), headers });
const bytes = (n: number, seed = 1) => Buffer.from(Array.from({ length: n }, (_, i) => (i * 31 + seed) & 255));

describe("basic objects across the two private buckets", () => {
  it("stores originals and published files in different physical buckets and reads them back", async () => {
    await st.uploadObject("customer-private", "forms/f1/a.jpg", Buffer.from("original"), { contentType: "image/jpeg" });
    await st.uploadObject("wedding-public", "w1/a-1600.jpg", Buffer.from("derivative"), { contentType: "image/jpeg" });
    expect((await st.downloadObject("customer-private", "forms/f1/a.jpg")).toString()).toBe("original");
    expect((await st.downloadObject("wedding-public", "w1/a-1600.jpg")).toString()).toBe("derivative");
    // the same logical path in the other bucket is a different object
    await expect(st.downloadObject("wedding-public", "forms/f1/a.jpg")).rejects.toThrow();
  });
  it("heads, ranges, lists with logical paths, and deletes", async () => {
    await st.uploadObject("customer-private", "forms/f2/b.bin", bytes(5000), { contentType: "application/octet-stream" });
    const h = await st.headObject("customer-private", "forms/f2/b.bin");
    expect(h).toMatchObject({ size: 5000, contentType: "application/octet-stream" });
    expect(await st.headObject("customer-private", "forms/f2/missing")).toBeNull();
    expect(await st.objectExists("customer-private", "forms/f2/b.bin")).toBe(true);
    expect((await st.downloadRange("customer-private", "forms/f2/b.bin", 0, 15)).equals(bytes(5000).subarray(0, 16))).toBe(true);
    expect((await st.listObjects("customer-private", "forms/f2/")).sort()).toEqual(["forms/f2/b.bin"]);
    // another logical bucket's objects never show up
    await st.uploadObject("deliverables", "forms/f2/not-mine.pdf", Buffer.from("x"));
    expect(await st.listObjects("customer-private", "forms/f2/")).toEqual(["forms/f2/b.bin"]);
    await st.removeObjects("customer-private", ["forms/f2/b.bin", "forms/f2/never-existed"]);
    expect(await st.objectExists("customer-private", "forms/f2/b.bin")).toBe(false);
  });
  it("copies inside the store, between the private and the published bucket", async () => {
    await st.uploadObject("customer-private", "forms/f3/p.jpg", Buffer.from("pixels"), { contentType: "image/jpeg" });
    await st.copyObject({ bucket: "customer-private", path: "forms/f3/p.jpg" }, { bucket: "wedding-public", path: "w3/p.jpg" }, { contentType: "image/jpeg" });
    expect((await st.downloadObject("wedding-public", "w3/p.jpg")).toString()).toBe("pixels");
    await expect(st.copyObject({ bucket: "customer-private", path: "forms/f3/nope" }, { bucket: "wedding-public", path: "w3/nope" })).rejects.toThrow();
  });
});

describe("direct browser upload", () => {
  it("accepts a PUT through a presigned link", async () => {
    const url = await st.presignPut("staging", "u-123", { contentType: "image/jpeg", expiresIn: 300 });
    expect(url).toContain("X-Amz-Signature");
    expect((await put(url, Buffer.from("photo-bytes"), { "content-type": "image/jpeg" })).status).toBe(200);
    expect((await st.downloadObject("staging", "u-123")).toString()).toBe("photo-bytes");
  });
  it("asks for the link to be bound to the key, the content type and the exact length", async () => {
    // s3rver does not verify signatures, so enforcement by Cloudflare R2 is a staging test; here we prove what we ask for.
    const url = new URL(await st.presignPut("staging", "u-bound", { contentType: "image/jpeg", contentLength: 1234 }));
    expect(url.pathname).toContain("/staging/u-bound");
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe("content-length;content-type;host");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
    const noLength = new URL(await st.presignPut("staging", "u-bound2", { contentType: "image/png" }));
    expect(noLength.searchParams.get("X-Amz-SignedHeaders")).toBe("content-type;host");
  });
  it("never lives longer than 15 minutes", async () => {
    expect(new URL(await st.presignPut("staging", "u-long", { contentType: "image/jpeg", expiresIn: 99999 })).searchParams.get("X-Amz-Expires")).toBe("900");
  });
  it("expires", async () => {
    const url = await st.presignPut("staging", "u-exp", { contentType: "image/jpeg", expiresIn: 1 });
    await new Promise((r) => setTimeout(r, 2500));
    expect((await put(url, Buffer.from("x"), { "content-type": "image/jpeg" })).status).toBeGreaterThanOrEqual(400);
  });
  it("uploads a large file in parts and assembles it exactly", async () => {
    const part = 5 * 1024 * 1024;
    const data = bytes(part * 2 + 123_456, 7);
    const id = await st.createMultipart("customer-private", "media/w1/clip.mp4", "video/mp4");
    const parts: { partNumber: number; etag: string }[] = [];
    for (let i = 0; i < 3; i++) {
      const slice = data.subarray(i * part, Math.min((i + 1) * part, data.length));
      const r = await put(await st.presignPart("customer-private", "media/w1/clip.mp4", id, i + 1), slice);
      expect(r.status).toBe(200);
      parts.push({ partNumber: i + 1, etag: r.headers.get("etag")!.replace(/"/g, "") });
    }
    await st.completeMultipart("customer-private", "media/w1/clip.mp4", id, parts);
    expect(await st.headObject("customer-private", "media/w1/clip.mp4")).toMatchObject({ size: data.length, contentType: "video/mp4" });
    expect((await st.downloadObject("customer-private", "media/w1/clip.mp4")).equals(data)).toBe(true);
  }, 60_000);
  it("aborts an unfinished multipart upload", async () => {
    const id = await st.createMultipart("customer-private", "media/w1/abandoned.mp4", "video/mp4");
    await st.abortMultipart("customer-private", "media/w1/abandoned.mp4", id);
    expect(await st.objectExists("customer-private", "media/w1/abandoned.mp4")).toBe(false);
    await expect(st.presignPart("customer-private", "media/w1/abandoned.mp4", id, 0)).rejects.toThrow(/part number/);
  });
});

describe("signed read links", () => {
  it("download an object and never live longer than five minutes", async () => {
    await st.uploadObject("deliverables", "kankotri/w1/x.pdf", Buffer.from("%PDF-test"), { contentType: "application/pdf" });
    const url = await st.signedUrl("deliverables", "kankotri/w1/x.pdf", 3600, { download: "kankotri.pdf" });
    expect(new URL(url).searchParams.get("X-Amz-Expires")).toBe("300");
    const r = await fetch(url);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("%PDF-test");
    expect(r.headers.get("content-disposition")).toContain('filename="kankotri.pdf"');
  });
});

describe("no public URLs in the r2 layout", () => {
  it("refuses to build one", () => expect(() => st.publicUrl("wedding-public", "w1/a.jpg")).toThrow(/disabled/));
});

/**
 * What only the real store can prove: that Cloudflare R2 enforces the bindings we ask for and keeps the buckets private.
 * Run with `npm run test:staging` (see tests/helpers/s3.ts). Skipped against the local stand-in, which does not verify signatures.
 */
describe.skipIf(!REAL_STORE)("real store: privacy and presigned bindings", () => {
  const origin = (b: string) => `${process.env.S3_ENDPOINT}/${b}`;
  it("answers an unauthenticated read of either bucket with a refusal, never data", async () => {
    await st.uploadObject("customer-private", "probe/secret.txt", Buffer.from("private"));
    await st.uploadObject("wedding-public", "probe/published.txt", Buffer.from("published"));
    for (const [bucket, key] of [[process.env.R2_PRIVATE_BUCKET!, "originals/probe/secret.txt"], [process.env.R2_PUBLISHED_BUCKET!, "published/probe/published.txt"]]) {
      const r = await fetch(`${origin(bucket)}/${key}`);
      expect(r.status, `${bucket}/${key}`).toBeGreaterThanOrEqual(400);
      const body = await r.text();
      expect(body.includes("private") || body.includes("published")).toBe(false);
      expect((await fetch(`${origin(bucket)}?list-type=2`)).status, `list ${bucket}`).toBeGreaterThanOrEqual(400); // no public listing either
    }
  });
  it("refuses a PUT to another key, with another content type, or with another length", async () => {
    const url = await st.presignPut("staging", "bind-1", { contentType: "image/jpeg", contentLength: 5 });
    const other = new URL(url);
    other.pathname = other.pathname.replace("bind-1", "bind-2");
    expect((await put(other.toString(), Buffer.from("12345"), { "content-type": "image/jpeg" })).status).toBeGreaterThanOrEqual(400);
    expect((await put(url, Buffer.from("12345"), { "content-type": "text/html" })).status).toBeGreaterThanOrEqual(400);
    expect((await put(url, Buffer.from("1234567890"), { "content-type": "image/jpeg" })).status).toBeGreaterThanOrEqual(400);
    expect((await put(url, Buffer.from("12345"), { "content-type": "image/jpeg" })).status).toBe(200); // the one allowed request works
  });
  it("answers a browser preflight only for the site's own origin", async () => {
    const site = process.env.TEST_CORS_ORIGIN;
    if (!site) return; // set TEST_CORS_ORIGIN=https://wediza.vercel.app once the bucket CORS rule is in place
    const url = await st.presignPut("staging", "cors-1", { contentType: "image/jpeg" });
    const ask = (o: string) => fetch(url, { method: "OPTIONS", headers: { Origin: o, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "content-type" } });
    const ok = await ask(site);
    expect(ok.headers.get("access-control-allow-origin")).toBe(site);
    expect((await ask("https://evil.example")).headers.get("access-control-allow-origin")).toBeNull();
  });
});
