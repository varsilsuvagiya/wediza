"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Photo = { src: string; alt: string };
type Labels = {
  open: string;
  close: string;
  prev: string;
  next: string;
  of: string;
};

/** Tiles after the full-width feature (mobile: 2 columns; desktop: 12-column asymmetric grid). */
const TILES = [
  "aspect-[3/4] sm:col-span-4 sm:rounded-t-[999px]",
  "aspect-square sm:col-span-5 sm:mt-12",
  "col-span-2 aspect-[16/10] sm:col-span-3 sm:aspect-[3/4]",
  "aspect-[3/4] sm:col-span-3 sm:-mt-8",
  "aspect-[3/4] sm:col-span-5",
  "col-span-2 aspect-[16/9] sm:col-span-4 sm:rounded-t-[999px] sm:aspect-[4/5]",
];

/** Feature photo + asymmetric grid with a <dialog> lightbox (focus trapped and returned; arrows step; Escape closes). */
export function GlasshouseGalleryGrid({
  photos,
  labels,
}: {
  photos: Photo[];
  labels: Labels;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const caption = (i: number) =>
    labels.of
      .replace("{n}", String(i + 1))
      .replace("{total}", String(photos.length));
  const step = (by: number) =>
    setIndex((i) =>
      i === null ? i : (i + by + photos.length) % photos.length,
    );
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const btn =
    "grid size-11 place-items-center rounded-full border border-[var(--w-line)] bg-[var(--w-surface)] text-[var(--w-text)]";
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const tile = (ph: Photo, i: number, cls: string) => (
    <li key={i} className={`overflow-hidden rounded-xl bg-[#E9E1D2] ${cls}`}>
      <button
        type="button"
        onClick={() => open(i)}
        aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
        className="group block size-full overflow-hidden rounded-[inherit]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
        <img
          src={ph.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="block size-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </button>
    </li>
  );

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-12 sm:gap-6">
        {photos.map((ph, i) =>
          i === 0
            ? tile(
                ph,
                i,
                "col-span-2 aspect-[4/3] sm:col-span-12 sm:aspect-[21/9]",
              )
            : tile(ph, i, TILES[(i - 1) % TILES.length]),
        )}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKey}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={index === null ? labels.open : caption(index)}
        className="wzg-root fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-[var(--w-text)] backdrop:bg-[#F8F5EC]/95 open:flex"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className={`absolute top-4 right-4 ${btn}`}
          aria-label={labels.close}
          autoFocus
        >
          <X className="size-5" aria-hidden />
        </button>
        {index !== null && (
          <figure key={index} className="flex max-h-full flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              className="max-h-[80dvh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />
            <figcaption className="w-body mt-3 text-sm text-[var(--w-muted)]">
              {caption(index)}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              className={`absolute top-1/2 left-3 -translate-y-1/2 ${btn}`}
              aria-label={labels.prev}
            >
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className={`absolute top-1/2 right-3 -translate-y-1/2 ${btn}`}
              aria-label={labels.next}
            >
              <ChevronRight className="size-6" aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
