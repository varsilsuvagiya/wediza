"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Page-turning shell for the storybook layout.
 * - Before hydration (or without JS) all pages show as a normal scrolling page.
 * - Swipe, arrow buttons, keyboard arrows and dots turn pages; reduced motion gets a fade.
 */
export function StorybookBook({ pages, labels }: { pages: ReactNode[]; labels: { prev: string; next: string; page: string; hint: string } }) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [[index, dir], setPage] = useState<[number, number]>([0, 0]);
  const [touched, setTouched] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const last = pages.length - 1;

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const go = useCallback(
    (to: number) => {
      setTouched(true);
      setPage(([cur]) => {
        const next = Math.max(0, Math.min(last, to));
        return next === cur ? [cur, 0] : [next, next > cur ? 1 : -1];
      });
    },
    [last],
  );

  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, index, go]);

  if (!ready) {
    return (
      <div className="relative">
        {pages.map((p, i) => (
          <section key={i} className="relative min-h-[100svh]">
            {p}
          </section>
        ))}
      </div>
    );
  }

  const variants = reduce
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (d: number) => ({ opacity: 0, rotateY: d >= 0 ? 35 : -35, x: d >= 0 ? "18%" : "-18%" }),
        center: { opacity: 1, rotateY: 0, x: 0 },
        exit: (d: number) => ({ opacity: 0, rotateY: d >= 0 ? -35 : 35, x: d >= 0 ? "-18%" : "18%" }),
      };

  return (
    <div
      className="fixed inset-0 z-10 touch-pan-y select-none"
      style={{ perspective: "1400px" }}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${labels.page} ${index + 1} / ${pages.length}`}
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.section
          key={index}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduce ? 0.2 : 0.55, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0 overflow-y-auto overscroll-contain"
          style={{ transformOrigin: dir >= 0 ? "left center" : "right center" }}
          aria-live="polite"
        >
          {pages[index]}
        </motion.section>
      </AnimatePresence>

      {index > 0 && (
        <button type="button" onClick={() => go(index - 1)} aria-label={labels.prev} className="absolute top-4 left-4 z-20 grid size-11 place-items-center rounded-full text-[var(--w-bg)] shadow-lg" style={{ background: "color-mix(in oklab, var(--w-text) 80%, var(--w-accent))" }}>
          <ChevronLeft className="size-5" />
        </button>
      )}
      {index < last && (
        <button type="button" onClick={() => go(index + 1)} aria-label={labels.next} className="absolute top-4 right-4 z-20 grid size-11 place-items-center rounded-full text-[var(--w-bg)] shadow-lg" style={{ background: "color-mix(in oklab, var(--w-text) 80%, var(--w-accent))" }}>
          <ChevronRight className="size-5" />
        </button>
      )}

      {!touched && index === 0 && (
        <p className="absolute inset-x-0 bottom-14 z-20 mx-auto w-fit rounded-full px-4 py-1.5 text-center text-xs text-[var(--w-bg)] shadow" style={{ background: "color-mix(in oklab, var(--w-text) 85%, transparent)" }}>
          {labels.hint}
        </p>
      )}

      <nav className="absolute inset-x-0 bottom-5 z-20 flex justify-center" aria-label={labels.page}>
        <div className="flex gap-1.5 rounded-full px-3 py-2" style={{ background: "color-mix(in oklab, var(--w-surface) 80%, transparent)" }}>
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`${labels.page} ${i + 1}`}
              aria-current={i === index ? "page" : undefined}
              className="h-1.5 rounded-full transition-all"
              style={{ width: i === index ? 18 : 6, background: i === index ? "var(--w-accent-strong, var(--w-accent))" : "color-mix(in oklab, var(--w-text) 30%, transparent)" }}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
