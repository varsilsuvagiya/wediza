"use client";

import { useEffect } from "react";

/**
 * Fits the text of each traditional-kankotri window: shrinks it until it fits (down to 55%), or grows a short text (up to
 * 135%) so the panel reads full like a printed card rather than a small block in empty paper. Then marks the window
 * `data-fitted`; the PDF renderer waits for every mark before printing. Runs after web fonts load so measurements
 * use the real Gujarati and Devanagari faces.
 */
export function FitText() {
  useEffect(() => {
    const fit = () =>
      document.querySelectorAll<HTMLElement>("[data-kt-fit]").forEach((w) => {
        const inner = w.firstElementChild as HTMLElement | null;
        if (inner) {
          w.style.fontSize = "";
          let fs = parseFloat(getComputedStyle(w).fontSize);
          const [min, max] = [fs * 0.55, fs * 1.35];
          const over = () => inner.offsetHeight > w.clientHeight * 0.94 + 1;
          for (let i = 0; i < 60 && over() && fs > min; i++) {
            fs *= 0.97;
            w.style.fontSize = `${fs}px`;
          }
          // Grow while it still fits, then step back once it no longer does.
          for (let i = 0; i < 20 && !over() && fs < max; i++) {
            fs *= 1.03;
            w.style.fontSize = `${fs}px`;
            if (over()) {
              fs /= 1.03;
              w.style.fontSize = `${fs}px`;
              break;
            }
          }
        }
        w.setAttribute("data-fitted", "");
      });
    let alive = true;
    document.fonts.ready.then(() => requestAnimationFrame(() => alive && fit()));
    return () => {
      alive = false;
    };
  }, []);
  return null;
}
