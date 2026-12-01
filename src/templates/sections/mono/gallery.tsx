"use client";

import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { PhotoTreatment } from "../../engine/types";

type Photo = { src: string; alt: string; treatment: PhotoTreatment };
type Labels = {
  open: string;
  close: string;
  prev: string;
  next: string;
  of: string;
};

/** Contact-sheet layout after the large feature frame: mixed sizes on a 12-column grid. */
const TILES = [
  "aspect-[3/2] sm:col-span-4",
  "aspect-[3/2] sm:col-span-4",
  "aspect-[2/3] sm:col-span-3 sm:row-span-2 sm:aspect-auto",
  "col-span-2 aspect-[21/9] sm:col-span-9",
  "aspect-[3/2] sm:col-span-6",
  "aspect-[3/2] sm:col-span-6",
];

/** Contact sheet with numbered frames and a <dialog> viewer (arrows, Escape, swipe; focus trapped and returned). */
export function MonoGalleryGrid({
  photos,
  labels,
}: {
  photos: Photo[];
  labels: Labels;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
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
  const btn =
    "grid size-11 place-items-center border border-white/40 text-white transition-colors hover:bg-white hover:text-[#080808]";
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const tile = (ph: Photo, i: number, cls: string) => (
    <li key={i} className={`flex flex-col ${cls}`}>
      <button
        type="button"
        onClick={() => open(i)}
        aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
        className="wzk-frame group block min-h-0 flex-1 overflow-hidden bg-[#202020]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
        <img
          src={ph.src}
          alt=""
          loading="lazy"
          decoding="async"
          data-treatment={ph.treatment}
          className="block size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </button>
      <span className="wzk-code mt-2 text-[#A7A7A7]" aria-hidden>
        {String(i + 1).padStart(2, "0")}A
      </span>
    </li>
  );

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-flow-dense sm:grid-cols-12 sm:gap-6">
        {photos.map((ph, i) =>
          i === 0
            ? tile(
                ph,
                i,
                "col-span-2 aspect-[16/10] sm:col-span-8 sm:row-span-2 sm:aspect-auto",
              )
            : tile(ph, i, TILES[(i - 1) % TILES.length]),
        )}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKey}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={index === null ? labels.open : caption(index)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-white backdrop:bg-[#080808]/97 open:flex"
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
          <figure
            key={index}
            className="wzk-shutter flex max-h-full flex-col items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              data-treatment={photos[index].treatment}
              className="max-h-[82dvh] w-auto max-w-full object-contain"
            />
            <figcaption className="wzk-code mt-4 text-[#A7A7A7]">
              {String(index + 1).padStart(2, "0")}A · {caption(index)}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              className={`absolute bottom-4 left-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 ${btn}`}
              aria-label={labels.prev}
            >
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className={`absolute right-4 bottom-4 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 ${btn}`}
              aria-label={labels.next}
            >
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
