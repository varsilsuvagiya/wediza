import { chromium } from "playwright-core";
import fs from "node:fs";
import postgres from "postgres";

export const BASE = process.env.E2E_BASE ?? "http://localhost:3001";
export const STATE = "scripts/.e2e-state.json";
export const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 2 });
export const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
export const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function browser() {
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36", storageState: fs.existsSync("scripts/.e2e-auth.json") ? "scripts/.e2e-auth.json" : undefined });
  return { b, ctx, page: await ctx.newPage() };
}

export async function login(page, password = "TEST-LOG-pass-123456") {
  await page.goto(`${BASE}/admin/login`);
  await page.fill('input[name="email"]', "test-log-admin@example.test");
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForLoadState("networkidle");
}

export async function rows(where, params = []) {
  await wait(2500);
  return sql.unsafe(
    `select id, level, event, actor_type, actor_id, entity_type, entity_id, request_id, route, duration_ms, meta, left(message, 120) message, stack is not null as has_stack from activity_logs where ${where} order by id`,
    params,
  );
}
