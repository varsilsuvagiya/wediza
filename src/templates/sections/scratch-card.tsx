"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scratch-to-reveal card. A rose-gold foil canvas covers the date; scratching (pointer or touch)
 * clears it. Keyboard / screen-reader users get a "Reveal" button, and the date is always in the DOM.
 */
export function ScratchCard({ children, label, hint, monogram }: { children: React.ReactNode; label: string; hint: string; monogram: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);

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
    g.addColorStop(0, "#e9b9b3");
    g.addColorStop(0.45, "#f6d9d2");
    g.addColorStop(0.55, "#dca39b");
    g.addColorStop(1, "#c98b84");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(160,110,60,0.6)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.fillStyle = "rgba(120,50,50,0.55)";
    ctx.textAlign = "center";
    ctx.font = `italic 600 ${Math.round(height * 0.32)}px Georgia, serif`;
    ctx.fillText(monogram, width / 2, height * 0.55);
    ctx.font = `600 ${Math.round(height * 0.085)}px Georgia, serif`;
    ctx.fillText(label.toUpperCase(), width / 2, height * 0.8);
  }, [label, monogram]);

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
    if (clear / (data.length / (4 * 32)) > 0.45) setRevealed(true);
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="w-surface w-radius relative overflow-hidden border border-[var(--w-line)] shadow-lg" style={{ aspectRatio: "1.6" }}>
        <div className="absolute inset-0 grid place-items-center p-4 text-center">{children}</div>
        <canvas
          ref={canvas}
          className="absolute inset-0 size-full touch-none transition-opacity duration-700"
          style={{ opacity: revealed ? 0 : 1, pointerEvents: revealed ? "none" : "auto", cursor: "grab" }}
          aria-hidden
          onPointerDown={(e) => {
            drawing.current = true;
            scratch(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => drawing.current && scratch(e.clientX, e.clientY)}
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
          <button type="button" onClick={() => setRevealed(true)} className="w-accent-text underline underline-offset-2">
            ✦
            <span className="sr-only">{label}</span>
          </button>
        )}
      </p>
    </div>
  );
}
