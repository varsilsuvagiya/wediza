"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { TemplateIntroProps } from "../extension";
import { Corner, CrestSeal, MonogramMedal } from "./art";
import { velvetStrings } from "./strings";

/**
 * Velvet Maharaja opening, "the royal velvet box" (about 3.2s):
 * 0–0.6s box rises on velvet · 0.45–1.15s gold fillet draws, monogram foils in ·
 * 1.1–1.9s lid hinges up · 1.75–2.45s card slides out of the satin tray, corners appear ·
 * 2.35s crest stamps · 2.55–3.2s names, date, statement, then Enter.
 * All motion is CSS keyframes; markup never depends on reduced motion (hydration-safe). Reduced
 * motion and Skip (or a tap on the box) jump every animation to its final frame.
 */
export function VelvetIntro({ opening, groom, bride, date, locale, onOpen }: TemplateIntroProps) {
  const s = velvetStrings(locale);
  const [skipped, setSkipped] = useState(false);
  const enter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (skipped) enter.current?.focus({ preventScroll: true });
  }, [skipped]);

  return (
    <div
      className={cn("wzv-intro wzv-velvet absolute inset-0 overflow-hidden", skipped && "wzv-skip")}
      data-opening={opening ? "true" : "false"}
      onClick={() => setSkipped(true)}
    >
      <div className="absolute top-1/2 left-1/2 aspect-[3/4] w-[min(84vw,360px,calc(78svh*0.75))] -translate-x-1/2 -translate-y-1/2">
        <div className="wzv-box-in absolute inset-0">
          {/* Satin tray */}
          <div
            className="absolute inset-0 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]"
            style={{ background: "radial-gradient(ellipse at 50% 40%, color-mix(in oklab, var(--w-accent) 80%, var(--w-surface)) 0%, var(--w-accent) 70%)", border: "1px solid var(--w-line)" }}
          />
          {/* Invitation card */}
          <div className="wzv-card wzv-parchment absolute inset-[7%] flex flex-col items-center px-5 pt-[14%] text-center" style={{ color: "var(--w-text)" }}>
            <div className="wzv-corners pointer-events-none absolute inset-2 text-[var(--w-line)]" aria-hidden>
              <div className="absolute inset-0 border border-current" />
              {["top-0 left-0", "top-0 right-0 rotate-90", "bottom-0 right-0 rotate-180", "bottom-0 left-0 -rotate-90"].map((c) => (
                <Corner key={c} className={cn("absolute size-10", c)} />
              ))}
            </div>
            <CrestSeal a={groom} b={bride} className="wzv-seal size-16" />
            <p className="wzv-text-1 w-display mt-4 text-[calc(clamp(1.8rem,8vw,2.4rem)*var(--w-scale))] leading-tight" style={{ color: "var(--w-accent)" }}>
              {groom}
              <span className="w-script mx-2 text-[0.7em]" style={{ color: "var(--wzv-gold-ink)" }}>
                &amp;
              </span>
              {bride}
            </p>
            <p className="wzv-text-2 w-body mt-2 max-w-[24ch] text-sm leading-relaxed" style={{ color: "var(--w-muted)" }}>
              {s.invited}
            </p>
            {date && (
              <p className="wzv-text-2 wzv-label mt-3">
                {date}
              </p>
            )}
          </div>
          {/* Lid */}
          <div className="wzv-lid wzv-velvet absolute inset-0 grid place-items-center" style={{ border: "1px solid var(--w-line)" }} aria-hidden>
            <svg viewBox="0 0 100 133" preserveAspectRatio="none" className="absolute inset-[5%] size-[90%]">
              <rect x="0.5" y="0.5" width="99" height="132" fill="none" stroke="var(--w-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength={1} className="wzv-draw" />
              <rect x="3" y="3" width="94" height="127" fill="none" stroke="var(--w-line)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" pathLength={1} className="wzv-draw" />
            </svg>
            <MonogramMedal a={groom} b={bride} className="wzv-mono-in size-36 text-4xl" />
            <p className="wzv-mono-in wzv-label absolute bottom-[10%]" style={{ color: "var(--wzv-gold-hi)" }}>
              {s.tapBox}
            </p>
          </div>
        </div>
      </div>

      <button
        ref={enter}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        disabled={opening}
        className="wzv-enter wzv-focus w-body absolute bottom-[6svh] left-1/2 -translate-x-1/2 px-9 py-3 text-sm whitespace-nowrap"
        style={{ background: "var(--w-surface)", color: "var(--w-accent2)", boxShadow: "0 0 0 1px var(--w-line), 0 0 0 4px var(--w-accent2), 0 0 0 5px var(--w-line)" }}
      >
        {s.enter}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setSkipped(true);
        }}
        autoFocus
        className={cn("wzv-focus w-body absolute top-4 right-4 border px-4 py-1.5 text-xs", skipped && "invisible")}
        style={{ borderColor: "var(--w-line)", color: "var(--wzv-gold-hi)" }}
      >
        {s.skip}
      </button>
    </div>
  );
}
