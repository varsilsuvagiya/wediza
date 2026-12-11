import { describe, expect, it } from "vitest";
import worker, { type Env } from "../../workers/media/src/index";

const W = "11111111-1111-4111-8111-111111111111";
const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const goodManifest = { v: 1, weddingId: W, slug: "rahul-weds-priya", epoch: 3, visibility: "public", assets: { [A]: { key: `published/${W}/${A}-3.jpg`, type: "image/jpeg", size: 10 } } };

/** An in-memory stand-in for the R2 binding: strongly consistent, like R2. */
function bucket(initial: Record<string, string>) {
  const store = new Map(Object.entries(initial));
  const gets: string[] = [];
  const env: Env = {
    PUBLISHED: {
      async get(key, opts) {
        gets.push(key);
        const v = store.get(key);
        if (v === undefined) return null;
        const body = opts?.range ? v.slice(opts.range.offset, opts.range.offset + opts.range.length) : v;
        return { body: new Response(body).body!, json: async () => JSON.parse(v) };
      },
    },
  };
  return { env, store, gets };
}
const get = (env: Env, path: string, init: RequestInit = {}) => worker.fetch(new Request(`https://media.example.workers.dev${path}`, init), env);

describe("worker", () => {
  it("serves a published image", async () => {
    const { env } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest), [`published/${W}/${A}-3.jpg`]: "0123456789" });
    const r = await get(env, `/w/rahul-weds-priya/${A}`);
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("image/jpeg");
    expect(await r.text()).toBe("0123456789");
  });
  it("reads the manifest on every request, so unpublishing takes effect at once", async () => {
    const { env, store, gets } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest), [`published/${W}/${A}-3.jpg`]: "0123456789" });
    expect((await get(env, `/w/rahul-weds-priya/${A}`)).status).toBe(200);
    store.delete("state/rahul-weds-priya.json"); // unpublish: the manifest goes first
    expect((await get(env, `/w/rahul-weds-priya/${A}`)).status).toBe(404);
    expect((await get(env, `/w/rahul-weds-priya/${A}`, { headers: { range: "bytes=0-3" } })).status).toBe(404);
    expect(gets.filter((k) => k.startsWith("state/")).length).toBe(3);
    // the derivative is still in the bucket (cleanup comes later) but nothing opens it
    expect(store.has(`published/${W}/${A}-3.jpg`)).toBe(true);
  });
  it("serves again after a republish", async () => {
    const { env, store } = bucket({ [`published/${W}/${A}-4.jpg`]: "newer-file!" });
    expect((await get(env, `/w/rahul-weds-priya/${A}`)).status).toBe(404);
    store.set("state/rahul-weds-priya.json", JSON.stringify({ ...goodManifest, epoch: 4, assets: { [A]: { key: `published/${W}/${A}-4.jpg`, type: "image/jpeg", size: 11 } } }));
    const r = await get(env, `/w/rahul-weds-priya/${A}`);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("newer-file!");
  });
  it("passes byte ranges to the bucket", async () => {
    const { env } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest), [`published/${W}/${A}-3.jpg`]: "0123456789" });
    const r = await get(env, `/w/rahul-weds-priya/${A}`, { headers: { range: "bytes=2-5" } });
    expect(r.status).toBe(206);
    expect(await r.text()).toBe("2345");
    expect(r.headers.get("content-range")).toBe("bytes 2-5/10");
  });
  it("answers 404 for anything that is not /w/<slug>/<asset>", async () => {
    const { env, gets } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest) });
    for (const p of ["/", "/w", "/w/rahul-weds-priya", `/w/rahul-weds-priya/${A}/extra`, `/state/rahul-weds-priya.json`, "/published/x", `/w//${A}`, "/admin"]) {
      expect((await get(env, p)).status, p).toBe(404);
    }
    expect(gets).toEqual([]); // nothing was even looked up
  });
  it("cannot be used to read the manifest or other buckets' files", async () => {
    const { env } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest), "state/other.json": "{}" });
    for (const id of ["state", "rahul-weds-priya.json", "..%2Fstate%2Fother.json", "%2e%2e"]) expect((await get(env, `/w/rahul-weds-priya/${id}`)).status, id).toBe(404);
  });
  it("fails closed on a damaged manifest and says 502 when the bucket errors", async () => {
    const { env } = bucket({ "state/rahul-weds-priya.json": "{ not json" });
    expect((await get(env, `/w/rahul-weds-priya/${A}`)).status).toBe(404);
    const broken: Env = { PUBLISHED: { get: async () => { throw new Error("R2 down"); } } };
    const r = await get(broken, `/w/rahul-weds-priya/${A}`);
    expect(r.status).toBe(502);
    expect(await r.text()).toBe("");
  });
  it("rejects writes", async () => {
    const { env } = bucket({ "state/rahul-weds-priya.json": JSON.stringify(goodManifest) });
    expect((await get(env, `/w/rahul-weds-priya/${A}`, { method: "PUT", body: "x" })).status).toBe(405);
    expect((await get(env, `/w/rahul-weds-priya/${A}`, { method: "DELETE" })).status).toBe(405);
  });
});
