"use client";

import { useEffect, useState } from "react";
import { Rosette } from "./art";

type Labels = { days: string; hours: string; minutes: string; seconds: string; married: string };

/**
 * Four engraved coin medallions (2×2 on phones). Shows "--" on the server and first client
 * render (no hydration mismatch), then ticks every second.
 */
export function VelvetCountdown({ target, labels }: { target: string; labels: Labels }) {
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
    <ul className="mx-auto grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4" role="timer" aria-live="off">
      {units.map((u, i) => (
        <li key={u} className="flex flex-col items-center">
          <div className="relative grid size-28 place-items-center text-[var(--w-line)] sm:size-32">
            <Rosette className="absolute inset-0 size-full opacity-70" />
            <span className="w-display relative text-4xl tabular-nums sm:text-5xl" style={{ color: "var(--w-text)" }}>
              {parts ? String(parts[i]).padStart(2, "0") : "--"}
            </span>
          </div>
          <span className="wzv-label mt-3">{u}</span>
        </li>
      ))}
    </ul>
  );
}
