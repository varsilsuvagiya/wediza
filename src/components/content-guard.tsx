"use client";

import { useEffect } from "react";

/**
 * Site-wide deterrent: no right-click menu, no drag, and the usual DevTools / view-source shortcuts
 * are swallowed. Form fields (input, textarea, select, contenteditable) keep the normal menu so
 * customers can paste and spell-check. Text selection, copy, print and Ctrl+S are untouched.
 * This is NOT security: anything shown in a browser can still be captured (menu bar, curl, screenshots).
 * Opt out with NEXT_PUBLIC_CONTENT_GUARD=off.
 */
const FIELD = "input, textarea, select, [contenteditable='true'], [contenteditable='']";

export function ContentGuard() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_CONTENT_GUARD === "off") return;

    const inField = (t: EventTarget | null) => {
      const el = t as Element | null;
      return !!el && typeof el.closest === "function" && !!el.closest(FIELD);
    };
    const block = (e: Event) => {
      if (!inField(e.target)) e.preventDefault();
    };
    const keys = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const devtools =
        e.key === "F12" ||
        (ctrl && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
        (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c")) ||
        (ctrl && !e.shiftKey && k === "u");
      if (devtools) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    window.addEventListener("keydown", keys, true);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      window.removeEventListener("keydown", keys, true);
    };
  }, []);

  return null;
}
