import fs from "node:fs";
import { BASE, browser, login, rows, save, sql, state } from "./.e2e-lib.mjs";

const { b, ctx, page } = await browser();
const [{ m }] = await sql`select coalesce(max(id),0)::int m from activity_logs`;
state.start = m;

// 1. failed login, then success
await login(page, "wrong-password");
console.log("after bad login url:", page.url());
await login(page);
console.log("after good login url:", page.url());
await ctx.storageState({ path: "scripts/.e2e-auth.json" });

// 2. create customer
await page.goto(`${BASE}/admin/customers/new`);
await page.fill('input[name="full_name"]', "TEST-LOG-Customer");
await page.fill('input[name="phone"]', "9876500001");
await page.fill('input[name="city"]', "Surat");
await page.click('main button[type="submit"]');
await page.waitForURL(/\/admin\/customers\/[0-9a-f-]{36}$/, { timeout: 20000 });
state.customerId = page.url().split("/").pop();
console.log("customer", state.customerId);

// 3. update customer (city + phone) -> diff
await page.fill('input[name="city"]', "Rajkot");
await page.fill('input[name="phone"]', "9876500002");
await page.locator('main button[type="submit"]', { hasText: /save/i }).click();
await page.waitForTimeout(2500);

// 4. send form link
await page.locator('main button[type="submit"]', { hasText: /create form link/i }).click();
await page.waitForSelector('input[aria-label="Form link"]', { timeout: 20000 });
state.formLink = await page.inputValue('input[aria-label="Form link"]');
console.log("form link ok:", !!state.formLink);
save();

const r = await rows(`id > $1`, [state.start]);
console.table(r.map((x) => ({ id: x.id, level: x.level, event: x.event, actor: `${x.actor_type}:${(x.actor_id ?? "").slice(0, 8)}`, entity: `${x.entity_type ?? ""}:${(x.entity_id ?? "").slice(0, 8)}`, req: (x.request_id ?? "").slice(0, 8), route: x.route, ms: x.duration_ms })));
console.log("customer.update meta:", JSON.stringify(r.find((x) => x.event === "customer.update")?.meta));
await b.close();
await sql.end();
fs.existsSync; // keep import
