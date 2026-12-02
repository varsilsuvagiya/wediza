"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { poses } from "./poses";

export type PolaroidPhoto = { url: string; caption: string; treatment: string };

/**
 * Photos dealt onto the page one by one as the guest scrolls. A tall section holds a sticky stage; the
 * scroll progress (0–1) is written to a CSS variable and each card derives its own reveal from it, so
 * React never re-renders while scrolling. Reduced motion (CSS) turns it into a static grid.
 */
export function PolaroidStack({ photos, extra, kicker, title }: { photos: PolaroidPhoto[]; extra: PolaroidPhoto[]; kicker: string; title: string }) {
  const ref = useRef<HTMLElement>(null);
  const n = photos.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 1;
      el.style.setProperty("--wzc-p", p.toFixed(4));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <section
        id="gallery"
        ref={ref}
        className="wzc-root wzc-paper wzc-stack"
        style={{ height: `calc(100svh + ${Math.max(0, n - 1) * 60}svh)` }}
      >
        <div className="wzc-sticky">
          <div className="wzc-stack-head">
            <p className="wzc-kicker">{kicker}</p>
            <h2 className="w-display wzc-h2">{title}</h2>
            <div className="wzc-rule mx-auto mt-6 w-24" aria-hidden />
          </div>
          <div className="wzc-stage">
            {photos.map((photo, i) => {
              const p = poses[i % poses.length];
              const span = n > 1 ? 0.75 / (n - 1) : 1;
              const style = {
                "--rot": `${p.rot}deg`,
                "--x": `${p.x}%`,
                "--y": `${p.y * 4}px`,
                "--f": i === 0 ? 0 : (i - 1) * span,
                "--span": i === 0 ? 1 : span,
                zIndex: i + 1,
              } as CSSProperties;
              return (
                <figure key={`${photo.url}-${i}`} className={`wzc-polaroid ${i === 0 ? "wzc-first" : ""}`} style={style}>
                  <div className="wzc-polaroid-card">
                    <div className="wzc-polaroid-photo">
                      {/* eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads */}
                      <img src={photo.url} alt={photo.caption} loading={i === 0 ? "eager" : "lazy"} decoding="async" data-treatment={photo.treatment} />
                    </div>
                    <figcaption className="wzc-polaroid-caption">{photo.caption}</figcaption>
                  </div>
                </figure>
              );
            })}
          </div>
        </div>
      </section>
      {extra.length > 0 && (
        <section className="wzc-root wzc-paper wzc-extra">
          <div className="wzc-extra-grid">
            {extra.map((photo, i) => (
              <figure key={`${photo.url}-${i}`} className="wzc-polaroid-card wzc-polaroid-flat">
                <div className="wzc-polaroid-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element -- customer photos are pre-sized uploads */}
                  <img src={photo.url} alt={photo.caption} loading="lazy" decoding="async" data-treatment={photo.treatment} />
                </div>
                <figcaption className="wzc-polaroid-caption">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
