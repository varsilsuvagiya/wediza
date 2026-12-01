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

/** Mixed ratios repeating across the asymmetric grid (mobile: 2 columns; desktop: 6-column grid). */
const TILES = [
  "col-span-2 aspect-[4/3] sm:col-span-4 sm:row-span-2 sm:aspect-auto",
  "aspect-[3/4] sm:col-span-2",
  "aspect-[3/4] sm:col-span-2",
  "aspect-square sm:col-span-2",
  "aspect-[3/4] sm:col-span-2 sm:mt-10",
  "col-span-2 aspect-[16/10] sm:col-span-2 sm:aspect-[3/4]",
];

/**
 * Editorial garden gallery: an asymmetric grid of mixed ratios, each photo on white paper with a
 * champagne hairline and soft corners. Opens a lightbox (<dialog>: focus trapped and returned; arrows step; Escape closes).
 */
export function RoseGalleryGrid({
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

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-6 sm:gap-8">
        {photos.map((ph, i) => (
          <li key={i} className={TILES[i % TILES.length]}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
              aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
              className="group block size-full rounded-[1.25rem] bg-[var(--w-surface)] p-2 shadow-[0_0_0_1px_color-mix(in_oklab,var(--w-line)_60%,transparent)] transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none"
            >
              <span className="block size-full overflow-hidden rounded-[1rem]">
                {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
                <img
                  src={ph.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="block size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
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
        className="wzr-intro fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-[var(--w-text)] backdrop:bg-[#FFF9F4]/95 open:flex"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="absolute top-4 right-4 grid size-11 place-items-center border border-[var(--w-line)] bg-[var(--w-surface)]"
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
              className="wzr-shadow max-h-[80dvh] w-auto max-w-full bg-white object-contain p-2"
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
              className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center border border-[var(--w-line)] bg-[var(--w-surface)]"
              aria-label={labels.prev}
            >
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center border border-[var(--w-line)] bg-[var(--w-surface)]"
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
