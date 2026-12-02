"use client";

import { useEffect } from "react";

/**
 * Deterrent against casual copying: blocks the context menu, DevTools / view-source / save
 * shortcuts, image dragging, and copying/selecting text outside form fields.
 * This is NOT real security — anything sent to the browser can still be read by a determined user.
 * Opt out with NEXT_PUBLIC_CONTENT_GUARD=off.
 */
export function ContentGuard() {
  useEffect(() => {
    // On everywhere (dev too). Set NEXT_PUBLIC_CONTENT_GUARD=off in .env.local to debug with DevTools.
    if (process.env.NEXT_PUBLIC_CONTENT_GUARD === "off") return;

    const block = (e: Event) => e.preventDefault();

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (
        k === "f12" ||
        (mod && e.shiftKey && ["i", "j", "c", "k"].includes(k)) || // DevTools panels
        (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(k)) || // macOS variants
        (mod && ["u", "s", "p"].includes(k)) // view-source, save, print
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Form fields stay fully usable: selecting and copying inside them is allowed.
    const outsideFields = (e: Event) => {
      const t = e.target as Element | null;
      if (t instanceof Element && t.closest("input, textarea, [contenteditable='true']")) return;
      e.preventDefault();
    };

    // No size-based DevTools detection: browser zoom, docked sidebars and on-screen keyboards
    // trigger it too, and blanking the page for real visitors is worse than the leak.

    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    document.addEventListener("copy", outsideFields);
    document.addEventListener("selectstart", outsideFields);
    window.addEventListener("keydown", onKey, true);

    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      document.removeEventListener("copy", outsideFields);
      document.removeEventListener("selectstart", outsideFields);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  return null;
}
