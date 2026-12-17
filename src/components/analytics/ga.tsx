"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isAnalyticsPath } from "@/lib/analytics-config";
import { CONSENT_CHANGE_EVENT, gtagBootstrap, track, trackPageView, analyticsActive, type AnalyticsEvent } from "@/lib/analytics";

/**
 * GA4 for the marketing site only (rendered by app/[locale]/layout.tsx when NEXT_PUBLIC_GA_MEASUREMENT_ID is valid).
 * No @next/third-parties: its <GoogleAnalytics> sends gtag('config') with automatic page views and has no hook to
 * set Consent Mode defaults first, so next/script is used directly.
 *
 * Consent Mode v2 defaults are all denied; nothing is sent until the visitor accepts (see consent-banner.tsx).
 * Page views are sent manually with page_location = origin + pathname (no query, no hash).
 */
export function GoogleAnalytics({ gaId, debug }: { gaId: string; debug: boolean }) {
  return (
    <>
      {/* Inline first: it defines gtag and the consent defaults before gtag.js runs. */}
      <Script id="ga-init" strategy="afterInteractive">{gtagBootstrap(gaId, debug)}</Script>
      <Script id="ga-lib" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} />
      <PageViews />
      <ClickTracking />
    </>
  );
}

/** One page_view per pathname: on first load (if consent exists), after Accept, and on client navigation. */
function PageViews() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    const send = () => {
      if (!isAnalyticsPath(window.location.pathname) || !analyticsActive()) return;
      if (lastSent.current === window.location.pathname) return;
      lastSent.current = window.location.pathname;
      trackPageView();
    };
    send();
    window.addEventListener(CONSENT_CHANGE_EVENT, send);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, send);
  }, [pathname]);

  return null;
}

const WHATSAPP = /^https:\/\/(wa\.me|api\.whatsapp\.com)\//i;

function locationOf(el: Element): string {
  const tagged = el.closest<HTMLElement>("[data-track-location]");
  if (tagged?.dataset.trackLocation) return tagged.dataset.trackLocation;
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  return "page";
}

/**
 * Event delegation so server components only need data attributes:
 *   data-track="<event>" plus data-track-<param>="value"  → that event
 *   any WhatsApp link                                       → whatsapp_click {location}
 *   any /demo/<key> link                                    → design_view {design_key, source: "demo_link"}
 * and design cards marked data-design-key are reported once each as they scroll into view.
 */
function ClickTracking() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (!el) return;
      const tagged = el.closest<HTMLElement>("[data-track]");
      if (tagged?.dataset.track) {
        const params: Record<string, string> = {};
        for (const [k, v] of Object.entries(tagged.dataset)) {
          if (k.startsWith("track") && k !== "track" && v) params[k.slice(5).replace(/^./, (c) => c.toLowerCase()).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)] = v;
        }
        params.location ??= locationOf(tagged);
        track(tagged.dataset.track as AnalyticsEvent, params as never);
        return;
      }
      const href = el instanceof HTMLAnchorElement ? el.href : "";
      if (WHATSAPP.test(href)) track("whatsapp_click", { location: locationOf(el) });
      else if (href) {
        const url = new URL(href);
        const m = url.origin === window.location.origin && url.pathname.match(/^\/demo\/([a-z0-9-]+)/);
        if (m) track("design_view", { design_key: m[1], source: "demo_link" });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>("[data-design-key]");
    if (!cards.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.designKey;
          if (!entry.isIntersecting || !key || seen.has(key)) continue;
          seen.add(key);
          io.unobserve(entry.target);
          track("design_view", { design_key: key, source: "designs_list" });
        }
      },
      { threshold: 0.5 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
