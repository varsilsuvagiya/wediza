import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const fakeToken = "x".repeat(43);

test.describe("public pages", () => {
  for (const path of ["/", "/gu", "/hi", "/designs", "/pricing", "/kankotri", "/faq", "/contact", "/privacy", "/demo/rajwada", "/demo/mahal", "/demo/toran", "/demo/patola", "/demo/patola?lang=hi", "/demo/emerald", "/demo/emerald?lang=gu", "/print/kankotri/demo?theme=emerald&lang=gu", "/demo/kesariya?lang=gu", "/print/kankotri/demo?lang=hi", "/print/kankotri/demo?theme=patola&lang=gu&format=booklet", "/sitemap.xml", "/robots.txt"]) {
    test(`${path} renders`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      expect(errors).toEqual([]);
    });
  }

  test("Gujarati home is in Gujarati", async ({ page }) => {
    await page.goto("/gu");
    await expect(page.locator("html")).toHaveAttribute("lang", "gu");
    await expect(page.locator("h1")).toContainText("કંકોત્રી");
  });
});

test.describe("security", () => {
  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("customer links never leak tokens via Referer", async ({ request }) => {
    for (const path of [`/f/${fakeToken}`, `/p/${fakeToken}`]) {
      const h = (await request.get(path)).headers();
      expect(h["referrer-policy"]).toBe("no-referrer");
      expect(h["cache-control"]).toContain("no-store");
    }
  });

  test("invalid customer and preview links show a friendly page", async ({ page }) => {
    await page.goto(`/f/${fakeToken}`);
    await expect(page.getByText("This link isn't valid")).toBeVisible();
    await page.goto(`/p/${fakeToken}`);
    await expect(page.getByText("This preview link isn't valid")).toBeVisible();
  });

  test("print pages require a token or admin session", async ({ page }) => {
    await page.goto(`/print/kankotri/${crypto.randomUUID()}`);
    await expect(page.getByText("could not be found")).toBeVisible();
    await page.goto(`/print/receipt/${crypto.randomUUID()}?t=forged`);
    await expect(page.getByText("could not be found")).toBeVisible();
  });

  test("admin API routes require login", async ({ request }) => {
    const id = crypto.randomUUID();
    for (const [method, path] of [["GET", `/api/admin/qr/${id}`], ["GET", `/api/admin/payments/${id}/receipt`], ["GET", `/api/admin/deliverables/${id}/download`], ["POST", `/api/admin/kankotri/${id}`], ["POST", `/api/admin/projects/${id}/music`]] as const) {
      const res = method === "GET" ? await request.get(path, { maxRedirects: 0 }) : await request.post(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(401);
    }
  });

  test("admin pages redirect to login", async ({ page }) => {
    await page.goto("/admin/projects");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("uploads with a bad token are rejected", async ({ request }) => {
    expect((await request.post(`/api/f/${fakeToken}/upload`, { multipart: { field: "couple_photos" } })).status()).toBe(404);
  });

  test("unsigned Razorpay webhooks are rejected", async ({ request }) => {
    const res = await request.post("/api/webhooks/razorpay", {
      data: JSON.stringify({ event: "payment_link.paid" }),
      headers: { "Content-Type": "application/json", "x-razorpay-event-id": "evt_smoke", "x-razorpay-signature": "0".repeat(64) },
    });
    expect([401, 503]).toContain(res.status()); // 503 when no webhook secret is configured
  });

  test("cron requires its secret", async ({ request }) => {
    expect((await request.get("/api/cron/daily")).status()).toBe(401);
    expect((await request.get("/api/cron/daily", { headers: { Authorization: "Bearer wrong" } })).status()).toBe(401);
  });
});

test.describe("accessibility (WCAG 2 AA, serious/critical)", () => {
  for (const path of ["/", "/gu", "/pricing", "/demo/kesariya?lang=gu", "/demo/gulbahar", "/demo/noor?lang=hi", "/demo/patola", "/demo/patola?lang=gu", "/demo/emerald", "/demo/emerald?lang=hi", "/admin/login"]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      // Decorative invitation miniatures (role="img") are artwork; the intro overlay is a dialog over the page.
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude('[role="img"]').exclude(".w-intro").analyze();
      const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
  }
});

test("Mahal storybook: wax seal opens, pages turn by button and keyboard", async ({ page }) => {
  await page.goto("/demo/mahal");
  await page.getByRole("button", { name: "Tap the seal to open" }).click();
  await expect(page.getByRole("button", { name: "Next page" })).toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByRole("heading", { name: "Mehndi" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { name: "Garba Night" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "Mehndi" })).toBeVisible();
});

test("Toran: invite then seal opens, header menu jumps to sections, scratch card reveals", async ({ page }) => {
  await page.goto("/demo/toran");
  await page.getByRole("button", { name: "Tap the invite to open it" }).click();
  await page.getByRole("button", { name: "Tap the seal to open" }).click();
  await expect(page.getByRole("heading", { name: "Join us in celebration" })).toBeAttached();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#w-menu").getByRole("link", { name: "Rituals of our wedding" }).click();
  await expect(page).toHaveURL(/#rituals$/);
  await page.locator("#countdown").getByRole("button", { name: "Scratch here" }).click();
  // The scratch layer (the fixed confetti canvas that appears on reveal also sits inside #countdown).
  await expect(page.locator("#countdown canvas.touch-none")).toHaveCSS("opacity", "0");
});

test("Patola: the loom unfolds into the woven site; Kankotri uses the Patola style", async ({ page }) => {
  await page.goto("/demo/patola");
  await page.getByRole("button", { name: "Tap to unfold" }).click();
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Two threads, one weave" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Threads of celebration" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Where the threads meet" })).toBeAttached();
  await expect(page.locator("#countdown [role=timer]")).toBeAttached();

  await page.goto("/print/kankotri/demo?theme=patola&lang=gu");
  await expect(page.locator(".k-page")).toHaveCount(2);
  // Border bands (vector) frame each page; programme rows carry function motifs.
  await expect(page.locator(".k-page").first().locator("svg use").first()).toBeAttached();
  await expect(page.locator(".k-events tr").first().locator("td").first().locator("svg")).toBeAttached();
});

test("Emerald Mahal: arch opening continues into the site; Kankotri uses the Emerald style", async ({ page }) => {
  await page.goto("/demo/emerald");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dhruv");
  await expect(page.getByRole("heading", { name: "Celebrations" })).toBeAttached();
  await page.goto("/print/kankotri/demo?theme=emerald&lang=gu");
  await expect(page.locator(".k-page")).toHaveCount(2);
  await expect(page.locator(".k-events tr").first().locator("td").first().locator("svg")).toBeAttached();
});
