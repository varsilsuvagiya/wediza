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

/**
 * Editorial gallery: a masonry of columns (2 on mobile, 3 from tablet) so portrait and landscape
 * photos keep their own proportions, each in a thin gold frame. Opens a lightbox (<dialog>:
 * focus is trapped and returned; arrow keys step, Escape closes).
 */
export function EmeraldGalleryGrid({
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
              className="group block w-full border border-[var(--w-accent2)] p-1.5 transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-accent)]"
            >
              <span className="block overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
                <img
                  src={ph.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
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
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-white backdrop:bg-[#04261d]/92 open:flex"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
          aria-label={labels.close}
          autoFocus
        >
          <X className="size-5" aria-hidden />
        </button>
        {index !== null && (
          <figure
            key={index}
            className="wze-fade flex max-h-full flex-col items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              className="max-h-[80dvh] w-auto max-w-full border border-[#d6b46a]/60 object-contain p-1"
            />
            <figcaption className="mt-3 text-sm text-white/80">
              {caption(index)}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20"
              aria-label={labels.prev}
            >
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20"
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
