/** Admin music and video direct upload on the R2 layout, including multipart, against a real S3-compatible server. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import S3rver from "s3rver";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/log", () => ({ log: { info() {}, warn() {}, error() {} }, withLogging: (_n: string, f: unknown) => f }));

const W = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
let server: S3rver;
let dir: string;
let st: typeof import("@/lib/storage");
let dm: typeof import("@/features/site/direct-media");
let tokens: typeof import("@/lib/tokens");

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "wz-dmedia-"));
  server = new S3rver({ port: 0, address: "127.0.0.1", silent: true, directory: dir, configureBuckets: [{ name: "wediza-private-t", configs: [] }, { name: "wediza-published-t", configs: [] }] });
  const addr = await server.run();
  Object.assign(process.env, {
    S3_ENDPOINT: `http://127.0.0.1:${addr.port}`, S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "S3RVER", S3_SECRET_ACCESS_KEY: "S3RVER",
    STORAGE_LAYOUT: "r2", R2_PRIVATE_BUCKET: "wediza-private-t", R2_PUBLISHED_BUCKET: "wediza-published-t", TOKEN_SECRET: "direct-media-test-secret-0123456789",
  });
  st = await import("@/lib/storage");
  dm = await import("@/features/site/direct-media");
  tokens = await import("@/lib/tokens");
}, 60_000);
afterAll(async () => {
  await server.close();
  rmSync(dir, { recursive: true, force: true });
});
beforeEach(async () => {
  for (const b of ["staging", "customer-private"] as const) await st.removeObjects(b, await st.listObjects(b, ""));
});

const mp3 = (n: number) => { const b = Buffer.alloc(n, 3); Buffer.from("ID3").copy(b); return b; };
const mp4 = (n: number) => { const b = Buffer.alloc(n, 5); b.writeUInt32BE(24, 0); Buffer.from("ftypisom").copy(b, 4); return b; };
const put = (url: string, body: Buffer, headers: Record<string, string> = {}) => fetch(url, { method: "PUT", headers, body: new Uint8Array(body) });

describe("init", () => {
  it.each([
    ["an unknown kind", { kind: "gif", size: 10, type: "image/gif" }, 400, "bad_kind"],
    ["music over 20 MB", { kind: "music", size: 21 * 1048576, type: "audio/mpeg" }, 413, "too_large"],
    ["video over 100 MB", { kind: "video", size: 101 * 1048576, type: "video/mp4" }, 413, "too_large"],
    ["zero bytes", { kind: "music", size: 0, type: "audio/mpeg" }, 413, "too_large"],
    ["music that is not MP3", { kind: "music", size: 1000, type: "audio/wav" }, 415, "unsupported_type"],
    ["video that is not MP4", { kind: "video", size: 1000, type: "video/webm" }, 415, "unsupported_type"],
    ["music declared as video", { kind: "video", size: 1000, type: "audio/mpeg" }, 415, "unsupported_type"],
  ])("refuses %s", async (_n, input, status, error) => expect(await dm.initAdminMedia(W, input)).toEqual({ ok: false, status, error }));
  it("uses one PUT for a small file and parts for a large one", async () => {
    const small = await dm.initAdminMedia(W, { kind: "music", size: 3_000_000, type: "audio/mpeg" });
    expect(small).toMatchObject({ ok: true, multipart: null, single: { headers: { "Content-Type": "audio/mpeg" } } });
    const big = await dm.initAdminMedia(W, { kind: "video", size: 35 * 1048576, type: "video/mp4" });
    if (!big.ok || !big.multipart) throw new Error("expected multipart");
    expect(big.multipart.partBytes).toBe(10 * 1048576);
    expect(big.multipart.urls).toHaveLength(4); // 10 + 10 + 10 + 5 MB
  });
});

describe("music, one PUT", () => {
  it("keeps a real MP3 at the path the site editor expects, and clears staging", async () => {
    const data = mp3(300_000);
    const r = await dm.initAdminMedia(W, { kind: "music", size: data.length, type: "audio/mpeg" });
    if (!r.ok || !r.single) throw new Error("init failed");
    expect((await put(r.single.url, data, r.single.headers)).status).toBe(200);
    const done = await dm.completeAdminMedia(W, { claim: r.claim });
    if (!done.ok) throw new Error(done.error);
    expect(done.path).toMatch(new RegExp(`^w/${W}/music-[0-9a-f-]{36}\\.mp3$`)); // the shape site/schema.ts accepts
    expect((await st.downloadObject("customer-private", done.path)).equals(data)).toBe(true);
    expect(await st.objectExists("staging", r.id)).toBe(false);
    expect(done.url).toContain("X-Amz-Expires=300");
  });
  it("rejects a file that is not an MP3 whatever it was called, and deletes it", async () => {
    const data = Buffer.from("<html>not music</html>".padEnd(500));
    const r = await dm.initAdminMedia(W, { kind: "music", size: data.length, type: "audio/mpeg" });
    if (!r.ok || !r.single) throw new Error("init failed");
    await put(r.single.url, data, r.single.headers);
    expect(await dm.completeAdminMedia(W, { claim: r.claim })).toEqual({ ok: false, status: 415, error: "unsupported_type" });
    expect(await st.objectExists("staging", r.id)).toBe(false);
    expect(await st.listObjects("customer-private", "")).toEqual([]);
  });
});

describe("video, multipart", () => {
  it("assembles the parts exactly, checks it is an MP4, and keeps it privately", async () => {
    const data = mp4(25 * 1048576 + 777);
    const r = await dm.initAdminMedia(W, { kind: "video", size: data.length, type: "video/mp4" });
    if (!r.ok || !r.multipart) throw new Error("init failed");
    const parts: { partNumber: number; etag: string }[] = [];
    for (let i = 0; i < r.multipart.urls.length; i++) {
      const res = await put(r.multipart.urls[i], data.subarray(i * r.multipart.partBytes, Math.min((i + 1) * r.multipart.partBytes, data.length)));
      expect(res.status).toBe(200);
      parts.push({ partNumber: i + 1, etag: res.headers.get("etag")!.replace(/"/g, "") });
    }
    const done = await dm.completeAdminMedia(W, { claim: r.claim, parts });
    if (!done.ok) throw new Error(done.error);
    expect(done.path).toMatch(new RegExp(`^media/${W}/[0-9a-f-]{36}\\.mp4$`));
    expect(done.size).toBe(data.length);
    expect((await st.downloadObject("customer-private", done.path)).equals(data)).toBe(true);
    expect(await st.objectExists("staging", r.id)).toBe(false);
  }, 90_000);
  it("refuses a completion with missing, duplicate or foreign parts, and aborts", async () => {
    const data = mp4(26 * 1048576);
    const r = await dm.initAdminMedia(W, { kind: "video", size: data.length, type: "video/mp4" });
    if (!r.ok || !r.multipart) throw new Error("init failed");
    for (const parts of [undefined, [], [{ partNumber: 1, etag: "a" }], [{ partNumber: 1, etag: "a" }, { partNumber: 1, etag: "b" }, { partNumber: 2, etag: "c" }], [{ partNumber: 1, etag: "a" }, { partNumber: 2, etag: "b" }, { partNumber: 4, etag: "c" }], [{ partNumber: "1", etag: "a" }, { partNumber: 2, etag: "b" }, { partNumber: 3, etag: "c" }]]) {
      expect(await dm.completeAdminMedia(W, { claim: r.claim, parts })).toEqual({ ok: false, status: 400, error: "bad_parts" });
    }
  }, 60_000);
  it("rejects a file that is not an MP4 even if all parts are there", async () => {
    const data = Buffer.alloc(18 * 1048576, 9); // no ftyp box
    const r = await dm.initAdminMedia(W, { kind: "video", size: data.length, type: "video/mp4" });
    if (!r.ok || !r.multipart) throw new Error("init failed");
    const parts: { partNumber: number; etag: string }[] = [];
    for (let i = 0; i < r.multipart.urls.length; i++) {
      const res = await put(r.multipart.urls[i], data.subarray(i * r.multipart.partBytes, Math.min((i + 1) * r.multipart.partBytes, data.length)));
      parts.push({ partNumber: i + 1, etag: res.headers.get("etag")!.replace(/"/g, "") });
    }
    expect(await dm.completeAdminMedia(W, { claim: r.claim, parts })).toEqual({ ok: false, status: 415, error: "unsupported_type" });
    expect(await st.listObjects("customer-private", "")).toEqual([]);
  }, 60_000);
});

describe("claims", () => {
  it("belong to one wedding", async () => {
    const r = await dm.initAdminMedia(W, { kind: "music", size: 100, type: "audio/mpeg" });
    if (!r.ok) throw new Error(r.error);
    expect(await dm.completeAdminMedia(OTHER, { claim: r.claim })).toEqual({ ok: false, status: 400, error: "bad_claim" });
  });
  it("cannot be forged, replayed after completion, or aimed outside staging", async () => {
    expect(await dm.completeAdminMedia(W, { claim: "x.y.z" })).toMatchObject({ error: "bad_claim" });
    expect(await dm.completeAdminMedia(W, {})).toMatchObject({ error: "bad_claim" });
    const evil = JSON.stringify({ w: W, i: "../customer-private/x", k: "music", n: 1 });
    expect(await dm.completeAdminMedia(W, { claim: tokens.sign(evil, process.env.TOKEN_SECRET!, 600) })).toMatchObject({ error: "bad_claim" });
    const data = mp3(1000);
    const r = await dm.initAdminMedia(W, { kind: "music", size: data.length, type: "audio/mpeg" });
    if (!r.ok || !r.single) throw new Error("init failed");
    await put(r.single.url, data, r.single.headers);
    expect((await dm.completeAdminMedia(W, { claim: r.claim })).ok).toBe(true);
    expect(await dm.completeAdminMedia(W, { claim: r.claim })).toEqual({ ok: false, status: 400, error: "not_uploaded" });
  });
});
