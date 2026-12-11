/**
 * Publish -> serve -> republish -> unpublish -> reconcile, on the R2 layout against a real S3-compatible server,
 * with real images and the real serving rules. The database is a small scripted stand-in.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import S3rver from "s3rver";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

type Wedding = { id: string; slug: string | null; published_at: string | null; deleted_at: string | null };
const db = { weddings: [] as Wedding[] };

vi.mock("@/lib/db/sql", () => ({
  sql: async (strings: TemplateStringsArray, ...v: unknown[]) => {
    const text = strings.join("?").replace(/\s+/g, " ").trim();
    if (text.startsWith("select slug from weddings where id =")) return db.weddings.filter((w) => w.id === v[0]).map((w) => ({ slug: w.slug }));
    if (text.startsWith("select id, published_at, deleted_at from weddings where slug =")) return db.weddings.filter((w) => w.slug === v[0]);
    if (text.startsWith("select published_at, deleted_at from weddings where id =")) return db.weddings.filter((w) => w.id === v[0]);
    throw new Error(`unscripted query: ${text}`);
  },
}));
vi.mock("@/lib/log", () => ({ log: { info() {}, warn() {}, error() {} }, withLogging: (_n: string, f: unknown) => f }));
vi.mock("@/lib/storage", async (orig) => {
  const actual = await orig<typeof import("@/lib/storage")>();
  return { ...actual, removeObjects: vi.fn(actual.removeObjects) };
});

const W1 = "11111111-1111-4111-8111-111111111111";
const W2 = "22222222-2222-4222-8222-222222222222";
const P1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const P2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const MUSIC_UUID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const MUSIC_PATH = `w/${W1}/music-${MUSIC_UUID}.mp3`;
const SLUG = "rahul-weds-priya";

let server: S3rver;
let dir: string;
let st: typeof import("@/lib/storage");
let media: typeof import("@/features/site/media");
let manifest: typeof import("@/features/site/manifest");
let core: typeof import("../../workers/media/src/core");
let original1: Buffer;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "wz-media-"));
  server = new S3rver({ port: 0, address: "127.0.0.1", silent: true, directory: dir, configureBuckets: [{ name: "wediza-private-t", configs: [] }, { name: "wediza-published-t", configs: [] }] });
  const addr = await server.run();
  Object.assign(process.env, {
    S3_ENDPOINT: `http://127.0.0.1:${addr.port}`, S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "S3RVER", S3_SECRET_ACCESS_KEY: "S3RVER",
    STORAGE_LAYOUT: "r2", R2_PRIVATE_BUCKET: "wediza-private-t", R2_PUBLISHED_BUCKET: "wediza-published-t",
  });
  st = await import("@/lib/storage");
  media = await import("@/features/site/media");
  manifest = await import("@/features/site/manifest");
  core = await import("../../workers/media/src/core");
  const noise = Buffer.alloc(3000 * 2000 * 3);
  for (let i = 0; i < noise.length; i += 4) noise.writeUInt32LE((Math.random() * 2 ** 32) >>> 0, Math.min(i, noise.length - 4));
  original1 = await sharp(noise, { raw: { width: 3000, height: 2000, channels: 3 } }).jpeg({ quality: 90 }).toBuffer();
}, 60_000);
afterAll(async () => {
  await server.close();
  rmSync(dir, { recursive: true, force: true });
});
beforeEach(async () => {
  db.weddings = [{ id: W1, slug: SLUG, published_at: "2026-12-11T00:00:00Z", deleted_at: null }];
  for (const [b, p] of [["state", ""], ["wedding-public", ""], ["customer-private", ""]] as const) await st.removeObjects(b, await st.listObjects(b, p));
  await st.uploadObject("customer-private", `forms/f1/${P1}.jpg`, original1, { contentType: "image/jpeg" });
  await st.uploadObject("customer-private", `forms/f1/${P2}.jpg`, await sharp({ create: { width: 800, height: 1200, channels: 3, background: "#369" } }).jpeg().toBuffer(), { contentType: "image/jpeg" });
  await st.uploadObject("customer-private", MUSIC_PATH, Buffer.from("ID3-fake-music-bytes"), { contentType: "audio/mpeg" });
});

const photos = [{ id: P1, path: `forms/f1/${P1}.jpg` }, { id: P2, path: `forms/f1/${P2}.jpg` }];
const read = async (b: ReadableStream | null) => (b ? Buffer.from(await new Response(b).arrayBuffer()) : Buffer.alloc(0));

/** Exactly what the /media fallback route does: manifest and files from the private published bucket. */
const deps = (): import("../../workers/media/src/core").MediaDeps => ({
  manifest: async (slug) => {
    const o = await st.getObjectStream("state", `${slug}.json`);
    return o ? JSON.parse(await new Response(o.body).text()) : null;
  },
  object: async (key, range) => {
    const path = (await import("@/lib/storage-layout")).logicalPath("wedding-public", key);
    return path ? await st.getObjectStream("wedding-public", path, range) : null;
  },
});
const serve = (assetId: string, extra: Partial<Parameters<typeof core.handleMedia>[0]> = {}, slug = SLUG) => core.handleMedia({ method: "GET", slug, assetId, ...extra }, deps());

