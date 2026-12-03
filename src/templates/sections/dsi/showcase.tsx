"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

export type ShowcaseItem = { image: string; caption?: string };

type Props = {
  id?: string;
  items: ShowcaseItem[];
  /** Accessible names for the photo buttons and the viewer. */
  labels?: { photo: string; close: string; prev: string; next: string };
};

const pad = (n: number) => (n < 10 ? "0" + n : "" + n);

/**
 * Big framed photos that arrive one by one (clip-path reveal, slow parallax), opening in a full-screen viewer.
 * Ported from the original kit's showcase gallery and lightbox.
 */
export function Showcase({ id, items, labels = { photo: "Photo", close: "Close", prev: "Previous photo", next: "Next photo" } }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [portal, setPortal] = useState<Element | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [on, setOn] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // reveal each frame as it scrolls into view, and let the photo drift inside its frame
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setPortal(el.closest(".w-site"));
    const figs = Array.from(el.querySelectorAll<HTMLElement>(".sg-i"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      figs.forEach((f) => f.classList.add("on"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -12% 0px", threshold: 0.18 },
    );
    figs.forEach((f) => io.observe(f));
    const imgs = Array.from(el.querySelectorAll<HTMLElement>(".sg-p img"));
    let ticking = false;
    const drift = () => {
      ticking = false;
      const h = window.innerHeight;
      imgs.forEach((im) => {
        const r = (im.parentNode as HTMLElement).getBoundingClientRect();
        if (r.bottom < -50 || r.top > h + 50) return;
        const p = (r.top + r.height / 2 - h / 2) / h; // -0.5 … 0.5 across the screen
        im.style.setProperty("--py", (Math.max(-0.7, Math.min(0.7, p)) * -7).toFixed(2) + "%");
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    drift();
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [items]);

  const close = useCallback(() => {
    setOn(false);
    window.setTimeout(() => setIndex(null), 200);
  }, []);
  const show = useCallback((n: number) => setIndex((n + items.length) % items.length), [items.length]);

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

  if (!items.length) return null;
  const cur = index === null ? null : items[index];

  return (
    <>
      <div
        id={id}
        ref={ref}
        className="sg"
        data-gal
        onClick={(e) => {
          const b = (e.target as HTMLElement).closest<HTMLElement>("[data-kg]");
          if (b) show(Number(b.dataset.kg));
        }}
      >
        {items.map((g, i) => (
          <figure className="sg-i" style={{ "--i": i } as CSSProperties} key={i}>
            <button type="button" className="sg-f" data-kg={i} aria-label={g.caption || `${labels.photo} ${i + 1}`}>
              <span className="sg-p">
                {/* eslint-disable-next-line @next/next/no-img-element -- framed gallery photo with clip-path reveal */}
                <img src={g.image} alt={g.caption ?? ""} loading="lazy" decoding="async" />
              </span>
              <i className="sg-c1" aria-hidden="true" />
              <i className="sg-c2" aria-hidden="true" />
            </button>
            <figcaption>
              <b>{pad(i + 1)}</b>
              {g.caption && <span>{g.caption}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      {portal && cur &&
        createPortal(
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
        )}
    </>
  );
}
