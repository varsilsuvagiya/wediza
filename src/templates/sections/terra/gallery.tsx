"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

type Photo = { src: string; alt: string };
type Labels = {
  open: string;
  close: string;
  prev: string;
  next: string;
  of: string;
};

/** Arch-topped and rectangular tiles after the arched feature: tall portrait, offset smalls, full-bleed spread (12-column desktop grid). */
const TILES = [
  "aspect-[3/4] sm:col-span-4 sm:row-span-2 sm:aspect-auto",
  "aspect-[4/5] rounded-t-[999px] sm:col-span-3 sm:col-start-6 sm:mt-24",
  "aspect-square sm:col-span-3",
  "col-span-2 aspect-[16/9] sm:col-span-12 sm:aspect-[21/9]",
  "aspect-[4/5] sm:col-span-5 sm:col-start-2",
  "aspect-[3/4] rounded-t-[999px] sm:col-span-4 sm:col-start-8 sm:mt-32",
];

/** Feature photo + asymmetric editorial grid with a <dialog> lightbox (focus trapped and returned; arrows step; Escape closes). */
export function TerraGalleryGrid({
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
    "grid size-11 place-items-center border border-white/40 text-white transition-colors hover:bg-white hover:text-[#48352C]";
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const tile = (ph: Photo, i: number, cls: string) => (
    <li key={i} className={`wzt-tile overflow-hidden ${cls}`}>
      <button
        type="button"
        onClick={() => open(i)}
        aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
        className="group block size-full overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
        <img
          src={ph.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="block size-full object-cover transition-[transform,filter] duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </button>
    </li>
  );

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-flow-dense sm:grid-cols-12 sm:gap-8">
        {photos.map((ph, i) =>
          i === 0
            ? tile(
                ph,
                i,
                "col-span-2 aspect-[4/5] rounded-t-[999px] sm:col-span-5 sm:row-span-2 sm:aspect-[3/4]",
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
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-white backdrop:bg-[#2e211b]/97 open:flex"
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
            className="wzt-fade flex max-h-full flex-col items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              className="max-h-[82dvh] w-auto max-w-full object-contain"
            />
            <figcaption className="wzt-meta mt-4 !text-white/70">
              {caption(index)}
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
