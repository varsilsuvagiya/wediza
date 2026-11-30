import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke tests against a running server. They do not write to the database.
 *   NEXT_DIST_DIR=.next-test npm run build && NEXT_DIST_DIR=.next-test npx next start -p 3100
 *   npm run test:e2e            (E2E_BASE_URL defaults to http://localhost:3100)
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  retries: 0,
  reporter: "list",
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100", reducedMotion: "reduce" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
