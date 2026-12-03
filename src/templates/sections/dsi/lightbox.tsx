"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

export type LightboxItem = { image: string; caption?: string };
export type LightboxLabels = { photo: string; close: string; prev: string; next: string };

export const lightboxLabels: LightboxLabels = { photo: "Photo", close: "Close", prev: "Previous photo", next: "Next photo" };

/**
 * The full-screen photo viewer of the Dil Se Invite template ports (close, previous / next, swipe, arrow keys, Escape).
 * `anchor` is any element inside the site: the viewer is mounted at the site's root so the template's styles reach it.
 * Returns `open(index)` and the `node` to render.
 */
export function useLightbox(items: LightboxItem[], labels: LightboxLabels, anchor: RefObject<HTMLElement | null>): { open: (index: number) => void; node: ReactNode } {
  const [portal, setPortal] = useState<Element | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [on, setOn] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const close = useCallback(() => {
    setOn(false);
    window.setTimeout(() => setIndex(null), 200);
  }, []);
  const show = useCallback((n: number) => setIndex((n + items.length) % items.length), [items.length]);
  const open = useCallback((n: number) => {
    setPortal(anchor.current?.closest(".w-site") ?? null);
    show(n);
  }, [anchor, show]);

  useEffect(() => {
    if (index === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => { setOn(true); document.querySelector<HTMLElement>(".kg-lb .kg-x")?.focus(); });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % items.length));
      else if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    document.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", key); document.documentElement.style.overflow = prev; };
  }, [index === null, items.length, close]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = index === null ? null : items[index];
  const node =
    portal && cur
      ? createPortal(
          <div
            className={on ? "kg-lb on" : "kg-lb"}
            role="dialog"
            aria-modal="true"
            aria-label={labels.photo}
            onClick={(e) => {
              const t = e.target as HTMLElement;
              if (t.closest(".kg-x") || t === e.currentTarget || t.classList.contains("kg-stage")) close();
              else if (t.closest(".kg-n")) show((index ?? 0) + 1);
              else if (t.closest(".kg-p")) show((index ?? 0) - 1);
            }}
            onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={(e) => {
              const s = touch.current;
              touch.current = null;
              if (!s) return;
              const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show((index ?? 0) + (dx < 0 ? 1 : -1));
              else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
            }}
          >
            <button type="button" className="kg-x" aria-label={labels.close}>×</button>
            <div className="kg-stage">
              {/* eslint-disable-next-line @next/next/no-img-element -- full-screen viewer */}
              <img src={cur.image} alt={cur.caption ?? ""} />
            </div>
            <button type="button" className="kg-p" aria-label={labels.prev} hidden={items.length < 2}>‹</button>
            <button type="button" className="kg-n" aria-label={labels.next} hidden={items.length < 2}>›</button>
            <div className="kg-cap">
              <span className="kg-t">{cur.caption ?? ""}</span>
              <small className="kg-c">{items.length > 1 ? `${(index ?? 0) + 1} / ${items.length}` : ""}</small>
            </div>
          </div>,
          portal,
        )
      : null;

  return { open, node };
}
