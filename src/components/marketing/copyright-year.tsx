import { cacheLife } from "next/cache";

/** Current year, refreshed daily (a bare `new Date()` is not allowed in a prerendered Server Component). */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
