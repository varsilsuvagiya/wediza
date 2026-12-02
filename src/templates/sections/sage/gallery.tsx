"use client";

import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PhotoTreatment } from "../../engine/types";

type Photo = { src: string; alt: string; treatment: PhotoTreatment };
type Labels = { open: string; close: string; prev: string; next: string; of: string };

/**
 * Editorial rhythm on a 12-column grid: a wide feature, then a tall/square pair offset vertically,
 * then a panorama, repeating. Generous gutters; phones get a two-column stagger.
 */
const TILES = [
  "col-span-2 aspect-[3/2] sm:col-span-8",
  "aspect-[3/4] sm:col-span-4 sm:mt-24",
  "aspect-square sm:col-span-5 sm:col-start-2",
  "aspect-[3/4] sm:col-span-5 sm:col-start-8 sm:-mt-16",
  "col-span-2 aspect-[16/9] sm:col-span-10 sm:col-start-2",
  "aspect-[4/5] sm:col-span-4",
  "aspect-[4/5] sm:col-span-4 sm:mt-16",
  "col-span-2 aspect-[4/5] sm:col-span-4 sm:aspect-[4/5]",
];

/** Gallery with a <dialog> lightbox (arrows, Escape, swipe; focus trapped and returned by the browser). */
export function SageGalleryGrid({ photos, labels }: { photos: Photo[]; labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const caption = (i: number) => labels.of.replace("{n}", String(i + 1)).replace("{total}", String(photos.length));
  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const onTouchStart = (e: TouchEvent) => {
    touch.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    const end = e.changedTouches[0]?.clientX;
    if (start === null || end === undefined) return;
    if (Math.abs(end - start) > 40) step(end < start ? 1 : -1);
  };
  const btn = "grid size-11 place-items-center rounded-full bg-[#faf8f1]/90 text-[#3e433d] shadow-sm transition-colors hover:bg-white";
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  // a lone photo should not sit in a half-width tile
  const cls = (i: number) => (photos.length === 1 ? "col-span-2 aspect-[3/2] sm:col-span-10 sm:col-start-2" : TILES[i % TILES.length]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-12 sm:gap-8">
        {photos.map((ph, i) => (
          <li key={i} className={cn("min-w-0", cls(i))}>
            <button
              type="button"
              onClick={() => open(i)}
              aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
              className="wzs-photo group block size-full overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
              <img
                src={ph.src}
                alt=""
                loading="lazy"
                decoding="async"
                data-treatment={ph.treatment}
                className="block size-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKey}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={index === null ? labels.open : caption(index)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-[#3e433d] backdrop:bg-[#eae5d9]/96 open:flex"
      >
        <button type="button" onClick={() => dialog.current?.close()} className={`absolute top-4 right-4 ${btn}`} aria-label={labels.close} autoFocus>
          <X className="size-5" aria-hidden />
        </button>
        {index !== null && (
          <figure key={index} className="wzs-soft-in flex max-h-full flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              data-treatment={photos[index].treatment}
              className="max-h-[82dvh] w-auto max-w-full bg-[#faf8f1] object-contain p-2 shadow-[0_20px_50px_-20px_rgb(62_67_61/0.4)] sm:p-3"
            />
            <figcaption className="wzs-label mt-4">{caption(index)}</figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} className={`absolute bottom-4 left-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 ${btn}`} aria-label={labels.prev}>
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} className={`absolute right-4 bottom-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 ${btn}`} aria-label={labels.next}>
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
