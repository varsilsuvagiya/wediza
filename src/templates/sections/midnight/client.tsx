"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Moon-phase countdown: four tiles that fill from new moon to full moon (days, hours, minutes,
 * seconds). Stable "--" placeholder on the server and first client render (no hydration drift).
 */
export function MoonCountdown({ target, labels }: { target: string; labels: { days: string; hours: string; minutes: string; seconds: string; married: string } }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  const diff = now === null ? null : Math.max(0, new Date(target).getTime() - now);
  if (diff === 0) return <p className="w-display w-h3" style={{ color: "var(--w-accent)" }}>{labels.married}</p>;
  const parts = diff === null ? null : [Math.floor(diff / 86_400_000), Math.floor(diff / 3_600_000) % 24, Math.floor(diff / 60_000) % 60, Math.floor(diff / 1000) % 60];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];
  // The phase each tile shows: from new moon (days) to full moon (seconds).
  const fill = [0.25, 0.5, 0.75, 1];
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5" role="timer" aria-live="off">
      {units.map((u, i) => (
        <div key={u} className="relative border border-[var(--w-line)] bg-[var(--w-surface)] px-3 pt-6 pb-5 text-center">
          <svg viewBox="-10 -10 20 20" className="mx-auto size-6" aria-hidden>
            <circle r="8" fill="none" stroke="var(--w-accent)" strokeWidth="0.8" />
            <circle r={8 * fill[i]} fill="var(--w-accent)" />
          </svg>
          <p className="w-display mt-3 text-[calc(clamp(2.3rem,8vw,3.4rem)*var(--w-scale))] leading-none tabular-nums" style={{ color: "var(--w-text)" }}>
            {parts ? String(parts[i]).padStart(2, "0") : "--"}
          </p>
          <p className="w-label mt-2">{u}</p>
        </div>
      ))}
    </div>
  );
}

type Photo = { src: string; alt: string };

/** Gallery in ring-cornered gold frames with a lightbox (<dialog>: focus trapped, arrows, Escape). */
export function MidnightGalleryGrid({ photos, labels }: { photos: Photo[]; labels: { open: string; close: string; prev: string; next: string; of: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const caption = (i: number) => labels.of.replace("{n}", String(i + 1)).replace("{total}", String(photos.length));
  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const round = "grid size-11 place-items-center rounded-full border border-[#D6B66D]/60 bg-[#0A1225]/70 text-[#F5F0E6] hover:bg-[#243B67]";

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3 sm:gap-5">
        {photos.map((ph, i) => (
          <li key={i} className="mb-3 break-inside-avoid sm:mb-5">
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
              className="wzm-frame group relative block w-full border border-[var(--w-line)] p-2 transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className="block overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
                <img src={ph.src} alt="" loading="lazy" decoding="async" className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKey}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={index === null ? labels.open : caption(index)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-[#F5F0E6] backdrop:bg-[#0A1225]/95 open:flex"
      >
        <button type="button" onClick={() => dialog.current?.close()} className={`absolute top-4 right-4 ${round}`} aria-label={labels.close} autoFocus>
          <X className="size-5" aria-hidden />
        </button>
        {index !== null && (
          <figure key={index} className="wzm-fade flex max-h-full flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img src={photos[index].src} alt={photos[index].alt} className="max-h-[80dvh] w-auto max-w-full border border-[#D6B66D]/60 object-contain p-1" />
            <figcaption className="mt-3 text-sm">{caption(index)}</figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} className={`absolute top-1/2 left-3 -translate-y-1/2 ${round}`} aria-label={labels.prev}>
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} className={`absolute top-1/2 right-3 -translate-y-1/2 ${round}`} aria-label={labels.next}>
              <ChevronRight className="size-6" aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
