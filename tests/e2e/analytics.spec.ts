import { expect, test, type Page } from "@playwright/test";

/**
 * GA4 + Search Console checks. Google is stubbed: no request leaves the machine.
 *
 *   GA on (default):  build with NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 NEXT_PUBLIC_GSC_VERIFICATION=test-token
 *   GA off:           build without them, run with E2E_ANALYTICS=off
 */
const GA_ID = "G-TEST123456";
const GSC = "test-token";
const GA_ON = process.env.E2E_ANALYTICS !== "off";
const fakeToken = "x".repeat(43);
const GOOGLE_CSP = /googletagmanager|google-analytics|analytics\.google/;

/**
 * Stand-in for gtag.js: replays the dataLayer like the real library and, only while analytics_storage is
 * granted, sends each event to /g/collect with its page_location as `dl`, so tests can watch the network.
 */
const GTAG_STUB = `(function(){var dl=window.dataLayer=window.dataLayer||[];var granted=false,id='';
function h(a){a=Array.prototype.slice.call(a);
if(a[0]==='consent'&&a[2]&&a[2].analytics_storage){granted=a[2].analytics_storage==='granted';}
else if(a[0]==='config'){id=a[1];}
else if(a[0]==='event'&&granted){var p=a[2]||{};fetch('https://region1.google-analytics.com/g/collect?v=2&tid='+encodeURIComponent(id)+'&en='+encodeURIComponent(a[1])+'&dl='+encodeURIComponent(p.page_location||location.href),{method:'POST',mode:'no-cors',keepalive:true});}}
dl.forEach(h);var push=dl.push;dl.push=function(){for(var i=0;i<arguments.length;i++)h(arguments[i]);return push.apply(dl,arguments);};})();`;

type Hit = { en: string; dl: string };

async function stubGoogle(page: Page) {
  const hits: Hit[] = [];
  const googleRequests: string[] = [];
  await page.route(/^https:\/\/([a-z0-9-]+\.)*googletagmanager\.com\//, (route) => {
    googleRequests.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "application/javascript", body: GTAG_STUB });
  });
  await page.route(/^https:\/\/([a-z0-9-]+\.)*(google-analytics\.com|analytics\.google\.com)\//, (route) => {
    const url = new URL(route.request().url());
    googleRequests.push(url.toString());
    if (url.pathname.endsWith("/g/collect")) hits.push({ en: url.searchParams.get("en") ?? "", dl: url.searchParams.get("dl") ?? "" });
    return route.fulfill({ status: 204, body: "" });
  });
  // WhatsApp links open in a new tab; never let them reach the network.
  await page.context().route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => route.fulfill({ status: 204, body: "" }));
  return { hits, googleRequests };
}

