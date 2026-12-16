import { describe, expect, it, vi } from "vitest";
import { handleMedia, parseManifest, parseRange, signMediaToken, verifyMediaToken, type Manifest, type MediaDeps } from "../../workers/media/src/core";

const W1 = "11111111-1111-4111-8111-111111111111";
const W2 = "22222222-2222-4222-8222-222222222222";
const A1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const A2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const SECRET = "test-signing-secret";

const manifest = (over: Partial<Manifest> & { weddingId?: string; slug?: string } = {}): Manifest => {
  const weddingId = over.weddingId ?? W1;
  const slug = over.slug ?? "rahul-weds-priya";
  const epoch = over.epoch ?? 7;
  return {
    v: 1, weddingId, slug, epoch, visibility: over.visibility ?? "public",
    assets: over.assets ?? { [A1]: { key: `published/${weddingId}/${A1}-${epoch}.jpg`, type: "image/jpeg", size: 1000 }, "music-x1": { key: `published/${weddingId}/music-x1-${epoch}.mp3`, type: "audio/mpeg", size: 5000 } },
  };
};
const stream = (s: string) => new Response(s).body!;
const read = async (b: ReadableStream | null) => (b ? await new Response(b).text() : "");

/** Fake store: manifests by slug, objects by key. */
function deps(manifests: Record<string, unknown>, objects: Record<string, string> = {}, extra: Partial<MediaDeps> = {}) {
  const object = vi.fn(async (key: string, range?: { offset: number; length: number }) => {
    if (!(key in objects)) return null;
    const all = objects[key];
    return { body: stream(range ? all.slice(range.offset, range.offset + range.length) : all) };
  });
  const d: MediaDeps = { manifest: vi.fn(async (slug: string) => manifests[slug] ?? null), object, signingSecret: SECRET, ...extra };
  return { d, object };
}
const photoKey = `published/${W1}/${A1}-7.jpg`;
const req = (o: Partial<Parameters<typeof handleMedia>[0]> = {}) => ({ method: "GET", slug: "rahul-weds-priya", assetId: A1, ...o });

describe("parseManifest", () => {
  it("accepts a well-formed manifest", () => expect(parseManifest(manifest(), "rahul-weds-priya")).toMatchObject({ weddingId: W1, epoch: 7 }));
  it.each([
    ["not an object", "x"], ["null", null], ["array", []], ["wrong version", { ...manifest(), v: 2 }], ["wrong slug", { ...manifest(), slug: "someone-else" }],
    ["bad wedding id", { ...manifest(), weddingId: "nope" }], ["negative epoch", { ...manifest(), epoch: -1 }], ["fractional epoch", { ...manifest(), epoch: 1.5 }],
    ["bad visibility", { ...manifest(), visibility: "everyone" }], ["assets is a list", { ...manifest(), assets: [] }],
    ["asset id with underscore", manifest({ assets: { __proto__x: { key: `published/${W1}/a.jpg`, type: "image/jpeg", size: 1 } } as never })],
    ["key in another wedding's folder", manifest({ assets: { [A1]: { key: `published/${W2}/${A1}-7.jpg`, type: "image/jpeg", size: 1 } } })],
    ["key outside published/", manifest({ assets: { [A1]: { key: `state/rahul-weds-priya.json`, type: "image/jpeg", size: 1 } } })],
    ["key with traversal", manifest({ assets: { [A1]: { key: `published/${W1}/../${W2}/x.jpg`, type: "image/jpeg", size: 1 } } })],
    ["key with double slash", manifest({ assets: { [A1]: { key: `published/${W1}//x.jpg`, type: "image/jpeg", size: 1 } } })],
    ["html type", manifest({ assets: { [A1]: { key: photoKey, type: "text/html", size: 1 } } })],
    ["svg type", manifest({ assets: { [A1]: { key: photoKey, type: "image/svg+xml", size: 1 } } })],
    ["zero size", manifest({ assets: { [A1]: { key: photoKey, type: "image/jpeg", size: 0 } } })],
    ["huge size", manifest({ assets: { [A1]: { key: photoKey, type: "image/jpeg", size: 201 * 1024 * 1024 } } })],
    ["too many assets", manifest({ assets: Object.fromEntries(Array.from({ length: 501 }, (_, i) => [`a${i}`, { key: `published/${W1}/a${i}.jpg`, type: "image/jpeg", size: 1 }])) })],
  ])("refuses %s", (_n, raw) => expect(parseManifest(raw, "rahul-weds-priya")).toBeNull());
});

