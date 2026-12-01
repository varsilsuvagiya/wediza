"use client";

import { useEffect, useState } from "react";

type Labels = { days: string; hours: string; minutes: string; seconds: string; married: string };

/**
 * Four large thin numerals divided by hairlines (2×2 on mobile). Stable placeholder on the server
 * and first client render, then ticks every second.
 */
export function IvoryCountdown({ target, labels }: { target: string; labels: Labels }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const diff = now === null ? null : Math.max(0, new Date(target).getTime() - now);
  if (diff === 0) return <p className="w-display text-[calc(clamp(2rem,6vw,3rem)*var(--w-scale))]">{labels.married}</p>;
  const parts = diff === null ? null : [Math.floor(diff / 86_400_000), Math.floor(diff / 3_600_000) % 24, Math.floor(diff / 60_000) % 60, Math.floor(diff / 1000) % 60];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4" role="timer" aria-live="off">
      {units.map((u, i) => (
        <div
          key={u}
          className={[
            "px-2 py-6 text-center sm:py-4",
            i % 2 === 1 ? "border-l border-[var(--w-line)]" : "",
            i === 2 ? "sm:border-l sm:border-[var(--w-line)]" : "",
            i >= 2 ? "border-t border-[var(--w-line)] sm:border-t-0" : "",
          ].join(" ")}
        >
          <p className="w-display wzi-thin text-[calc(clamp(3rem,10vw,5.5rem)*var(--w-scale))] leading-none">{parts ? String(parts[i]).padStart(2, "0") : "--"}</p>
          <p className="wzi-tag mt-3">{u}</p>
        </div>
      ))}
    </div>
  );
}
