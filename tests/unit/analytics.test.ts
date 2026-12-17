// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const GA = "G-TEST123456";

/** Fresh modules with the given env (analyticsConfig and site.url are read at import time). */
async function load(env: Record<string, string | undefined> = {}) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v as string);
  const config = await import("@/lib/analytics-config");
  const analytics = await import("@/lib/analytics");
  return { ...config, ...analytics };
}

function clearCookies() {
  for (const c of document.cookie.split(";")) {
    const name = c.trim().split("=")[0];
    if (name) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}

beforeEach(() => {
  clearCookies();
  window.history.replaceState(null, "", "/");
  delete window.gtag;
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("analytics env parsing", () => {
  it("unset → GA and GSC off", async () => {
    const { parseAnalyticsEnv } = await load();
    expect(parseAnalyticsEnv({})).toEqual({ gaId: null, gscToken: null, debug: false });
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "  ", NEXT_PUBLIC_GSC_VERIFICATION: "" })).toEqual({ gaId: null, gscToken: null, debug: false });
  });

  it("invalid GA id → off, warns once, never throws or prints the value", async () => {
    const { parseAnalyticsEnv } = await load();
    const warn = vi.mocked(console.warn);
    for (const bad of ["UA-12345-1", "g-abc123", "G-", "G-abc123", "G-ABC 123", "AW-123"]) {
      expect(parseAnalyticsEnv({ NEXT_PUBLIC_GA_MEASUREMENT_ID: bad }).gaId).toBeNull();
    }
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).not.toContain("UA-12345-1");
  });

  it("valid GA id → on; debug only with NEXT_PUBLIC_GA_DEBUG=1", async () => {
    const { parseAnalyticsEnv } = await load();
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GA_MEASUREMENT_ID: ` ${GA} ` })).toEqual({ gaId: GA, gscToken: null, debug: false });
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA, NEXT_PUBLIC_GA_DEBUG: "1" }).debug).toBe(true);
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GA_DEBUG: "1" }).debug).toBe(false);
  });

  it("GSC token on/off", async () => {
    const { parseAnalyticsEnv } = await load();
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GSC_VERIFICATION: "abcDEF_123-xyz" }).gscToken).toBe("abcDEF_123-xyz");
    expect(parseAnalyticsEnv({ NEXT_PUBLIC_GSC_VERIFICATION: '"><script>' }).gscToken).toBeNull();
    expect(parseAnalyticsEnv({}).gscToken).toBeNull();
  });

  it("module config reads process.env", async () => {
    expect((await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA, NEXT_PUBLIC_GSC_VERIFICATION: "test-token" })).analyticsConfig).toEqual({ gaId: GA, gscToken: "test-token", debug: false });
    expect((await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "nope" })).analyticsConfig.gaId).toBeNull();
  });

  it("marketing paths vs never-tracked paths", async () => {
    const { isAnalyticsPath } = await load();
    for (const p of ["/", "/gu", "/hi/pricing", "/designs", "/pricing", "/privacy"]) expect(isAnalyticsPath(p), p).toBe(true);
    for (const p of ["/admin", "/admin/login", "/f/abc", "/p/abc", "/print/kankotri/x", "/api/x", "/pay/thanks", "/demo/rajwada", "/w/rahul-weds-priya", "/preview/project/1"]) {
      expect(isAnalyticsPath(p), p).toBe(false);
    }
  });
});

describe("consent cookie", () => {
  it("parses only granted/denied", async () => {
    const { parseConsent } = await load();
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("a=1; wz_consent=granted; b=2")).toBe("granted");
    expect(parseConsent("wz_consent=denied")).toBe("denied");
    expect(parseConsent("wz_consent=yes")).toBeNull();
    expect(parseConsent("xwz_consent=granted")).toBeNull();
  });

  it("cookie string: 1 year, first-party, SameSite=Lax, Secure on https", async () => {
    const { consentCookieString } = await load();
    expect(consentCookieString("granted", true)).toBe("wz_consent=granted; Max-Age=31536000; Path=/; SameSite=Lax; Secure");
    expect(consentCookieString("denied", false)).not.toContain("Secure");
    expect(consentCookieString("denied", false)).not.toContain("Domain");
  });

  it("write → read round trip", async () => {
    const { readConsent, writeConsent } = await load();
    expect(readConsent()).toBeNull();
    writeConsent("granted");
    expect(readConsent()).toBe("granted");
    writeConsent("denied");
    expect(readConsent()).toBe("denied");
  });

  it("decline clears _ga cookies", async () => {
    const { clearGaCookies } = await load();
    document.cookie = "_ga=GA1.1.1; Path=/";
    document.cookie = "_ga_TEST123456=GS1.1; Path=/";
    document.cookie = "other=1; Path=/";
    clearGaCookies();
    expect(document.cookie).not.toContain("_ga");
    expect(document.cookie).toContain("other=1");
  });
});

