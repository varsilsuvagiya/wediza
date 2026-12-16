"use client";

import { useEffect } from "react";
import { isArtwork } from "@/lib/artwork";

/**
 * Light deterrent for design artwork only: no context menu and no drag on template art and previews.
 * Text selection, copy, print, save, keyboard shortcuts, forms and customer photos are untouched.
 * This is NOT security: anything shown in a browser can still be captured.
 * Opt out with NEXT_PUBLIC_CONTENT_GUARD=off.
 */
export function ContentGuard() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_CONTENT_GUARD === "off") return;
    const block = (e: Event) => {
      if (isArtwork(e.target)) e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);

  return null;
}