/** Records CSP violations (DOM event + console). */
async function watchCsp(page: Page) {
  const violations: string[] = [];
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener("securitypolicyviolation", (e) => (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  page.on("console", (m) => {
    if (/Content.Security.Policy/i.test(m.text())) violations.push(m.text());
  });
  return async () => [...violations, ...(await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? []))];
}

const dataLayer = (page: Page) => page.evaluate(() => (window.dataLayer ?? []).map((a) => JSON.parse(JSON.stringify(Array.from(a as ArrayLike<unknown>)))) as unknown[][]);
const eventsIn = (dl: unknown[][], name?: string) => dl.filter((a) => a[0] === "event" && (!name || a[1] === name));
const banner = (page: Page) => page.locator("[data-consent-banner]");

test.describe("analytics: GA configured", () => {
  test.skip(!GA_ON, "build without GA (E2E_ANALYTICS=off)");

  for (const path of ["/", "/gu", "/pricing"]) {
    test(`${path}: verification meta, gtag script, CSP, nothing sent before consent`, async ({ page }) => {
      const { hits } = await stubGoogle(page);
      const cspViolations = await watchCsp(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      const csp = res!.headers()["content-security-policy"];
      expect(csp).toContain("https://www.googletagmanager.com");
      expect(csp).toContain("https://*.google-analytics.com");
      expect(csp).toContain("object-src 'none'");

      await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", GSC);
      await expect(page.locator(`script[src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"]`)).toHaveCount(1);
      await expect(banner(page)).toBeVisible();
      await page.waitForFunction(() => Array.isArray(window.dataLayer) && window.dataLayer.length > 0);
      await page.waitForTimeout(1000);

      expect(hits).toEqual([]);
      const dl = await dataLayer(page);
      expect(eventsIn(dl)).toEqual([]);
      const consentDefault = dl.find((a) => a[0] === "consent" && a[1] === "default")!;
      expect(consentDefault[2]).toMatchObject({ ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
      expect(await cspViolations()).toEqual([]);
    });
  }

  test("Accept → consent update + one page_view; client navigation → one page_view without query string", async ({ page }) => {
    const { hits } = await stubGoogle(page);
    const cspViolations = await watchCsp(page);
    await page.goto("/?utm_source=test&t=secret-token#top");
    await banner(page).getByRole("button", { name: "Accept analytics" }).click();
    await expect(banner(page)).toBeHidden();

    const origin = new URL(page.url()).origin;
    await expect.poll(() => hits.filter((h) => h.en === "page_view").length).toBe(1);
    expect(hits[0].dl).toBe(`${origin}/`);
    const dl = await dataLayer(page);
    expect(dl.find((a) => a[0] === "consent" && a[1] === "update")?.[2]).toEqual({
      analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    });
    expect((await page.context().cookies()).find((c) => c.name === "wz_consent")).toMatchObject({ value: "granted", sameSite: "Lax" });

    // Client-side navigation (header link).
    await page.locator('header nav[aria-label="Main"] a[href="/pricing"]').click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect.poll(() => hits.filter((h) => h.en === "page_view" && h.dl === `${origin}/pricing`).length).toBe(1);
    await page.waitForTimeout(800);
    expect(hits.filter((h) => h.en === "page_view")).toHaveLength(2);
    for (const h of hits) expect(h.dl, "no query string or hash").not.toMatch(/[?#]/);
    expect(JSON.stringify(await dataLayer(page))).not.toContain("secret-token");

    // Wired events.
    await page.locator("[data-track='pricing_view_plan']").first().click(); // → /contact
    await expect(page).toHaveURL(/\/contact$/);
    await expect.poll(() => hits.some((h) => h.en === "pricing_view_plan")).toBe(true);
    await page.locator('header [role="group"] button[lang="gu"]').first().click();
    await expect(page).toHaveURL(/\/gu\/contact$/);
    await expect.poll(() => hits.some((h) => h.en === "language_switch")).toBe(true);
    const sw = eventsIn(await dataLayer(page), "language_switch")[0];
    expect(sw[2]).toMatchObject({ to: "gu" });
    expect(await cspViolations()).toEqual([]);
  });

  test("design_view on /designs (scroll and demo link)", async ({ page, context }) => {
    const { hits } = await stubGoogle(page);
    await context.addCookies([{ name: "wz_consent", value: "granted", url: new URL(test.info().project.use.baseURL!).origin }]);
    await page.goto("/designs");
    await expect(banner(page)).toBeHidden();
    await expect.poll(() => hits.filter((h) => h.en === "page_view").length).toBe(1);
    await page.locator("[data-design-key]").first().scrollIntoViewIfNeeded();
    await expect.poll(() => hits.some((h) => h.en === "design_view")).toBe(true);
    const views = eventsIn(await dataLayer(page), "design_view");
    expect(views[0][2]).toMatchObject({ source: "designs_list" });
    expect(typeof (views[0][2] as { design_key: string }).design_key).toBe("string");

    const demo = page.locator('a[href^="/demo/"]').first();
    const key = (await demo.getAttribute("href"))!.match(/^\/demo\/([a-z0-9-]+)/)![1];
    await demo.click();
    await expect(page).toHaveURL(new RegExp(`/demo/${key}`));
    await expect.poll(() => hits.filter((h) => h.en === "design_view").length).toBeGreaterThan(1);
  });

  test("whatsapp_click on the contact page (when a WhatsApp number is configured)", async ({ page, context }) => {
    const { hits } = await stubGoogle(page);
    await context.addCookies([{ name: "wz_consent", value: "granted", url: new URL(test.info().project.use.baseURL!).origin }]);
    await page.goto("/contact");
    const wa = page.locator('main a[href^="https://wa.me/"]').first();
    test.skip((await wa.count()) === 0, "NEXT_PUBLIC_WHATSAPP_NUMBER not set in this build");
    // Keep the tab: cancel the navigation (tracking listeners still see the click).
    await page.evaluate(() => window.addEventListener("click", (e) => e.preventDefault(), { capture: true }));
    await wa.click();
    await expect.poll(() => hits.some((h) => h.en === "whatsapp_click")).toBe(true);
    expect(eventsIn(await dataLayer(page), "whatsapp_click")[0][2]).toMatchObject({ location: "contact_page" });
  });

  test("Decline → nothing sent; reload keeps the choice; Cookie settings reopens the banner", async ({ page }) => {
    const { hits } = await stubGoogle(page);
    await page.goto("/");
    await banner(page).getByRole("button", { name: "Decline" }).click();
    await expect(banner(page)).toBeHidden();
    await page.reload();
    await page.waitForFunction(() => Array.isArray(window.dataLayer) && window.dataLayer.length > 0);
    await page.waitForTimeout(1000);
    await expect(banner(page)).toBeHidden();
    expect((await page.context().cookies()).find((c) => c.name === "wz_consent")?.value).toBe("denied");
    await page.locator('header nav[aria-label="Main"] a[href="/pricing"]').click();
    await expect(page).toHaveURL(/\/pricing$/);
    await page.waitForTimeout(800);
    expect(hits).toEqual([]);
    expect(eventsIn(await dataLayer(page))).toEqual([]);

    await page.getByRole("button", { name: "Cookie settings" }).click();
    await expect(banner(page)).toBeVisible();
  });

  const excluded = ["/admin/login", `/f/${fakeToken}`, `/p/${fakeToken}`, "/w/any-wedding-slug", "/demo/rajwada", "/print/kankotri/00000000-0000-4000-8000-000000000000", "/pay/thanks"];
  for (const path of excluded) {
    test(`${path}: no gtag, no verification meta, no Google in CSP`, async ({ page }) => {
      const { googleRequests } = await stubGoogle(page);
      await page.context().addCookies([{ name: "wz_consent", value: "granted", url: new URL(test.info().project.use.baseURL!).origin }]);
      const res = await page.goto(path);
      expect(res, path).not.toBeNull();
      expect(res!.headers()["content-security-policy"]).not.toMatch(GOOGLE_CSP);
      await page.waitForTimeout(500);
      await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
      await expect(page.locator("#ga-init")).toHaveCount(0);
      await expect(page.locator('meta[name="google-site-verification"]')).toHaveCount(0);
      await expect(banner(page)).toHaveCount(0);
      expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
      expect(googleRequests).toEqual([]);
    });
  }

  test("API responses have no Google CSP", async ({ request }) => {
    for (const path of ["/api/webhooks/razorpay", `/api/f/${fakeToken}/upload`, "/api/admin/kankotri/00000000-0000-4000-8000-000000000000"]) {
      const csp = (await request.get(path)).headers()["content-security-policy"] ?? "";
      expect(csp, path).not.toMatch(GOOGLE_CSP);
    }
  });
});

test.describe("analytics: GA not configured", () => {
  test.skip(GA_ON, "build with GA");

  for (const path of ["/", "/gu", "/pricing"]) {
    test(`${path}: no GA script, no meta, no banner, CSP unchanged`, async ({ page }) => {
      const { googleRequests } = await stubGoogle(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      expect(res!.headers()["content-security-policy"]).not.toMatch(GOOGLE_CSP);
      await page.waitForTimeout(500);
      await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
      await expect(page.locator('meta[name="google-site-verification"]')).toHaveCount(0);
      await expect(banner(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Cookie settings" })).toHaveCount(0);
      expect(googleRequests).toEqual([]);
    });
  }
});

