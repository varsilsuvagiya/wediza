import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl/middleware", () => ({ default: () => () => null }));
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({}) }));
const { weddingSubdomain } = await import("@/proxy");

describe("weddingSubdomain", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("extracts a wedding slug from a subdomain", () => {
    vi.stubEnv("NEXT_PUBLIC_ROOT_DOMAIN", "wediza.in");
    expect(weddingSubdomain("rahul-weds-priya.wediza.in")).toBe("rahul-weds-priya");
    expect(weddingSubdomain("Rahul-Weds-Priya.Wediza.in:443")).toBe("rahul-weds-priya");
  });
  it("ignores the apex, www, reserved and nested subdomains, other domains", () => {
    vi.stubEnv("NEXT_PUBLIC_ROOT_DOMAIN", "wediza.in");
    for (const h of ["wediza.in", "www.wediza.in", "admin.wediza.in", "a.b.wediza.in", "evil-wediza.in", "x.wediza.in.evil.com", "bad--slug.wediza.in"]) expect(weddingSubdomain(h)).toBeNull();
  });
  it("is off without a root domain", () => {
    vi.stubEnv("NEXT_PUBLIC_ROOT_DOMAIN", "");
    expect(weddingSubdomain("rahul.wediza.in")).toBeNull();
  });
});
