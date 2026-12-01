"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { latticeCell, steppedDiamondClip, steppedDiamondSvg } from "./motifs";

type Photo = { src: string; alt: string };
type Labels = {
  open: string;
  close: string;
  prev: string;
  next: string;
  of: string;
};

const STEPS = 6;
// Teeth of neighbouring diamonds meet tip to tip: the stepped channel of an ikat lattice.
const K = STEPS / (STEPS + 1);
const clip = steppedDiamondClip(STEPS, K);
const outline = steppedDiamondSvg(STEPS, K);

/**
 * Photos as an interlocking diamond lattice (2 / 3 / 4 diamonds per row on mobile / tablet /
 * desktop) with a lightbox. Each diamond spans 2×2 tracks of a grid whose tracks are half a
 * diamond wide; alternate columns drop half a diamond, so edges interlock. Diamonds are clipped,
 * and their grid cells ignore the pointer, so only the visible diamond is clickable.
 */
export function PatolaLattice({
  photos,
  labels,
  className,
}: {
  photos: Photo[];
  labels: Labels;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const caption = (i: number) =>
    labels.of
      .replace("{n}", String(i + 1))
      .replace("{total}", String(photos.length));

  const openAt = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const step = (by: number) =>
    setIndex((i) =>
      i === null ? i : (i + by + photos.length) % photos.length,
    );
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  return (
    <div className={className}>
      <div className="[container-type:inline-size]">
        <ul className="grid [grid-auto-rows:calc(100cqw/3)] grid-cols-3 sm:[grid-auto-rows:calc(100cqw/4)] sm:grid-cols-4 lg:[grid-auto-rows:calc(100cqw/5)] lg:grid-cols-5">
          {photos.map((ph, i) => {
            const [a, b, c] = [
              latticeCell(i, 2),
              latticeCell(i, 3),
              latticeCell(i, 4),
            ];
            const vars = {
              "--c2": a.col,
              "--r2": a.row,
              "--c3": b.col,
              "--r3": b.row,
              "--c4": c.col,
              "--r4": c.row,
            } as CSSProperties;
            return (
              <li
                key={i}
                style={vars}
                className="pointer-events-none [grid-column:var(--c2)/span_2] [grid-row:var(--r2)/span_2] sm:[grid-column:var(--c3)/span_2] sm:[grid-row:var(--r3)/span_2] lg:[grid-column:var(--c4)/span_2] lg:[grid-row:var(--r4)/span_2]"
              >
                <button
                  type="button"
                  onClick={() => openAt(i)}
                  aria-label={`${labels.open}: ${ph.alt || caption(i)}`}
                  className="group pointer-events-auto relative block size-full outline-none"
                  style={{ clipPath: clip }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage URLs; optimised at upload time */}
                  <img
                    src={ph.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                    aria-hidden
                  >
                    <polygon
                      points={outline}
                      fill="none"
                      className="stroke-[var(--w-line)] [stroke-width:3px] group-focus-visible:stroke-[var(--w-accent)] group-focus-visible:[stroke-width:8px]"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={onKey}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={index === null ? labels.open : caption(index)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-transparent p-4 text-white backdrop:bg-[#0d1226]/90 open:flex"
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
          <figure className="flex max-h-full flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
            <img
              src={photos[index].src}
              alt={photos[index].alt}
              className="max-h-[78dvh] w-auto max-w-full object-contain shadow-2xl"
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
    </div>
  );
}
