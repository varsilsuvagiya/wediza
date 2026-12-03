"use client";

import { useEffect, useRef, useState } from "react";
import { ConfettiBurst, paletteColors } from "./confetti";

/**
 * Scratch-to-reveal card. A foil canvas covers the date; scratching (pointer or touch)
 * clears it. Keyboard / screen-reader users get a "Reveal" button, and the date is always in the DOM.
 */
export function ScratchCard({
  children,
  label,
  hint,
  monogram,
  foil = "rose",
  foilImage,
  ink = "rgba(120,50,50,0.55)",
  showMonogram = true,
  onReveal,
  confetti,
}: {
  children: React.ReactNode;
  label: string;
  hint: string;
  monogram: string;
  foil?: "rose" | "gold" | "maroon";
  /** Tileable foil texture (same-origin image) painted over the gradient once it loads. */
  foilImage?: string;
  /** Colour of the monogram and label drawn on the foil. */
  ink?: string;
  showMonogram?: boolean;
  /** Called once when the foil is cleared (scratched or the reveal button). */
  onReveal?: () => void;
  /** Confetti colours on reveal; defaults to the template palette (accent, accent 2, line, surface). */
  confetti?: string[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; colors: string[] } | null>(null);

  /** Clear the foil, tell the template, and celebrate with confetti in the template's own colours. */
  const reveal = () => {
    setRevealed(true);
    onReveal?.();
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2, colors: confetti ?? paletteColors(el) });
  };

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const { width, height } = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    const colors =
      foil === "gold"
        ? ["#ead8a8", "#f8edcf", "#d6b65e", "#a67c24"]
        : foil === "maroon"
          ? ["#5c0f14", "#b3262d", "#8b1e24", "#4a0b10"]
          : ["#e9b9b3", "#f6d9d2", "#dca39b", "#c98b84"];
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.45, colors[1]);
    g.addColorStop(0.55, colors[2]);
    g.addColorStop(1, colors[3]);
    const paint = (fill: CanvasGradient | CanvasPattern) => {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(160,110,60,0.6)";
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, width - 20, height - 20);
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      if (showMonogram) {
        ctx.font = `italic 600 ${Math.round(height * 0.32)}px Georgia, serif`;
        ctx.fillText(monogram, width / 2, height * 0.55);
      }
      // Long labels (and Gujarati / Hindi) shrink to fit the card instead of being clipped.
      const text = label.toUpperCase();
      let size = Math.round(height * 0.085);
      ctx.font = `600 ${size}px Georgia, serif`;
      while (size > 9 && ctx.measureText(text).width > width - 40) {
        size -= 1;
        ctx.font = `600 ${size}px Georgia, serif`;
      }
      ctx.fillText(text, width / 2, showMonogram ? height * 0.8 : height * 0.54);
    };
    paint(g);

    // Optional foil texture: repaint over the gradient once it has loaded (never after the guest started scratching).
    if (!foilImage) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || drawing.current) return;
      const pattern = ctx.createPattern(img, "repeat");
      if (!pattern) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      paint(pattern);
    };
    img.src = foilImage;
    return () => {
      cancelled = true;
    };
  }, [foil, foilImage, ink, label, monogram, showMonogram]);

  const scratch = (x: number, y: number) => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x - r.left, y - r.top, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  const checkCleared = () => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || revealed) return;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4 * 32) if (data[i] === 0) clear++;
    if (clear / (data.length / (4 * 32)) > 0.45) reveal();
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <div
        ref={card}
        className="w-surface w-radius relative overflow-hidden border border-[var(--w-line)] shadow-lg"
        style={{ aspectRatio: "1.6" }}
      >
        <div className="absolute inset-0 grid place-items-center p-4 text-center">
          {children}
        </div>
        <canvas
          ref={canvas}
          className="absolute inset-0 size-full touch-none transition-opacity duration-700"
          style={{
            opacity: revealed ? 0 : 1,
            pointerEvents: revealed ? "none" : "auto",
            cursor: "grab",
          }}
          aria-hidden
          onPointerDown={(e) => {
            drawing.current = true;
            scratch(e.clientX, e.clientY);
          }}
          onPointerMove={(e) =>
            drawing.current && scratch(e.clientX, e.clientY)
          }
          onPointerUp={() => {
            drawing.current = false;
            checkCleared();
          }}
          onPointerLeave={() => {
            drawing.current = false;
          }}
        />
      </div>
      <p className="w-body w-muted mt-3 text-center italic">
        {revealed ? "" : hint}{" "}
        {!revealed && (
          <button
            type="button"
            onClick={reveal}
            className="w-accent-text underline underline-offset-2"
          >
            ✦<span className="sr-only">{label}</span>
          </button>
        )}
      </p>
      {burst && <ConfettiBurst {...burst} onDone={() => setBurst(null)} />}
    </div>
  );
}
