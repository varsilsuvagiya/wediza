import { afterEach, describe, expect, it } from "vitest";
import { publicUrl } from "@/lib/storage";

const KEYS = ["STORAGE_PUBLIC_URL", "STORAGE_PUBLIC_URL_WEDDING_PUBLIC"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
afterEach(() => KEYS.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))));

describe("publicUrl", () => {
  it("keeps the shared-base form (Supabase)", () => {
    process.env.STORAGE_PUBLIC_URL = "https://x.supabase.co/storage/v1/object/public/";
    expect(publicUrl("wedding-public", "w/1/a b.jpg")).toBe("https://x.supabase.co/storage/v1/object/public/wedding-public/w/1/a%20b.jpg");
  });
  it("uses a bucket's own address when set (R2)", () => {
    process.env.STORAGE_PUBLIC_URL = "https://x.supabase.co/storage/v1/object/public";
    process.env.STORAGE_PUBLIC_URL_WEDDING_PUBLIC = "https://media.example.com/";
    expect(publicUrl("wedding-public", "w/1/a.jpg")).toBe("https://media.example.com/w/1/a.jpg");
    expect(publicUrl("studio-assets", "a.png")).toBe("https://x.supabase.co/storage/v1/object/public/studio-assets/a.png");
  });
  it("says which setting is missing", () => {
    delete process.env.STORAGE_PUBLIC_URL;
    expect(() => publicUrl("wedding-public", "a.jpg")).toThrow(/STORAGE_PUBLIC_URL_WEDDING_PUBLIC/);
  });
});
