/**
 * Direct customer photo upload on the R2 layout, against a real S3-compatible server and real image processing.
 * The browser's part (the PUT) is played here by fetch with the exact link and headers the server handed out.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import S3rver from "s3rver";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const inserted: unknown[][] = [];
vi.mock("@/lib/db/sql", () => ({
  sql: async (_s: TemplateStringsArray, ...v: unknown[]) => {
    inserted.push(v);
    return [{ id: "99999999-9999-4999-8999-999999999999" }];
  },
}));
vi.mock("@/lib/log", () => ({ log: { info() {}, warn() {}, error() {} }, withLogging: (_n: string, f: unknown) => f }));

const FORM = "f0f0f0f0-f0f0-40f0-80f0-f0f0f0f0f0f0";
let server: S3rver;
let dir: string;
let st: typeof import("@/lib/storage");
let du: typeof import("@/features/inquiries/direct-upload");
let tokens: typeof import("@/lib/tokens");
let jpeg: Buffer;

const form = (over: Record<string, unknown> = {}) => ({
  state: "open" as const, id: FORM, customerId: "c", weddingId: null, language: "en" as const, customerName: "x", data: {}, uploads: [] as { id: string; field_key: string | null; path: string }[],
  schema: { sections: [{ id: "s", title: { en: "s", gu: "s", hi: "s" }, fields: [{ key: "couple_photos", type: "files", label: { en: "p", gu: "p", hi: "p" }, enabled: true, required: false, maxFiles: 2, uploadKind: "couple" }] }] },
  ...over,
}) as never;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "wz-direct-"));
  server = new S3rver({ port: 0, address: "127.0.0.1", silent: true, directory: dir, configureBuckets: [{ name: "wediza-private-t", configs: [] }, { name: "wediza-published-t", configs: [] }] });
  const addr = await server.run();
  Object.assign(process.env, {
    S3_ENDPOINT: `http://127.0.0.1:${addr.port}`, S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "S3RVER", S3_SECRET_ACCESS_KEY: "S3RVER",
    STORAGE_LAYOUT: "r2", R2_PRIVATE_BUCKET: "wediza-private-t", R2_PUBLISHED_BUCKET: "wediza-published-t", TOKEN_SECRET: "direct-upload-test-secret-0123456789",
  });
  st = await import("@/lib/storage");
  du = await import("@/features/inquiries/direct-upload");
  tokens = await import("@/lib/tokens");
  const noise = Buffer.alloc(2400 * 1800 * 3);
  for (let i = 0; i < noise.length; i += 4) noise.writeUInt32LE((Math.random() * 2 ** 32) >>> 0, Math.min(i, noise.length - 4));
  jpeg = await sharp(noise, { raw: { width: 2400, height: 1800, channels: 3 } }).jpeg({ quality: 80 }).withMetadata({ exif: { IFD0: { Copyright: "private-camera-owner" } } }).toBuffer();
}, 60_000);
afterAll(async () => {
  await server.close();
  rmSync(dir, { recursive: true, force: true });
});
beforeEach(async () => {
  inserted.length = 0;
  await st.removeObjects("staging", await st.listObjects("staging", ""));
  await st.removeObjects("customer-private", await st.listObjects("customer-private", ""));
});

const init = async (over: Record<string, unknown> = {}, f = form()) => du.initDirectUpload(f, { field: "couple_photos", size: jpeg.length, type: "image/jpeg", ...over });
const browserPut = (r: { url: string; headers: Record<string, string> }, body: Uint8Array | Buffer) => fetch(r.url, { method: "PUT", headers: r.headers, body: new Uint8Array(body) });

describe("init", () => {
  it("hands out a 5-minute link for one object, and a claim", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    const u = new URL(r.url);
    expect(u.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(u.searchParams.get("X-Amz-SignedHeaders")).toContain("content-length");
    expect(u.pathname).toContain(`/staging/${r.id}`);
    expect(r.headers).toEqual({ "Content-Type": "image/jpeg" });
    expect(r.claim.split(".")).toHaveLength(3);
  });
  it.each([
    ["an unknown field", { field: "nope" }, 400, "bad_field"],
    ["a field that is not a photo field", { field: 7 }, 400, "bad_field"],
    ["zero bytes", { size: 0 }, 413, "too_large"], ["a negative size", { size: -5 }, 413, "too_large"], ["a fractional size", { size: 10.5 }, 413, "too_large"],
    ["over 20 MB", { size: 20 * 1024 * 1024 + 1 }, 413, "too_large"], ["a size given as text", { size: "100" }, 413, "too_large"],
    ["HTML", { type: "text/html" }, 415, "unsupported_type"], ["SVG", { type: "image/svg+xml" }, 415, "unsupported_type"], ["HEIC", { type: "image/heic" }, 415, "unsupported_type"], ["no type", { type: undefined }, 415, "unsupported_type"],
  ])("refuses %s", async (_n, over, status, error) => expect(await init(over)).toEqual({ ok: false, status, error }));
  it("refuses when the field is full", async () => {
    const full = form({ uploads: [{ id: "a", field_key: "couple_photos", path: "x" }, { id: "b", field_key: "couple_photos", path: "y" }] });
    expect(await init({}, full)).toEqual({ ok: false, status: 400, error: "too_many" });
  });
  it("is not available outside the R2 layout", async () => {
    process.env.STORAGE_LAYOUT = "supabase";
    try {
      expect(await init()).toEqual({ ok: false, status: 404, error: "direct_upload_unavailable" });
    } finally {
      process.env.STORAGE_LAYOUT = "r2";
    }
  });
});

describe("the whole upload", () => {
  it("keeps a clean private original, records it, and clears staging", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    expect((await browserPut(r, jpeg)).status).toBe(200);
    const done = await du.completeDirectUpload(form(), { claim: r.claim });
    expect(done).toMatchObject({ ok: true, id: "99999999-9999-4999-8999-999999999999" });
    const stored = await st.listObjects("customer-private", `forms/${FORM}/`);
    expect(stored).toHaveLength(1);
    const meta = await sharp(await st.downloadObject("customer-private", stored[0])).metadata();
    expect(meta.format).toBe("jpeg");
    expect(meta.exif).toBeUndefined(); // the camera's metadata is gone
    expect(await st.objectExists("staging", r.id)).toBe(false);
    expect(inserted[0]).toEqual(expect.arrayContaining([FORM, "couple", "couple_photos", "customer-private", stored[0]]));
    expect((done as { url: string }).url).toContain("X-Amz-Expires=300");
  }, 60_000);
  it("cannot be completed twice", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    await browserPut(r, jpeg);
    expect((await du.completeDirectUpload(form(), { claim: r.claim })).ok).toBe(true);
    expect(await du.completeDirectUpload(form(), { claim: r.claim })).toEqual({ ok: false, status: 400, error: "not_uploaded" });
    expect(inserted).toHaveLength(1);
  }, 60_000);
});

describe("what arrived is checked, not trusted", () => {
  const upload = async (bytes: Buffer, declared = bytes.length) => {
    const r = await init({ size: declared });
    if (!r.ok) throw new Error(r.error);
    await browserPut(r, bytes);
    return { r, out: await du.completeDirectUpload(form(), { claim: r.claim }) };
  };
  it("rejects a file that is not what was declared in size, and deletes it", async () => {
    const { r, out } = await upload(jpeg.subarray(0, 1000), 1500).catch(() => ({ r: { id: "" }, out: { ok: false, status: -1, error: "put-failed" } }));
    // a store that enforces the signed length refuses the PUT; one that does not is caught by the size check
    expect(out).toMatchObject({ ok: false });
    expect(["put-failed", "too_large", "not_uploaded"]).toContain((out as { error: string }).error);
    if (r.id) expect(await st.objectExists("staging", r.id)).toBe(false);
  });
  it("rejects a web page sent as a photo, and deletes it", async () => {
    const html = Buffer.from("<html><script>alert(1)</script></html>".padEnd(200, " "));
    const { r, out } = await upload(html);
    expect(out).toEqual({ ok: false, status: 415, error: "unsupported_type" });
    expect(await st.objectExists("staging", r.id)).toBe(false);
    expect(await st.listObjects("customer-private", "")).toEqual([]);
    expect(inserted).toHaveLength(0);
  });
  it("rejects an iPhone HEIC file with its own message", async () => {
    const heic = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic"), Buffer.alloc(200)]);
    expect((await upload(heic)).out).toEqual({ ok: false, status: 415, error: "heic" });
  });
  it("rejects a file with a JPEG header but garbage inside", async () => {
    const broken = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400, 7)]);
    const { r, out } = await upload(broken);
    expect(out).toEqual({ ok: false, status: 415, error: "unreadable" });
    expect(await st.objectExists("staging", r.id)).toBe(false);
  });
});

describe("claims", () => {
  it("are tied to one form", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    await browserPut(r, jpeg);
    expect(await du.completeDirectUpload(form({ id: "e1e1e1e1-e1e1-41e1-81e1-e1e1e1e1e1e1" }), { claim: r.claim })).toEqual({ ok: false, status: 400, error: "bad_claim" });
    expect(await st.objectExists("staging", r.id)).toBe(true); // someone else's attempt does not destroy it
  }, 60_000);
  it.each([["garbage", "abc"], ["missing", undefined], ["a number", 5]])("reject %s", async (_n, claim) => {
    expect(await du.completeDirectUpload(form(), { claim })).toEqual({ ok: false, status: 400, error: "bad_claim" });
  });
  it("reject a tampered or expired claim, and one signed with another secret", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    expect(await du.completeDirectUpload(form(), { claim: r.claim.slice(0, -3) + "xyz" })).toMatchObject({ error: "bad_claim" });
    const payload = JSON.stringify({ f: FORM, i: r.id, k: "couple_photos", n: 1, t: "image/jpeg" });
    expect(await du.completeDirectUpload(form(), { claim: tokens.sign(payload, process.env.TOKEN_SECRET!, -5) })).toMatchObject({ error: "bad_claim" });
    expect(await du.completeDirectUpload(form(), { claim: tokens.sign(payload, "another-secret", 600) })).toMatchObject({ error: "bad_claim" });
  });
  it("cannot point at a path outside staging", async () => {
    const payload = JSON.stringify({ f: FORM, i: "../customer-private/x", k: "couple_photos", n: 1, t: "image/jpeg" });
    expect(await du.completeDirectUpload(form(), { claim: tokens.sign(payload, process.env.TOKEN_SECRET!, 600) })).toMatchObject({ error: "bad_claim" });
  });
  it("stop at the field's limit and clean up", async () => {
    const r = await init();
    if (!r.ok) throw new Error(r.error);
    await browserPut(r, jpeg);
    const full = form({ uploads: [{ id: "a", field_key: "couple_photos", path: "x" }, { id: "b", field_key: "couple_photos", path: "y" }] });
    expect(await du.completeDirectUpload(full, { claim: r.claim })).toEqual({ ok: false, status: 400, error: "too_many" });
    expect(await st.objectExists("staging", r.id)).toBe(false);
  }, 60_000);
});
