"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A box that scrolls sideways, with previous and next buttons. The box itself takes the keyboard (arrow keys) and the finger; the page
 * never scrolls sideways. The buttons are always in the page; they only switch off at the two ends.
 */
export function Procession({ children, label, prev, next }: { children: ReactNode; label: string; prev: string; next: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft >= el.scrollWidth - el.clientWidth - 4 });
    const id = window.requestAnimationFrame(check);
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.cancelAnimationFrame(id); el.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = box.current;
    if (!el) return;
    // to the next banner; one that is already nearly in the middle does not count, so that a press always shows something new
    const stops = Array.from(el.querySelectorAll<HTMLElement>(".gja-station"), (s) => s.offsetLeft + s.offsetWidth / 2 - el.clientWidth / 2);
    const to = dir > 0 ? stops.find((x) => x > el.scrollLeft + 100) : stops.reverse().find((x) => x < el.scrollLeft - 100);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.closest("[data-motion=none]");
    el.scrollTo({ left: to ?? (dir > 0 ? el.scrollWidth : 0), behavior: still ? "auto" : "smooth" });
  };

  return (
    <div className="gja-procession">
      <div ref={box} className="gja-track" role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="gja-turns">
        <button type="button" className="gja-turn" aria-label={prev} disabled={edge.start} onClick={() => step(-1)}>
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" className="gja-turn" aria-label={next} disabled={edge.end} onClick={() => step(1)}>
          <ChevronRight aria-hidden />
        </button>
      </div>
    </div>
  );
}
