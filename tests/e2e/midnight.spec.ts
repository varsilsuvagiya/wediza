import { expect, test } from "@playwright/test";

test("Midnight Royale: celestial opening enters the site; Kankotri uses the Midnight style", async ({ page }) => {
  await page.goto("/demo/midnight");
  // Skip is hidden with reduced motion (the suite runs with it): the final frame shows at once.
  const skip = page.getByRole("button", { name: "Skip" });
  if (await skip.isVisible()) await skip.click();
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.locator(".w-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.goto("/print/kankotri/demo?theme=midnight&lang=hi");
  await expect(page.locator(".k-page").first()).toBeVisible();
  await expect(page.locator(".k-events tr").first().locator("td").first().locator("svg")).toBeAttached();
});
