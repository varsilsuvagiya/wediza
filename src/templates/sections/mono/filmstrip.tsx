"use client";

import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * A horizontal film strip: frames snap into place; swipe, scroll or use the arrow buttons.
 * Sprocket rows run above and below. Native scrolling, so keyboard and touch work as usual.
 */
export function FilmStrip({
  children,
  labels,
}: {
  children: ReactNode;
  labels: { prev: string; next: string };
}) {
  const track = useRef<HTMLDivElement>(null);
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const frame = el.querySelector<HTMLElement>("[data-frame]");
    el.scrollBy({
      left: dir * ((frame?.offsetWidth ?? 320) + 24),
      behavior: "smooth",
    });
  };
  const btn =
    "grid size-11 place-items-center border border-white/40 text-white transition-colors hover:bg-white hover:text-[#080808]";
  return (
    <div>
      <div className="wzk-strip relative py-6">
        <div
          className="wzk-sprockets absolute inset-x-0 top-1 h-3"
          aria-hidden
        />
        <div
          ref={track}
          className="wzk-track flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-2 sm:scroll-px-10 sm:px-10"
          tabIndex={0}
        >
          {children}
        </div>
        <div
          className="wzk-sprockets absolute inset-x-0 bottom-1 h-3"
          aria-hidden
        />
      </div>
      <div className="mt-6 flex justify-end gap-3 px-5 sm:px-10">
        <button
          type="button"
          onClick={() => step(-1)}
          className={btn}
          aria-label={labels.prev}
        >
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          className={btn}
          aria-label={labels.next}
        >
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
