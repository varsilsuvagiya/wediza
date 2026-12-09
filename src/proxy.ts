import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { rateLimit } from "@/lib/ratelimit-core";

const intl = createIntlMiddleware(routing);

/**
 * Every non-static request gets an `x-request-id` (logged on every activity_logs row and echoed in the
 * response) and an `x-wz-path` header so server code knows the route (for logging; redacted before storage).
 *
 * /admin: optimistically redirect requests without a session cookie to the login page.
 *   This is NOT the authorization boundary: every admin page/action calls requireAdmin(), which checks the session in the database.
 * Marketing pages: locale routing. Everything else (API, wedding sites, customer links, print): passed through.
 */
export async function proxy(request: NextRequest) {
  const requestId = crypto.randomUUID(); // never trust an incoming x-request-id
  const fwd = new Headers(request.headers);
  fwd.set("x-request-id", requestId);
  fwd.set("x-wz-path", request.nextUrl.pathname);
  const res = await route(request, fwd);
  res.headers.set("x-request-id", requestId);
  return res;
}

/** Paths that never go through locale routing. */
const NON_INTL = /^\/(api(\/|$)|(w|f|p|pay|print|demo|preview)\/)/;

async function route(request: NextRequest, fwd: Headers): Promise<NextResponse> {
  const guard = await scrapeGuard(request);
  if (guard) return guard;
  // Guarded and non-localized routes (API, wedding sites, customer links, print) never go through i18n or subdomain rewrites.
  if (NON_INTL.test(request.nextUrl.pathname)) return NextResponse.next({ request: { headers: fwd } });
  const sub = weddingSubdomain(request.headers.get("host"));
  if (sub) {
    // rahul-weds-priya.<root> → /w/rahul-weds-priya (no DB lookup; the page 404s unknown slugs).
    const url = request.nextUrl.clone();
    url.pathname = `/w/${sub}${url.pathname === "/" ? "" : url.pathname}`;
    return NextResponse.rewrite(url, { request: { headers: fwd } });
  }
  if (request.nextUrl.pathname.startsWith("/admin")) return adminProxy(request, fwd);
  return forwardHeaders(intl(request), fwd);
}

/**
 * Pass the request-id headers through next-intl's response. NextResponse.next({ request }) encodes
 * forwarded request headers as x-middleware-* response headers; copy those onto intl's rewrite/next.
 */
function forwardHeaders(res: NextResponse, fwd: Headers): NextResponse {
  if (res.headers.has("location")) return res; // redirect: nothing reaches the app
  const carrier = NextResponse.next({ request: { headers: fwd } });
  carrier.headers.forEach((v, k) => {
    if (k.startsWith("x-middleware-request-") || k === "x-middleware-override-headers") res.headers.set(k, v);
  });
  return res;
}

/** Wedding slug from a subdomain of NEXT_PUBLIC_ROOT_DOMAIN, or null. */
export function weddingSubdomain(host: string | null): string | null {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.toLowerCase();
  if (!root || !host) return null;
  const h = host.toLowerCase().split(":")[0];
  if (!h.endsWith(`.${root}`)) return null;
  const sub = h.slice(0, -(root.length + 1));
  if (!sub || sub.includes(".") || ["www", "admin", "app", "api"].includes(sub)) return null;
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(sub) && sub.length <= 60 ? sub : null;
}

/**
 * Scripted HTTP clients and AI/SEO crawlers that have no business on wedding pages or samples.
 * Real browsers, search engines and link-preview bots (WhatsApp, Facebook) are not on this list.
 */
const SCRAPER_UA =
  /\b(curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww-perl|axios|node-fetch|undici|httpclient|php\/|colly|gptbot|ccbot|claudebot|claude-web|anthropic-ai|bytespider|perplexitybot|amazonbot|diffbot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|dataforseobot|imagesiftbot|omgili|meta-externalagent|cohere-ai)\b/i;

/** Pages worth scraping: template samples, wedding sites, customer proofs. */
const GUARDED = /^\/(demo|w|p)\//;

/**
 * Blocks known scraper user agents and caps requests per IP on guarded pages.
 * Edge protection (Cloudflare / Vercel Firewall) is the real wall; this is the in-app backstop.
 * Set SCRAPE_GUARD=off to disable (e.g. local load tests).
 */
async function scrapeGuard(request: NextRequest): Promise<NextResponse | null> {
  if (process.env.SCRAPE_GUARD === "off") return null;
  const guarded = GUARDED.test(request.nextUrl.pathname) || weddingSubdomain(request.headers.get("host")) !== null;
  if (!guarded) return null;

  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || SCRAPER_UA.test(ua)) return new NextResponse("Forbidden", { status: 403 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const { success, reset } = await rateLimit("pages", ip, 60, "1 m");
  if (!success) {
    return new NextResponse("Too many requests", {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, Math.ceil((reset - Date.now()) / 1000))) },
    });
  }
  return null;
}

/** Session cookie name; must match ADMIN_COOKIE in src/lib/admin-session.ts (not imported: server-only). */
const ADMIN_COOKIE = "wz_admin";

function adminProxy(request: NextRequest, fwd: Headers) {
  const signedIn = request.cookies.has(ADMIN_COOKIE);
  if (!signedIn && request.nextUrl.pathname !== "/admin/login") {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next({ request: { headers: fwd } });
}

export const config = {
  // Everything except Next internals and static files (anything with a file extension).
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
