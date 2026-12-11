import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { guard } from "@/lib/security/guard";

const intl = createIntlMiddleware(routing);

/**
 * Every non-static request gets an `x-request-id` (logged on every activity_logs row and echoed in the
 * response) and an `x-wz-path` header so server code knows the route (for logging; redacted before storage).
 *
 * /admin: optimistically redirect requests without a session cookie to the login page.
 *   This is NOT the authorization boundary: every admin page/action calls requireAdmin(), which checks the session in the database.
 * Marketing pages: locale routing. Everything else (API, wedding sites, customer links, print): passed through.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const requestId = crypto.randomUUID(); // never trust an incoming x-request-id
  const fwd = new Headers(request.headers);
  fwd.set("x-request-id", requestId);
  fwd.set("x-wz-path", request.nextUrl.pathname);
  const res = await route(request, fwd, requestId, event);
  res.headers.set("x-request-id", requestId);
  return res;
}

/** Paths that never go through locale routing. */
const NON_INTL = /^\/(api(\/|$)|(w|f|p|pay|print|demo|preview|media)\/)/;

async function route(request: NextRequest, fwd: Headers, requestId: string, event: NextFetchEvent): Promise<NextResponse> {
  // Scraper guard (src/lib/security/guard.ts): block list, shared rate limits, scoring. Fails open if its store is down.
  const refused = await guard(request, { requestId, waitUntil: (p) => event.waitUntil(p), subdomain: weddingSubdomain(request.headers.get("host")) });
  if (refused) return refused;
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
