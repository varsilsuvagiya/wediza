import { describe, expect, it } from "vitest";

/** The content-security-policy is built when next.config.ts loads, so each case loads it fresh with its own environment. */
async function csp(env: Record<string, string>): Promise<string> {
  const saved = { ...process.env };
  Object.assign(process.env, { NODE_ENV: "production", S3_ENDPOINT: "", MEDIA_BASE_URL: "", STORAGE_PUBLIC_URL: "", NEXT_PUBLIC_GA_MEASUREMENT_ID: "", ...env });
  try {
    const { vi } = await import("vitest");
    vi.resetModules();
    const config = (await import("../../next.config")).default;
    const rules = await config.headers!();
    const all = rules.flatMap((r) => r.headers).find((h) => h.key === "Content-Security-Policy");
    return all?.value ?? "";
  } finally {
    process.env = saved;
  }
}

describe("content security policy and direct uploads", () => {
  it("lets the browser send uploads to the storage endpoint, and nowhere else", async () => {
    const policy = await csp({ S3_ENDPOINT: "https://abc123.r2.cloudflarestorage.com", MEDIA_BASE_URL: "https://media.example.workers.dev" });
    const connect = policy.split(";").map((s) => s.trim()).find((s) => s.startsWith("connect-src"))!;
    expect(connect).toContain("'self'");
    expect(connect).toContain("https://abc123.r2.cloudflarestorage.com");
    expect(connect).not.toContain("workers.dev"); // published media is only ever displayed, never fetched by script
    expect(connect).not.toContain("*");
  });
  it("still shows stored photos and media from the storage and Worker addresses", async () => {
    const policy = await csp({ S3_ENDPOINT: "https://abc123.r2.cloudflarestorage.com", MEDIA_BASE_URL: "https://media.example.workers.dev" });
    const img = policy.split(";").map((s) => s.trim()).find((s) => s.startsWith("img-src"))!;
    const media = policy.split(";").map((s) => s.trim()).find((s) => s.startsWith("media-src"))!;
    for (const d of [img, media]) { expect(d).toContain("https://abc123.r2.cloudflarestorage.com"); expect(d).toContain("https://media.example.workers.dev"); }
  });
  it("allows only itself to connect when no storage endpoint is configured", async () => {
    const connect = (await csp({})).split(";").map((s) => s.trim()).find((s) => s.startsWith("connect-src"))!;
    expect(connect.startsWith("connect-src 'self'")).toBe(true);
    expect(connect).not.toContain("http");
  });
});
