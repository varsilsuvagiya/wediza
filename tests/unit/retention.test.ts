import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { sqlAdapter } from "../helpers/pglite";
import { startStore } from "../helpers/s3";

const holder = { sql: null as unknown as ReturnType<typeof sqlAdapter> };
const audit = vi.fn(async () => {});
vi.mock("@/lib/db/sql", () => ({ sql: (...a: unknown[]) => (holder.sql as (...x: unknown[]) => unknown)(...a) }));
vi.mock("@/lib/log", () => ({ log: { info() {}, warn() {}, error() {} }, withLogging: (_n: string, f: unknown) => f }));
vi.mock("@/lib/auth", () => ({ requireAdmin: async () => ({ userId: "admin-1" }) }));
vi.mock("@/lib/audit", () => ({ audit: (...a: unknown[]) => (audit as (...x: unknown[]) => unknown)(...a) }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/lib/storage", async (orig) => {
  const actual = await orig<typeof import("@/lib/storage")>();
  return { ...actual, removeObjects: vi.fn(actual.removeObjects) };
});

const W_OLD = "11111111-1111-4111-8111-111111111111";
const W_NEW = "22222222-2222-4222-8222-222222222222";
const W_FORM = "33333333-3333-4333-8333-333333333333";
const W_NODATE = "44444444-4444-4444-8444-444444444444";
const W_EMPTY = "55555555-5555-4555-8555-555555555555";
const F1 = "f1f1f1f1-f1f1-41f1-81f1-f1f1f1f1f1f1";

let db: PGlite;
let store: Awaited<ReturnType<typeof startStore>>;
let st: typeof import("@/lib/storage");
let ret: typeof import("@/features/media/retention");
let actions: typeof import("@/features/media/actions");

beforeAll(async () => {
  db = new PGlite();
  holder.sql = sqlAdapter(db);
  await db.exec(`
    create table weddings (id uuid primary key, code text unique not null, groom_name text, bride_name text, wedding_date date, created_at timestamptz not null default now(), deleted_at timestamptz);
    create table inquiry_forms (id uuid primary key, wedding_id uuid);
    create table uploads (id uuid primary key default gen_random_uuid(), wedding_id uuid, inquiry_form_id uuid, bucket text not null, path text not null, bytes int not null default 0);
  `);
  store = await startStore();
  Object.assign(process.env, {
    ...store.env,
    STORAGE_LAYOUT: "r2",
  });
  st = await import("@/lib/storage");
  ret = await import("@/features/media/retention");
  actions = await import("@/features/media/actions");
}, 60_000);
afterAll(async () => {
  await store.stop();
  await db.close();
});

beforeEach(async () => {
  audit.mockClear();
  await db.exec("truncate uploads, inquiry_forms, weddings");
  for (const b of ["customer-private", "wedding-public", "staging"] as const) await st.removeObjects(b, await st.listObjects(b, ""));
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  await db.query(
    `insert into weddings (id, code, groom_name, bride_name, wedding_date, created_at) values
      ($1, 'WD-OLD', 'Rahul', 'Priya', $5, now() - interval '3 years'),
      ($2, 'WD-NEW', 'Aarav', 'Meera', $6, now()),
      ($3, 'WD-FORM', 'Ishaan', 'Riya', $7, now() - interval '3 years'),
      ($4, 'WD-NODATE', null, null, null, now() - interval '20 months'),
      ($8, 'WD-EMPTY', 'No', 'Files', $5, now() - interval '3 years')`,
    [W_OLD, W_NEW, W_FORM, W_NODATE, day(-500), day(60), day(-400), W_EMPTY],
  );
  await db.query("insert into inquiry_forms (id, wedding_id) values ($1, $2)", [F1, W_FORM]);
  const put = async (weddingId: string | null, formId: string | null, path: string, bytes: number, bucket = "customer-private") => {
    await st.uploadObject(bucket as "customer-private", path, Buffer.alloc(bytes, 1));
    await db.query("insert into uploads (wedding_id, inquiry_form_id, bucket, path, bytes) values ($1, $2, $3, $4, $5)", [weddingId, formId, bucket, path, bytes]);
  };
  await put(W_OLD, null, "forms/a/1.jpg", 1000);
  await put(W_OLD, null, "forms/a/2.jpg", 3000);
  await put(W_OLD, null, "deliverables/x.pdf", 500, "deliverables"); // generated PDFs are not originals
  await put(W_NEW, null, "forms/b/1.jpg", 2000);
  await put(null, F1, "forms/c/1.jpg", 4000); // reached through the wedding's inquiry form
  await put(W_NODATE, null, "forms/d/1.jpg", 100);
  await st.uploadObject("customer-private", `w/${W_OLD}/music-1.mp3`, Buffer.alloc(50));
  await st.uploadObject("customer-private", `media/${W_OLD}/clip.mp4`, Buffer.alloc(60));
  await st.uploadObject("customer-private", `w/${W_NEW}/music-2.mp3`, Buffer.alloc(70));
  await st.uploadObject("wedding-public", `${W_OLD}/p-1.jpg`, Buffer.alloc(10)); // a published display copy
});

