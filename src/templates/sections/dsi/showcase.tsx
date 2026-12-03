"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { lightboxLabels, useLightbox } from "./lightbox";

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
export function Showcase({ id, items, labels = lightboxLabels }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const viewer = useLightbox(items, labels, ref);

  // reveal each frame as it scrolls into view, and let the photo drift inside its frame
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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

  if (!items.length) return null;

  return (
    <>
      <div
        id={id}
        ref={ref}
        className="sg"
        data-gal
        onClick={(e) => {
          const b = (e.target as HTMLElement).closest<HTMLElement>("[data-kg]");
          if (b) viewer.open(Number(b.dataset.kg));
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
      {viewer.node}
    </>
  );
}
