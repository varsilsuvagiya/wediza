"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Slim top progress bar for client navigations. No dependency.
 * Starts the moment an internal link is clicked (or back/forward is pressed) and completes
 * when the URL the app renders changes. A navigation that never commits (same URL, blocked,
 * failed) is completed by a safety timeout. Render inside <Suspense fallback={null}> because
 * it reads useSearchParams().
 */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [progress, setProgress] = useState<number | null>(null); // null = hidden
  const timers = useRef<number[]>([]);
  const active = useRef(false);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // The clicked link stays dimmed and ignores repeat clicks until the navigation ends (see globals.css).
  const unmark = () => {
    document.documentElement.removeAttribute("data-navigating");
    document.querySelectorAll("a[data-nav-pending]").forEach((el) => el.removeAttribute("data-nav-pending"));
  };

  // Finish when the rendered URL changes.
  const url = `${pathname}?${search}`;
  const lastUrl = useRef(url);
  useEffect(() => {
    if (url === lastUrl.current) return;
    lastUrl.current = url;
    if (!active.current) return;
    active.current = false;
    clear();
    unmark();
    setProgress(1);
    timers.current.push(window.setTimeout(() => setProgress(null), 350));
  }, [url]);

  useEffect(() => {
    const start = (link?: HTMLAnchorElement) => {
      clear();
      unmark();
      active.current = true;
      document.documentElement.setAttribute("data-navigating", "");
      link?.setAttribute("data-nav-pending", "");
      setProgress(0.08);
      // Trickle towards 90% so a slow page never looks finished.
      const steps = [[50, 0.3], [400, 0.5], [1200, 0.7], [3000, 0.85], [6000, 0.92]] as const;
      for (const [ms, p] of steps) timers.current.push(window.setTimeout(() => setProgress((v) => (v === null ? v : Math.max(v, p))), ms));
      timers.current.push(
        window.setTimeout(() => {
          active.current = false;
          unmark();
          setProgress(1);
          timers.current.push(window.setTimeout(() => setProgress(null), 350));
        }, 15000),
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target && a.target !== "_self" || a.hasAttribute("download")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin) return;
      if (to.pathname === location.pathname && to.search === location.search) return; // hash or same page
      start(a);
    };
    const onPop = () => start();
    // Back/forward cache restores the page exactly as it was left, pending link included.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      active.current = false;
      clear();
      unmark();
      setProgress(null);
    };

    document.addEventListener("click", onClick); // bubble phase: runs after Link's handler decides
    window.addEventListener("popstate", onPop);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pageshow", onShow);
      clear();
      unmark();
    };
  }, []);

  return (
    <div className="wz-progress" aria-hidden data-state={progress === null ? "idle" : "loading"}>
      <div style={{ transform: `scaleX(${progress ?? 0})`, opacity: progress === null || progress === 1 ? 0 : 1 }} />
    </div>
  );
}