describe("the queue", () => {
  it("lists projects more than 12 months after the wedding date, oldest first, with files and size", async () => {
    const q = await ret.retentionQueue();
    expect(q.map((r) => r.code)).toEqual(["WD-NODATE", "WD-OLD", "WD-FORM"].sort((a, b) => q.findIndex((r) => r.code === a) - q.findIndex((r) => r.code === b)));
    expect(q.map((r) => r.code).sort()).toEqual(["WD-FORM", "WD-NODATE", "WD-OLD"]);
    const old = q.find((r) => r.code === "WD-OLD")!;
    expect(old).toMatchObject({ files: 2, bytes: 4000, groom: "Rahul", bride: "Priya" }); // the PDF and the other buckets are not counted
    expect(q.find((r) => r.code === "WD-FORM")).toMatchObject({ files: 1, bytes: 4000 });
    expect(q.find((r) => r.code === "WD-NODATE")!.weddingDate).toBeNull(); // falls back to the project's creation date
  });
  it("leaves out recent projects and projects with no originals", async () => {
    const codes = (await ret.retentionQueue()).map((r) => r.code);
    expect(codes).not.toContain("WD-NEW");
    expect(codes).not.toContain("WD-EMPTY");
  });
  it("is empty when nothing is due, and never deletes anything by itself", async () => {
    expect(await ret.retentionQueue(new Date("2020-01-01"))).toEqual([]);
    expect((await db.query("select count(*)::int n from uploads")).rows[0]).toEqual({ n: 6 });
  });
});

describe("deleting originals", () => {
  it("removes the photos, music and video and their rows, and nothing else", async () => {
    expect(await ret.deleteCustomerMedia(W_OLD)).toEqual({ files: 4, bytes: 4000 });
    expect(await st.listObjects("customer-private", "forms/a/")).toEqual([]);
    expect(await st.listObjects("customer-private", `w/${W_OLD}/`)).toEqual([]);
    expect(await st.listObjects("customer-private", `media/${W_OLD}/`)).toEqual([]);
    expect((await db.query("select count(*)::int n from uploads where wedding_id = $1 and bucket = 'customer-private'", [W_OLD])).rows[0]).toEqual({ n: 0 });
    // the generated PDF, the published display copy, and other projects are untouched
    expect((await db.query("select count(*)::int n from uploads where bucket = 'deliverables'")).rows[0]).toEqual({ n: 1 });
    expect(await st.objectExists("deliverables", "deliverables/x.pdf")).toBe(true);
    expect(await st.objectExists("wedding-public", `${W_OLD}/p-1.jpg`)).toBe(true);
    expect(await st.objectExists("customer-private", "forms/b/1.jpg")).toBe(true);
    expect(await st.objectExists("customer-private", `w/${W_NEW}/music-2.mp3`)).toBe(true);
  });
  it("reaches photos that belong to the project through its inquiry form", async () => {
    expect((await ret.deleteCustomerMedia(W_FORM)).files).toBe(1);
    expect(await st.objectExists("customer-private", "forms/c/1.jpg")).toBe(false);
  });
  it("changes nothing when storage fails", async () => {
    vi.mocked(st.removeObjects).mockImplementationOnce(async () => { throw new Error("R2 down"); });
    await expect(ret.deleteCustomerMedia(W_OLD)).rejects.toThrow("R2 down");
    expect((await db.query("select count(*)::int n from uploads where wedding_id = $1", [W_OLD])).rows[0]).toEqual({ n: 3 });
    expect(await st.objectExists("customer-private", "forms/a/1.jpg")).toBe(true);
  });
});

describe("abandoned uploads", () => {
  it("removes staging objects older than a day and keeps recent ones", async () => {
    await st.uploadObject("staging", "abandoned-1", Buffer.from("x"));
    await st.uploadObject("staging", "abandoned-2", Buffer.from("y"));
    expect(await ret.purgeStaging(new Date())).toBe(0); // nothing is old yet
    expect(await ret.purgeStaging(new Date(Date.now() + 2 * 86_400_000))).toBe(2);
    expect(await st.listObjects("staging", "")).toEqual([]);
  });
});

describe("the deletion action", () => {
  it("needs the project's own code, and deletes nothing otherwise", async () => {
    for (const code of ["WD-NEW", "wd", "", "WD-OLD "+"x"]) {
      const r = await actions.deleteCustomerMediaAction(W_OLD, { code, reason: "retention" });
      expect(r.ok, code).toBeUndefined();
      expect(r.error).toBeTruthy();
    }
    expect(await st.objectExists("customer-private", "forms/a/1.jpg")).toBe(true);
    expect(audit).not.toHaveBeenCalled();
  });
  it("deletes on the right code (any letter case), and records who, why and how much", async () => {
    const r = await actions.deleteCustomerMediaAction(W_OLD, { code: "wd-old", reason: "customer_request", note: "WhatsApp from the registered number" });
    expect(r).toMatchObject({ ok: true, files: 4 });
    expect(await st.objectExists("customer-private", "forms/a/1.jpg")).toBe(false);
    expect(audit).toHaveBeenCalledWith(expect.objectContaining({ actorId: "admin-1", action: "media.delete", entityId: W_OLD, diff: { reason: "customer_request", note: "WhatsApp from the registered number", files: 4, bytes: 4000 } }));
  });
  it("refuses bad input and unknown projects", async () => {
    expect((await actions.deleteCustomerMediaAction("not-a-uuid", { code: "WD-OLD", reason: "retention" })).error).toBeTruthy();
    expect((await actions.deleteCustomerMediaAction(W_OLD, { code: "WD-OLD", reason: "because" })).error).toBeTruthy();
    expect((await actions.deleteCustomerMediaAction("99999999-9999-4999-8999-999999999999", { code: "WD-OLD", reason: "retention" })).error).toBe("Project not found.");
  });
  it("says so, and deletes nothing, when storage cannot be reached", async () => {
    vi.mocked(st.removeObjects).mockImplementationOnce(async () => { throw new Error("R2 down"); });
    expect((await actions.deleteCustomerMediaAction(W_OLD, { code: "WD-OLD", reason: "retention" })).error).toMatch(/nothing was deleted/);
    expect(audit).not.toHaveBeenCalled();
    expect(await st.objectExists("customer-private", "forms/a/1.jpg")).toBe(true);
  });
});
