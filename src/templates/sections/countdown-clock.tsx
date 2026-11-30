"use client";

import { useEffect, useState } from "react";

/**
 * Live countdown. Renders a stable placeholder on the server and first client render
 * (avoids hydration mismatch), then ticks every second.
 */
export function CountdownClock({ target, labels, style }: { target: string; labels: { days: string; hours: string; minutes: string; seconds: string; married: string }; style: "boxes" | "inline" | "film" }) {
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
  if (diff === 0) return <p className="w-display w-h3">{labels.married}</p>;

  const parts = diff === null ? null : [Math.floor(diff / 86_400_000), Math.floor(diff / 3_600_000) % 24, Math.floor(diff / 60_000) % 60, Math.floor(diff / 1000) % 60];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div className={style === "inline" ? "flex flex-wrap items-baseline gap-x-8 gap-y-4" : "grid grid-cols-4 gap-3 sm:gap-5"} role="timer" aria-live="off">
      {units.map((u, i) => (
        <div key={u} className={style === "boxes" ? "w-surface w-radius border border-[var(--w-line)] px-2 py-5 text-center" : style === "film" ? "border-t border-[var(--w-line)] pt-4 text-center" : ""}>
          <p className="w-display text-[calc(clamp(2.2rem,8vw,3.6rem)*var(--w-scale))] leading-none tabular-nums">{parts ? String(parts[i]).padStart(2, "0") : "--"}</p>
          <p className="w-label mt-2">{u}</p>
        </div>
      ))}
    </div>
  );
}