async function publish(epoch: number, visibility: "public" | "unlisted" | "password" = "public") {
  const assets = await media.publishAssets({ weddingId: W1, epoch, photos, musicPath: MUSIC_PATH });
  await manifest.writeManifest({ v: 1, weddingId: W1, slug: SLUG, epoch, visibility, assets });
  return assets;
}

describe("publishing", () => {
  it("writes a 2000 px display copy of each photo, never the original, and copies the music", async () => {
    const assets = await media.publishAssets({ weddingId: W1, epoch: 3, photos, musicPath: MUSIC_PATH });
    expect(Object.keys(assets).sort()).toEqual([P1, P2, `music-${MUSIC_UUID}`].sort());
    expect(assets[P1].key).toBe(`published/${W1}/${P1}-3.jpg`); // the physical key the Worker reads
    const derived = await st.downloadObject("wedding-public", `${W1}/${P1}-3.jpg`);
    const meta = await sharp(derived).metadata();
    expect(Math.max(meta.width!, meta.height!)).toBe(2000);
    expect(derived.length).toBeLessThan(original1.length);
    expect(derived.length).toBe(assets[P1].size);
    expect(meta.exif).toBeUndefined(); // no metadata
    // the small photo is not enlarged
    expect((await sharp(await st.downloadObject("wedding-public", `${W1}/${P2}-3.jpg`)).metadata()).height).toBe(1200);
    expect((await st.downloadObject("wedding-public", `${W1}/music-${MUSIC_UUID}-3.mp3`)).toString()).toBe("ID3-fake-music-bytes");
    // the originals are untouched, in the other bucket
    expect((await st.downloadObject("customer-private", `forms/f1/${P1}.jpg`)).equals(original1)).toBe(true);
  }, 60_000);
  it("reports a clear error for a missing photo and publishes nothing reachable", async () => {
    await expect(media.publishAssets({ weddingId: W1, epoch: 1, photos: [{ id: P1, path: "forms/f1/missing.jpg" }], musicPath: null })).rejects.toThrow(/Could not read photo/);
    expect(await manifest.readManifest(SLUG)).toBeNull();
  });
  it("refuses a photo that is not an image", async () => {
    await st.uploadObject("customer-private", "forms/f1/bad.jpg", Buffer.from("not an image"));
    await expect(media.publishAssets({ weddingId: W1, epoch: 1, photos: [{ id: P1, path: "forms/f1/bad.jpg" }], musicPath: null })).rejects.toThrow(/could not be prepared/);
  });
});

describe("serving what was published", () => {
  it("is not reachable until the manifest is written, and then serves bytes, ranges and 304", async () => {
    await media.publishAssets({ weddingId: W1, epoch: 3, photos, musicPath: MUSIC_PATH });
    expect((await serve(P1)).status).toBe(404); // files exist, manifest does not
    await publish(3);
    const r = await serve(P1);
    expect(r.status).toBe(200);
    const body = await read(r.body);
    expect(body.equals(await st.downloadObject("wedding-public", `${W1}/${P1}-3.jpg`))).toBe(true);
    expect(r.headers["Content-Length"]).toBe(String(body.length));
    const part = await serve(P1, { range: "bytes=0-9" });
    expect(part.status).toBe(206);
    expect((await read(part.body)).equals(body.subarray(0, 10))).toBe(true);
    expect((await serve(P1, { ifNoneMatch: r.headers.ETag })).status).toBe(304);
    expect((await serve(`music-${MUSIC_UUID}`)).headers["Content-Type"]).toBe("audio/mpeg");
  }, 60_000);
  it("never serves another wedding's files, or the manifest, or an original", async () => {
    await publish(3);
    for (const id of ["state", `${SLUG}`, P1.toUpperCase(), "forms", "originals"]) expect((await serve(id)).status, id).toBe(404);
    expect((await serve(P1, {}, "someone-else")).status).toBe(404);
  });
});