describe("parseRange", () => {
  it.each([
    [null, 1000, "full"], ["bytes=0-99", 1000, { start: 0, end: 99 }], ["bytes=500-", 1000, { start: 500, end: 999 }], ["bytes=-100", 1000, { start: 900, end: 999 }],
    ["bytes=0-99999", 1000, { start: 0, end: 999 }], ["bytes=-5000", 1000, { start: 0, end: 999 }],
    ["bytes=1000-", 1000, "invalid"], ["bytes=5-2", 1000, "invalid"], ["bytes=0-1,5-9", 1000, "invalid"], ["bytes=-", 1000, "invalid"], ["bytes=-0", 1000, "invalid"], ["items=0-1", 1000, "invalid"], ["bytes=a-b", 1000, "invalid"],
  ])("%s of %s -> %j", (h, size, want) => expect(parseRange(h as string | null, size as number)).toEqual(want));
});

describe("serving", () => {
  it("serves a listed asset with safe headers", async () => {
    const { d } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: "x".repeat(1000) });
    const r = await handleMedia(req(), d);
    expect(r.status).toBe(200);
    expect(r.headers).toMatchObject({ "Content-Type": "image/jpeg", "Content-Length": "1000", ETag: `"7-${A1}"`, "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" });
    expect(r.headers["Cache-Control"]).toBe("public, max-age=60, must-revalidate");
    expect((await read(r.body)).length).toBe(1000);
  });
  it("answers HEAD from the manifest without reading the object", async () => {
    const { d, object } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: "x".repeat(1000) });
    const r = await handleMedia(req({ method: "HEAD" }), d);
    expect(r).toMatchObject({ status: 200, body: null });
    expect(r.headers["Content-Length"]).toBe("1000");
    expect(object).not.toHaveBeenCalled();
  });
  it("answers 304 for a matching ETag without reading the object, and serves again once the epoch changes", async () => {
    const { d, object } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: "x".repeat(1000) });
    for (const inm of [`"7-${A1}"`, `W/"7-${A1}"`, `"other", "7-${A1}"`.replace('"7-', '"7-'), "*"]) {
      expect((await handleMedia(req({ ifNoneMatch: inm }), d)).status, inm).toBe(304);
    }
    expect(object).not.toHaveBeenCalled();
    // republished: new epoch, new object key, old ETag no longer matches
    const { d: d2 } = deps({ "rahul-weds-priya": manifest({ epoch: 8 }) }, { [`published/${W1}/${A1}-8.jpg`]: "y".repeat(1000) });
    const r = await handleMedia(req({ ifNoneMatch: `"7-${A1}"` }), d2);
    expect(r.status).toBe(200);
    expect(r.headers.ETag).toBe(`"8-${A1}"`);
    expect(await read(r.body)).toBe("y".repeat(1000));
  });
  it("serves byte ranges for audio and video seeking", async () => {
    const data = "0123456789".repeat(100);
    const { d, object } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: data });
    const r = await handleMedia(req({ range: "bytes=10-19" }), d);
    expect(r.status).toBe(206);
    expect(r.headers["Content-Range"]).toBe("bytes 10-19/1000");
    expect(r.headers["Content-Length"]).toBe("10");
    expect(await read(r.body)).toBe("0123456789");
    expect(object).toHaveBeenCalledWith(photoKey, { offset: 10, length: 10 });
    expect((await handleMedia(req({ range: "bytes=-5" }), d)).headers["Content-Range"]).toBe("bytes 995-999/1000");
  });
  it("refuses unsatisfiable and multiple ranges", async () => {
    const { d } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: "x".repeat(1000) });
    for (const range of ["bytes=1000-", "bytes=0-1,5-9", "bytes=9-1"]) {
      const r = await handleMedia(req({ range }), d);
      expect(r.status, range).toBe(416);
      expect(r.headers["Content-Range"]).toBe("bytes */1000");
    }
  });
});

