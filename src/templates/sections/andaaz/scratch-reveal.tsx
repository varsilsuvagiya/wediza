"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, Sparkles } from "lucide-react";

export function AndaazScratchReveal({
  parts,
  hint,
  revealLabel,
  discoverLabel,
}: {
  parts: string[];
  hint: string;
  revealLabel: string;
  discoverLabel: string;
}) {
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const [revealed, setRevealed] = useState([false, false, false]);
  const drawing = useRef<number | null>(null);

  useEffect(() => {
    canvases.current.forEach((canvas) => {
      if (!canvas) return;
      const bounds = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(bounds.width * dpr);
      canvas.height = Math.round(bounds.height * dpr);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.scale(dpr, dpr);
      const width = bounds.width;
      const height = bounds.height;
      const gold = context.createLinearGradient(0, 0, width, height);
      gold.addColorStop(0, "#f4d969");
      gold.addColorStop(0.35, "#c99c2c");
      gold.addColorStop(0.52, "#f8e58c");
      gold.addColorStop(0.72, "#c59626");
      gold.addColorStop(1, "#f3d966");
      context.fillStyle = gold;
      context.fillRect(0, 0, width, height);
      context.strokeStyle = "rgba(255, 244, 184, .8)";
      context.lineWidth = 1;
      context.strokeRect(5, 20, width - 10, height - 25);
      context.fillStyle = "#76530c";
      context.beginPath();
      context.arc(width / 2, height * 0.57, 3.2, 0, Math.PI * 2);
      context.fill();
      context.fillRect(width / 2 - 1, height * 0.57, 2, height * 0.12);
    });
  }, []);

  const scratch = (index: number, clientX: number, clientY: number) => {
    const canvas = canvases.current[index];
    const context = canvas?.getContext("2d");
    if (!canvas || !context || revealed[index]) return;
    const rect = canvas.getBoundingClientRect();
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.arc(clientX - rect.left, clientY - rect.top, 15, 0, Math.PI * 2);
    context.fill();
  };

  const checkRevealed = (index: number) => {
    const canvas = canvases.current[index];
    const context = canvas?.getContext("2d");
    if (!canvas || !context || revealed[index]) return;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < pixels.length; i += 4 * 24) {
      sampled += 1;
      if (pixels[i] === 0) cleared += 1;
    }
    if (cleared / sampled > 0.38) {
      setRevealed((current) => current.map((value, i) => (i === index ? true : value)));
    }
  };

  return (
    <div className="andaaz-scratch-wrap">
      <p className="andaaz-scratch-hint">{hint}</p>
      <button
        type="button"
        onClick={() => setRevealed([true, true, true])}
        className="andaaz-reveal-button mt-6 inline-flex min-h-12 items-center justify-center gap-2 px-8"
      >
        <Sparkles size={16} fill="currentColor" aria-hidden="true" />
        {revealLabel}
      </button>
      <p className="andaaz-scratch-instruction mt-7">{discoverLabel}</p>
      <div className="andaaz-scratch-houses mx-auto mt-8 flex max-w-[340px] items-end justify-center gap-4 sm:gap-6">
        {parts.slice(0, 3).map((part, index) => (
          <div key={`${part}-${index}`} className="andaaz-scratch-home relative">
            <div className="andaaz-scratch-date absolute inset-0 grid place-items-center text-center">
              <span>{part}</span>
            </div>
            <svg viewBox="0 0 100 90" className="andaaz-house-outline absolute inset-0 size-full" aria-hidden="true">
              <path d="M5 38 50 4l45 34v47H5z" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <canvas
              ref={(node) => {
                canvases.current[index] = node;
              }}
              className={`andaaz-scratch-foil absolute inset-0 size-full ${revealed[index] ? "is-revealed" : ""}`}
              aria-hidden="true"
              onPointerDown={(event) => {
                drawing.current = index;
                event.currentTarget.setPointerCapture(event.pointerId);
                scratch(index, event.clientX, event.clientY);
              }}
              onPointerMove={(event) => {
                if (drawing.current === index) scratch(index, event.clientX, event.clientY);
              }}
              onPointerUp={() => {
                drawing.current = null;
                checkRevealed(index);
              }}
              onPointerCancel={() => {
                drawing.current = null;
              }}
            />
            {!revealed[index] && <KeyRound className="andaaz-house-key pointer-events-none absolute left-1/2 top-[52%] size-3 -translate-x-1/2 -translate-y-1/2" aria-hidden="true" />}
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {revealed.every(Boolean) ? parts.join(" ") : ""}
      </p>
    </div>
  );
}