describe("unpublishing", () => {
  it("ends access at once, removes the published files, keeps the originals, and can be republished", async () => {
    await publish(3);
    expect((await serve(P1)).status).toBe(200);
    const out = await media.retractPublicMedia(W1);
    expect(out).toEqual({ removed: 3, leftovers: false });
    expect((await serve(P1)).status).toBe(404);
    expect(await manifest.readManifest(SLUG)).toBeNull();
    expect(await st.listObjects("wedding-public", `${W1}/`)).toEqual([]);
    expect(await st.objectExists("customer-private", `forms/f1/${P1}.jpg`)).toBe(true);
    expect(await st.objectExists("customer-private", MUSIC_PATH)).toBe(true);
    // republish works
    await publish(4);
    expect((await serve(P1)).status).toBe(200);
  }, 60_000);
  it("takes access away first even when deleting the files fails (the daily job finishes it)", async () => {
    await publish(3);
    const removeObjects = vi.mocked(st.removeObjects);
    removeObjects.mockImplementationOnce(async (bucket, paths) => { // the manifest deletion is the first call and must work
      return (await vi.importActual<typeof import("@/lib/storage")>("@/lib/storage")).removeObjects(bucket, paths);
    });
    removeObjects.mockImplementationOnce(async () => { throw new Error("R2 hiccup"); });
    const out = await media.retractPublicMedia(W1);
    expect(out.leftovers).toBe(true);
    expect((await serve(P1)).status).toBe(404); // not reachable although the files are still there
    expect((await st.listObjects("wedding-public", `${W1}/`)).length).toBe(3);
    // the daily reconciliation removes what is left (the wedding is not published any more)
    db.weddings[0].published_at = null;
    expect(await media.reconcilePublishedMedia()).toMatchObject({ filesRemoved: 3 });
    expect(await st.listObjects("wedding-public", `${W1}/`)).toEqual([]);
  }, 60_000);
  it("changes nothing and reports failure when the manifest cannot be deleted", async () => {
    await publish(3);
    vi.mocked(st.removeObjects).mockImplementationOnce(async () => { throw new Error("R2 down"); });
    await expect(media.retractPublicMedia(W1)).rejects.toThrow("R2 down");
    expect((await st.listObjects("wedding-public", `${W1}/`)).length).toBe(3); // nothing half-done
    expect((await serve(P1)).status).toBe(200); // still published, and the admin was told it failed
  }, 60_000);
});

describe("republishing", () => {
  it("serves the new epoch, retires the old files, and the old ETag stops matching", async () => {
    const first = await publish(3);
    const etag3 = (await serve(P1)).headers.ETag;
    const second = await publish(4);
    expect(await media.pruneOldEpochs(W1, second)).toBe(3);
    expect(Object.values(first).map((a) => a.key)).not.toEqual(Object.values(second).map((a) => a.key));
    expect((await st.listObjects("wedding-public", `${W1}/`)).sort()).toEqual([`${W1}/${P1}-4.jpg`, `${W1}/${P2}-4.jpg`, `${W1}/music-${MUSIC_UUID}-4.mp3`].sort());
    const r = await serve(P1, { ifNoneMatch: etag3 });
    expect(r.status).toBe(200);
    expect(r.headers.ETag).not.toBe(etag3);
  }, 90_000);
});

describe("hosting term", () => {
  it("stops serving after the term ends and serves again when it is extended", async () => {
    await publish(3);
    const day = 86_400_000;
    await manifest.setManifestExpiry(SLUG, Date.now() - day);
    expect((await serve(P1)).status).toBe(404);
    await manifest.setManifestExpiry(SLUG, Date.now() + day);
    expect((await serve(P1)).status).toBe(200);
    await manifest.setManifestExpiry(SLUG, null);
    expect((await manifest.readManifest(SLUG))!.expiresAt).toBeUndefined();
    expect(await manifest.setManifestExpiry("nobody-here", Date.now())).toBe(false);
  }, 60_000);
});

describe("daily reconciliation", () => {
  it("keeps what is published and removes the rest", async () => {
    await publish(3); // W1 is published: stays
    // a manifest and files of a wedding that was archived
    db.weddings.push({ id: W2, slug: "ghost-couple", published_at: "2026-12-01T00:00:00Z", deleted_at: "2026-12-05T00:00:00Z" });
    await st.uploadObject("wedding-public", `${W2}/${P1}-1.jpg`, Buffer.from("x"));
    await manifest.writeManifest({ v: 1, weddingId: W2, slug: "ghost-couple", epoch: 1, visibility: "public", assets: { [P1]: { key: `published/${W2}/${P1}-1.jpg`, type: "image/jpeg", size: 1 } } });
    // a manifest whose slug now belongs to a different wedding
    await manifest.writeManifest({ v: 1, weddingId: "33333333-3333-4333-8333-333333333333", slug: "reused-slug", epoch: 1, visibility: "public", assets: {} });
    db.weddings.push({ id: "44444444-4444-4444-8444-444444444444", slug: "reused-slug", published_at: "2026-12-01T00:00:00Z", deleted_at: null });
    // a manifest for a slug that no wedding has
    await manifest.writeManifest({ v: 1, weddingId: "55555555-5555-4555-8555-555555555555", slug: "no-such-wedding", epoch: 1, visibility: "public", assets: {} });
    // files of an unpublished wedding with no manifest
    db.weddings.push({ id: "66666666-6666-4666-8666-666666666666", slug: null, published_at: null, deleted_at: null });
    await st.uploadObject("wedding-public", "66666666-6666-4666-8666-666666666666/leftover-1.jpg", Buffer.from("x"));

    const out = await media.reconcilePublishedMedia();
    expect(out.manifestsRemoved).toBe(3);
    expect((await st.listObjects("state", "")).sort()).toEqual([`${SLUG}.json`]);
    expect((await st.listObjects("wedding-public", "")).every((p) => p.startsWith(`${W1}/`))).toBe(true);
    expect((await serve(P1)).status).toBe(200); // the live wedding is untouched
  }, 90_000);
});
