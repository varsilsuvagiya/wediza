import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isDev = process.env.NODE_ENV !== "production";
/** Origins files are served from: public bucket URLs and signed S3 URLs (any S3-compatible provider). */
const origin = (u?: string) => {
  try {
    return u ? new URL(u).origin : "";
  } catch {
    return "";
  }
};
const publicBases = Object.entries(process.env).filter(([k]) => k === "STORAGE_PUBLIC_URL" || k.startsWith("STORAGE_PUBLIC_URL_")).map(([, v]) => origin(v));
const storage = [...new Set([...publicBases, origin(process.env.S3_ENDPOINT), origin(process.env.MEDIA_BASE_URL)].filter(Boolean))].join(" ");

/**
 * Content-Security-Policy. Next.js injects inline bootstrap scripts, so script-src needs
 * 'unsafe-inline' (nonces would force every page to render dynamically). Everything else is
 * restricted: images/audio only from this site and file storage, no plugins, no framing by others.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${storage}`,
  `media-src 'self' ${storage}`,
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: http://localhost:*" : ""}`,
  // Google Maps embed (Royal Palace loads it only when a guest taps the map)
  "frame-src 'self' https://maps.google.com https://www.google.com",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Opt out of AI training / snippet reuse.
  { key: "X-Robots-Tag", value: "noai, noimageai" },
];

const nextConfig: NextConfig = {
  // Separate build output for automated checks so they never touch a running `next dev` (.next).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Never ship source maps: original component source stays private.
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  cacheComponents: true,
  images: { qualities: [75, 90] },
  // Headless Chromium for PDF rendering must not be bundled.
  serverExternalPackages: ["playwright-core", "@sparticuz/chromium"],
  // Both load files at runtime that tracing can't see (playwright-core/browsers.json, the chromium/bin/*.br
  // archives). Without these the PDF routes crash on Vercel with "Cannot find module". Only the two routes
  // that render PDFs get them, so other functions stay small.
  outputFileTracingIncludes: {
    "/api/admin/kankotri/\\[id\\]": ["node_modules/playwright-core/**/*", "node_modules/@sparticuz/chromium/**/*"],
    "/api/admin/payments/\\[id\\]/receipt": ["node_modules/playwright-core/**/*", "node_modules/@sparticuz/chromium/**/*"],
    // Print-grade artwork is read from disk at request time (private-assets/, not public/).
    "/api/art/\\[design\\]/\\[file\\]": ["private-assets/kankotri/**/*"],
  },
  async rewrites() {
    // Existing artwork URLs keep working in the template code; they now go through the access check.
    return { beforeFiles: [{ source: "/templates/:design/kankotri/:file", destination: "/api/art/:design/:file" }], afterFiles: [], fallback: [] };
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Font files have content-hashed names: cache forever. Template art changes rarely: cache a week.
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/templates/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
      // Print artwork is never cached by shared caches (listed after the rule above so it wins).
      { source: "/templates/:design/kankotri/:file", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      // Customer token links: never leak the token via Referer, never cache.
      ...["/f/:path*", "/p/:path*"].map((source) => ({
        source,
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
    ];
  },
};

export default withNextIntl(nextConfig);
