import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Royal & Luxury collection: Ivory Dynasty and Velvet Maharaja (Midnight has its own spec).
for (const key of ["ivory", "velvet", "rose"] as const) {
  test(`${key}: opening skips and enters; no horizontal scroll; Kankotri renders`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/demo/${key}`);
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: "Enter" }).click();
    await expect(page.locator(".w-intro")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Dhruv");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.goto(`/print/kankotri/demo?theme=${key}&lang=gu`);
    await expect(page.locator(".k-page").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

for (const path of ["/demo/midnight?lang=gu", "/demo/ivory", "/demo/velvet?lang=hi", "/demo/rose", "/demo/rose?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("orchid: Skip then Open Invitation enters; long Gujarati page has no overflow; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/orchid?lang=gu");
  await page.locator(".w-intro button").first().click();
  await page.locator(".w-intro").getByRole("button").last().click();
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=orchid&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/orchid", "/demo/orchid?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("peony: bloom opening shows the card and Enter our love story; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/peony?lang=gu");
  await page.locator(".w-intro").getByRole("button").last().click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=peony&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/peony", "/demo/peony?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("glasshouse: glass-door opening enters the garden; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/glasshouse?lang=hi");
  await page.locator(".w-intro").getByRole("button").nth(0).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=glasshouse&lang=gu");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/glasshouse", "/demo/glasshouse?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("lavender: nightfall opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/lavender?lang=gu");
  await page.locator(".w-intro").getByRole("button").nth(0).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=lavender&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/lavender", "/demo/lavender?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("minimal: typographic opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/minimal?lang=gu");
  await page.locator(".w-intro").getByRole("button", { name: /નિમંત્રણ જુઓ/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=minimal&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/minimal", "/demo/minimal?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("terra: sunlit arch opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/terra?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /हमारी कहानी देखें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=terra&lang=gu");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/terra", "/demo/terra?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("mono: wedding-film opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/mono?lang=gu");
  await page.locator(".w-intro").getByRole("button", { name: /અમારી વાર્તા જુઓ/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=mono&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/mono", "/demo/mono?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("sage: silk-ribbon opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/sage?lang=gu");
  await page.locator(".w-intro").getByRole("button", { name: /અમારું નિમંત્રણ ખોલો/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=sage&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/sage", "/demo/sage?lang=hi"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("bellissimo: wax-seal opening enters the site; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/bellissimo?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /निमंत्रण खोलें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=bellissimo&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/bellissimo", "/demo/bellissimo?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("cathedral: black envelope opens with the gold seal; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/cathedral?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /निमंत्रण खोलें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=cathedral&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/cathedral", "/demo/cathedral?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("dakshin: maroon envelope opens; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/dakshin?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /निमंत्रण खोलें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=dakshin&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/dakshin", "/demo/dakshin?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("vrindavan: pichwai envelope opens; no overflow at 320px; Kankotri renders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/vrindavan?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /निमंत्रण खोलें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=vrindavan&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ["/demo/vrindavan", "/demo/vrindavan?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("kesar: sage envelope opens; scratch reveals the countdown with confetti; no overflow at 320px", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/demo/kesar?lang=hi");
  await page.locator(".w-intro").getByRole("button", { name: /निमंत्रण खोलें/ }).click({ timeout: 15000 });
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator(".wzks-clock-on")).toHaveCount(0);
  await page.locator("#countdown").getByRole("button").click();
  await expect(page.locator(".wzks-clock-on")).toHaveCount(1);
  await expect(page.locator("#countdown canvas.fixed")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

for (const path of ["/demo/kesar", "/demo/kesar?lang=gu"]) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude(".w-intro").analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}
