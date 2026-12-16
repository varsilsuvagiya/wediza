import { defineConfig } from "vitest/config";
import base from "./vitest.config";

// Print checks need a running server, so they stay out of `npm test`.
export default defineConfig({
  resolve: base.resolve,
  test: { environment: "node", include: ["tests/pdf/**/*.test.ts"], testTimeout: 1_800_000 },
});
