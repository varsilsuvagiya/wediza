"use client";

import { useEffect } from "react";
import { applyFreshLinks, isStale, linkKey, toFreshMap } from "@/lib/signed-links";

/**
 * Keeps short-lived signed links working on a page that stays open: asks the endpoint for fresh links every two minutes,
 * when the tab comes back to the foreground, and when an image fails after its link expired; then swaps only the expired ones.
 * Renders nothing. Mounted only where signed links are used (R2 layout).
 */
export function SignedLinkRefresher({ endpoint, everyMs = 120_000 }: { endpoint: string; everyMs?: number }) {
  useEffect(() => {
    let busy = false;
    let last = 0;
    const refresh = async () => {
      if (busy || Date.now() - last < 10_000) return;
      busy = true;
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        if (!res.ok) return;
        const { urls } = (await res.json()) as { urls: string[] };
        last = Date.now();
        applyFreshLinks(document, toFreshMap(urls));
      } catch {
        /* offline: the next tick tries again */
      } finally {
        busy = false;
      }
    };
    const timer = window.setInterval(refresh, everyMs);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    const onError = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLImageElement && linkKey(t.src) && isStale(t.src)) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("error", onError, true); // image errors do not bubble: capture them
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("error", onError, true);
    };
  }, [endpoint, everyMs]);
  return null;
}