describe("track()", () => {
  it("is a no-op when GA is off", async () => {
    const { track, writeConsent } = await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "" });
    const gtag = vi.fn();
    window.gtag = gtag;
    writeConsent("granted");
    track("whatsapp_click", { location: "hero" });
    expect(gtag).not.toHaveBeenCalled();
  });

  it("is a no-op without consent or after decline", async () => {
    const { track, writeConsent } = await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA });
    const gtag = vi.fn();
    window.gtag = gtag;
    track("whatsapp_click", { location: "hero" });
    writeConsent("denied");
    track("whatsapp_click", { location: "hero" });
    expect(gtag).not.toHaveBeenCalled();
  });

  it("is a no-op on token, admin and guest-site paths even with consent", async () => {
    const { track, writeConsent } = await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA });
    const gtag = vi.fn();
    window.gtag = gtag;
    writeConsent("granted");
    for (const p of ["/p/secret-token", "/f/secret-token", "/admin/projects", "/w/rahul"]) {
      window.history.replaceState(null, "", p);
      track("cta_click", { location: "x" });
    }
    expect(gtag).not.toHaveBeenCalled();
  });

  it("sends with consent; page_location has no query string or hash; PII dropped", async () => {
    const { track, writeConsent } = await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA });
    const gtag = vi.fn();
    window.gtag = gtag;
    writeConsent("granted");
    window.history.replaceState(null, "", "/pricing?t=secret&utm_source=x#plans");
    track("cta_click", {
      location: "hero",
      // @ts-expect-error: extra keys are rejected by the types and stripped at runtime
      name: "Rahul", email_address: "a@b.co", phone: "9999999999", note: "call me on +91 98765 43210", contact: "x@y.in", link: "https://wediza.in/p/abc?t=1",
    });
    expect(gtag).toHaveBeenCalledTimes(1);
    const [cmd, event, params] = gtag.mock.calls[0];
    expect(cmd).toBe("event");
    expect(event).toBe("cta_click");
    expect(params).toEqual({ location: "hero", link: "https://wediza.in/p/abc", page_location: `${window.location.origin}/pricing` });
  });

  it("trackPageView sets a clean page_location and referrer", async () => {
    const { trackPageView, writeConsent } = await load({ NEXT_PUBLIC_GA_MEASUREMENT_ID: GA });
    const gtag = vi.fn();
    window.gtag = gtag;
    writeConsent("granted");
    window.history.replaceState(null, "", "/gu/designs?x=1#a");
    trackPageView();
    const pv = gtag.mock.calls.find((c) => c[1] === "page_view")!;
    expect(pv[2].page_location).toBe(`${window.location.origin}/gu/designs`);
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("x=1");
  });

  it("sanitizeParams and cleanUrl", async () => {
    const { sanitizeParams, cleanUrl } = await load();
    expect(cleanUrl("https://a.com/p/x?t=1#h")).toBe("https://a.com/p/x");
    expect(cleanUrl("not a url")).toBe("");
    expect(sanitizeParams({ first_name: "A", user_email: "x", mobile: "1", design_key: "rajwada", to: "gu", count: 2, ok: true, skip: undefined })).toEqual({ design_key: "rajwada", to: "gu", count: 2, ok: true });
  });

  it("bootstrap: consent denied by default before config; no auto page view; no ads signals", async () => {
    const { gtagBootstrap } = await load();
    const js = gtagBootstrap(GA, false);
    expect(js.indexOf("'consent','default'")).toBeLessThan(js.indexOf("'config'"));
    for (const k of ["ad_storage:'denied'", "ad_user_data:'denied'", "ad_personalization:'denied'"]) expect(js).toContain(k);
    expect(js).toContain('"send_page_view":false');
    expect(js).toContain('"allow_google_signals":false');
    expect(js).toContain('"allow_ad_personalization_signals":false');
    expect(js).not.toContain("debug_mode");
    expect(gtagBootstrap(GA, true)).toContain('"debug_mode":true');
    // Runs: default consent is denied without the cookie.
    window.dataLayer = [];
    new Function(js)();
    const consent = (window.dataLayer as IArguments[]).map((a) => Array.from(a)).find((a) => a[0] === "consent")!;
    expect(consent[2]).toMatchObject({ analytics_storage: "denied", ad_storage: "denied" });
  });
});

describe("robots and sitemap", () => {
  const SITE = "https://wediza.example";

  it("robots disallows private areas and points to an absolute sitemap", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
    const robots = (await import("@/app/robots")).default();
    expect(robots.sitemap).toBe(`${SITE}/sitemap.xml`);
    const rules = Array.isArray(robots.rules) ? robots.rules : [robots.rules];
    const star = rules.find((r) => r.userAgent === "*")!;
    for (const p of ["/admin", "/api", "/f/", "/p/", "/print/", "/pay/", "/w/", "/demo/"]) expect(star.disallow, p).toContain(p);
    expect(star.allow).toBe("/");
  });

  it("sitemap lists every marketing page for en/gu/hi with hreflang alternates and x-default", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
    const sitemap = (await import("@/app/sitemap")).default();
    const { marketingPaths } = await import("@/lib/seo");
    expect(sitemap).toHaveLength(marketingPaths.length * 3);
    for (const e of sitemap) {
      expect(e.url.startsWith(`${SITE}/`)).toBe(true);
      const langs = e.alternates!.languages as Record<string, string>;
      expect(Object.keys(langs).sort()).toEqual(["en", "gu", "hi", "x-default"]);
      for (const u of Object.values(langs)) expect(u.startsWith(`${SITE}/`)).toBe(true);
    }
    const urls = sitemap.map((e) => e.url);
    for (const u of [`${SITE}/`, `${SITE}/gu`, `${SITE}/hi`, `${SITE}/pricing`, `${SITE}/gu/pricing`, `${SITE}/hi/refund-policy`]) expect(urls).toContain(u);
    const pricing = sitemap.find((e) => e.url === `${SITE}/gu/pricing`)!;
    expect(pricing.alternates!.languages).toEqual({ en: `${SITE}/pricing`, gu: `${SITE}/gu/pricing`, hi: `${SITE}/hi/pricing`, "x-default": `${SITE}/pricing` });
    expect(urls.some((u) => /\/(w|p|f|demo|admin)\//.test(u))).toBe(false);
  });
});