describe("access", () => {
  it("is 404 for an unpublished wedding (no manifest)", async () => {
    const { d, object } = deps({}, { [photoKey]: "x".repeat(1000) });
    expect((await handleMedia(req(), d)).status).toBe(404);
    expect(object).not.toHaveBeenCalled(); // the file exists in storage, but nothing opens it
  });
  it("is 404 for an asset that is not listed, and for another wedding's asset", async () => {
    const m1 = manifest();
    const m2 = manifest({ weddingId: W2, slug: "other-couple", assets: { [A2]: { key: `published/${W2}/${A2}-7.jpg`, type: "image/jpeg", size: 10 } } });
    const { d, object } = deps({ "rahul-weds-priya": m1, "other-couple": m2 }, { [photoKey]: "x".repeat(1000), [`published/${W2}/${A2}-7.jpg`]: "secret" });
    expect((await handleMedia(req({ assetId: A2 }), d)).status).toBe(404); // wedding 2's asset under wedding 1's slug
    expect((await handleMedia(req({ slug: "other-couple", assetId: A1 }), d)).status).toBe(404);
    expect((await handleMedia(req({ assetId: "does-not-exist" }), d)).status).toBe(404);
    expect(object).not.toHaveBeenCalled();
  });
  it("cannot be tricked with inherited property names or odd ids", async () => {
    const { d, object } = deps({ "rahul-weds-priya": manifest() }, {});
    for (const id of ["constructor", "tostring", "hasownproperty", "proto", "..", "a/b", "A1", "x".repeat(81), ""]) {
      expect((await handleMedia(req({ assetId: id }), d)).status, id).toBe(404);
    }
    for (const slug of ["", "UPPER", "a_b", "../x", "x".repeat(61), "a--"]) expect((await handleMedia(req({ slug }), d)).status, slug).toBe(404);
    expect(object).not.toHaveBeenCalled();
  });
  it("answers the same plain 404 whatever is wrong", async () => {
    const { d } = deps({ "rahul-weds-priya": manifest() }, {});
    const a = await handleMedia(req({ assetId: "nope" }), d);
    const b = await handleMedia(req({ slug: "nobody" }), d);
    expect(a).toEqual(b);
    expect(a.headers["Cache-Control"]).toBe("no-store");
  });
  it("only allows GET and HEAD", async () => {
    const { d } = deps({ "rahul-weds-priya": manifest() }, { [photoKey]: "x" });
    for (const method of ["POST", "PUT", "DELETE", "PATCH", "OPTIONS"]) {
      const r = await handleMedia(req({ method }), d);
      expect(r.status, method).toBe(405);
      expect(r.headers.Allow).toBe("GET, HEAD");
    }
  });
  it("treats a damaged manifest as unpublished", async () => {
    const { d } = deps({ "rahul-weds-priya": { v: 1, slug: "rahul-weds-priya", weddingId: "garbage" } }, {});
    expect((await handleMedia(req(), d)).status).toBe(404);
  });
});

describe("failures", () => {
  it("says 502 without detail when storage fails, and 404 when a listed object is missing", async () => {
    const boom = { manifest: async () => { throw new Error("R2 exploded: secret-detail"); }, object: async () => null } as MediaDeps;
    const a = await handleMedia(req(), boom);
    expect(a.status).toBe(502);
    expect(JSON.stringify(a)).not.toContain("secret-detail");
    const { d } = deps({ "rahul-weds-priya": manifest() }, {}, { object: async () => { throw new Error("boom"); } });
    expect((await handleMedia(req(), d)).status).toBe(502);
    const { d: d3 } = deps({ "rahul-weds-priya": manifest() }, {}); // manifest lists the file, the file is not there
    expect((await handleMedia(req(), d3)).status).toBe(404);
  });
});

describe("password-protected sites", () => {
  const now = 1_800_000_000;
  const prot = manifest({ visibility: "password" });
  const objs = { [photoKey]: "x".repeat(1000) };
  it("need a valid, current, slug-bound token", async () => {
    const { d } = deps({ "rahul-weds-priya": prot }, objs);
    const good = await signMediaToken(SECRET, "rahul-weds-priya", now + 3600);
    const r = await handleMedia(req({ token: good, now: now * 1000 }), d);
    expect(r.status).toBe(200);
    expect(r.headers["Cache-Control"]).toBe("private, max-age=60, must-revalidate");
    expect((await handleMedia(req({ now: now * 1000 }), d)).status).toBe(404); // no token
    expect((await handleMedia(req({ token: "", now: now * 1000 }), d)).status).toBe(404);
    expect((await handleMedia(req({ token: good.slice(0, -2) + "xx", now: now * 1000 }), d)).status).toBe(404); // tampered
    expect((await handleMedia(req({ token: await signMediaToken(SECRET, "rahul-weds-priya", now - 1), now: now * 1000 }), d)).status).toBe(404); // expired
    expect((await handleMedia(req({ token: await signMediaToken(SECRET, "other-couple", now + 3600), now: now * 1000 }), d)).status).toBe(404); // another site's token
    expect((await handleMedia(req({ token: await signMediaToken("wrong-secret", "rahul-weds-priya", now + 3600), now: now * 1000 }), d)).status).toBe(404);
    expect((await handleMedia(req({ token: await signMediaToken(SECRET, "rahul-weds-priya", now + 30 * 86_400), now: now * 1000 }), d)).status).toBe(404); // absurdly long
  });
  it("are never served when the Worker has no secret", async () => {
    const { d } = deps({ "rahul-weds-priya": prot }, objs, { signingSecret: undefined });
    expect((await handleMedia(req({ token: await signMediaToken(SECRET, "rahul-weds-priya", now + 3600), now: now * 1000 }), d)).status).toBe(404);
  });
  it("don't ask public or unlisted sites for a token", async () => {
    for (const visibility of ["public", "unlisted"] as const) {
      const { d } = deps({ "rahul-weds-priya": manifest({ visibility }) }, objs);
      expect((await handleMedia(req(), d)).status).toBe(200);
    }
  });
  it("verifyMediaToken rejects malformed tokens", async () => {
    for (const t of ["", "abc", "1.2.3", `${now + 10}.`, `x.y`, null, undefined]) expect(await verifyMediaToken(SECRET, "s", t as string, now), String(t)).toBe(false);
  });
});
