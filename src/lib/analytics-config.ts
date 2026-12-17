import { z } from "zod";

/**
 * Google Analytics 4 + Search Console settings, read from NEXT_PUBLIC_* env (inlined at build time).
 * Safe in client and server code and in next.config.ts. An invalid value logs one warning and turns the
 * feature off; it never throws.
 */
export type AnalyticsConfig = {
  /** GA4 Measurement ID (G-XXXXXXXXXX), or null when GA is off. */
  gaId: string | null;
  /** google-site-verification token, or null when no tag should be rendered. */
  gscToken: string | null;
  /** GA debug_mode (events show in GA DebugView). */
  debug: boolean;
};

export const GA_ID_PATTERN = /^G-[A-Z0-9]+$/;

const gaIdSchema = z.string().trim().regex(GA_ID_PATTERN);
// Search Console tokens are URL-safe base64-ish strings (letters, digits, - and _).
const gscSchema = z.string().trim().min(1).max(200).regex(/^[A-Za-z0-9_-]+$/);

type Env = Partial<Record<"NEXT_PUBLIC_GA_MEASUREMENT_ID" | "NEXT_PUBLIC_GSC_VERIFICATION" | "NEXT_PUBLIC_GA_DEBUG", string | undefined>>;

const warned = new Set<string>();
function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[analytics] ${message}`);
}

/** Parse analytics env. Unset or blank → off; invalid → warn once, off. Never prints the value itself. */
export function parseAnalyticsEnv(env: Env): AnalyticsConfig {
  const rawGa = env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const rawGsc = env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();
  let gaId: string | null = null;
  let gscToken: string | null = null;
  if (rawGa) {
    const r = gaIdSchema.safeParse(rawGa);
    if (r.success) gaId = r.data;
    else warnOnce("ga", "NEXT_PUBLIC_GA_MEASUREMENT_ID is not a GA4 Measurement ID (expected G-XXXXXXXXXX); Google Analytics is disabled.");
  }
  if (rawGsc) {
    const r = gscSchema.safeParse(rawGsc);
    if (r.success) gscToken = r.data;
    else warnOnce("gsc", "NEXT_PUBLIC_GSC_VERIFICATION has unexpected characters; the google-site-verification tag is disabled.");
  }
  return { gaId, gscToken, debug: gaId !== null && env.NEXT_PUBLIC_GA_DEBUG === "1" };
}

/** Each variable is referenced literally so Next inlines it into client bundles. */
export const analyticsConfig: AnalyticsConfig = parseAnalyticsEnv({
  NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
  NEXT_PUBLIC_GSC_VERIFICATION: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
  NEXT_PUBLIC_GA_DEBUG: process.env.NEXT_PUBLIC_GA_DEBUG,
});

/** Origins GA4 needs, per CSP directive. Added only to the marketing site's CSP and only when GA is on. */
export const gaCspOrigins = {
  script: ["https://www.googletagmanager.com"],
  connect: ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com"],
  img: ["https://*.google-analytics.com", "https://www.googletagmanager.com"],
} as const;

/**
 * Path prefixes where analytics never runs (token links, guest sites, admin, print, API).
 * Used by next.config.ts (CSP scoping) and by the client as a second guard.
 */
export const NO_ANALYTICS_PREFIXES = ["admin", "api", "f", "p", "print", "pay", "w", "demo", "preview", "media"] as const;

export function isAnalyticsPath(pathname: string): boolean {
  const first = pathname.split("/")[1] ?? "";
  return !(NO_ANALYTICS_PREFIXES as readonly string[]).includes(first);
}
