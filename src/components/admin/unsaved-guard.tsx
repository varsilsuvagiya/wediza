"use client";

import { useEffect, useRef } from "react";
import { useConfirm } from "@/components/admin/overlays";

/*
 * Unsaved-change protection for Studio editors. One editor at a time registers itself while it has
 * unsaved edits; every way of leaving the page is then confirmed first:
 *
 *   - internal links (sidebar, tabs, breadcrumbs, menus, page links): capture-phase click listener,
 *     which runs before Next's <Link> handler, so a cancelled click never starts a navigation
 *   - programmatic navigation (⌘K palette, sign out): call `confirmLeave()` before navigating
 *   - browser back / forward: a sentinel history entry absorbs the first "back"; if the admin confirms,
 *     we step back for real, otherwise the sentinel is restored
 *   - closing the tab, reloading, typing a URL: the browser's own beforeunload prompt
 */

type Guard = { message: string };
let active: Guard | null = null;
let ask: ((title: string, description: string) => Promise<boolean>) | null = null;

/** Resolves true when there is nothing to protect or the admin chose to leave. */
export async function confirmLeave(): Promise<boolean> {
  if (!active || !ask) return true;
  return ask("Leave without saving?", active.message);
}

const SENTINEL = "__wzUnsaved";

/** Registers unsaved-change protection while `dirty` is true. */
export function useUnsavedChanges(dirty: boolean, message = "Your changes in this editor have not been saved and will be lost.") {
  const confirm = useConfirm();
  const leaving = useRef(false);

  useEffect(() => {
    ask = (title, description) => confirm({ title, description, confirmLabel: "Leave without saving", cancelLabel: "Stay", tone: "danger" });
    return () => {
      ask = null;
    };
  }, [confirm]);

  useEffect(() => {
    if (!dirty) return;
    active = { message };
    leaving.current = false;

    // Tab close / reload / typed URL.
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      e.preventDefault();
      e.returnValue = "";
    };

    // Internal link clicks. Capture phase on document runs before React's root listener (and so before <Link>).
    const onClick = (e: MouseEvent) => {
      if (!active || leaving.current) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin) return;
      if (to.pathname === location.pathname && to.search === location.search) return; // same page / hash
      e.preventDefault();
      e.stopPropagation();
      void confirmLeave().then((ok) => {
        if (!ok) return;
        leaving.current = true;
        active = null;
        a.click(); // guard is cleared, so this click navigates normally
      });
    };

    // Back / forward: keep one sentinel entry on top while dirty.
    if (!(history.state && history.state[SENTINEL])) history.pushState({ ...history.state, [SENTINEL]: true }, "", location.href);
    let lastHash = location.hash;
    const onPopState = () => {
      if (leaving.current || !active) return;
      // A "#anchor" click or a step over one fires popstate too. That is still this page: not a way out.
      const hashChanged = location.hash !== lastHash;
      lastHash = location.hash;
      if (hashChanged || history.state?.[SENTINEL]) return;
      // We just left the sentinel. Put it back first so the page stays put, then ask.
      history.pushState({ ...history.state, [SENTINEL]: true }, "", location.href);
      void confirmLeave().then((ok) => {
        if (!ok) return;
        leaving.current = true;
        active = null;
        history.go(-2); // past the restored sentinel to the page the admin wanted
      });
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (active?.message === message) active = null;
    };
  }, [dirty, message]);
}
