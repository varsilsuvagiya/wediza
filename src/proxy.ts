import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { routing } from "@/i18n/routing";
import { rateLimit } from "@/lib/ratelimit-core";

const intl = createIntlMiddleware(routing);

/**
 * /admin: refresh the Supabase session cookie and optimistically redirect signed-out users.
 *   This is NOT the authorization boundary: every admin page/action calls requireAdmin(), and RLS enforces access.
 * Everything else in the matcher: locale routing for the marketing site.
 */
export async function proxy(request: NextRequest) {
  const guard = await scrapeGuard(request);
  if (guard) return guard;
  // Guarded non-localized routes are matched only for scrapeGuard; never send them through i18n.
  if (GUARDED.test(request.nextUrl.pathname)) return NextResponse.next();
  const sub = weddingSubdomain(request.headers.get("host"));
  if (sub) {
    // rahul-weds-priya.<root> → /w/rahul-weds-priya (no DB lookup; the page 404s unknown slugs).
    const url = request.nextUrl.clone();
    url.pathname = `/w/${sub}${url.pathname === "/" ? "" : url.pathname}`;
    return NextResponse.rewrite(url);
  }
  if (request.nextUrl.pathname.startsWith("/admin")) return adminProxy(request);
  return intl(request);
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

async function adminProxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return new NextResponse("Supabase is not configured", { status: 503 });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user && request.nextUrl.pathname !== "/admin/login") {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = {
  // Skip API, Next internals, static files, and non-localized routes (wedding sites, customer links, print).
  matcher: ["/((?!api|_next|_vercel|w/|f/|p/|pay/|print/|demo/|preview/|.*\\..*).*)", "/demo/:path*", "/w/:path*", "/p/:path*"],
};
