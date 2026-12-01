"use client";

import { useEffect, useState } from "react";
import { Rosebud } from "./art";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/** Four numerals on cream, each under a small rosebud (2×2 on mobile). "--" until mounted. */
export function RoseCountdown({
  target,
  labels,
}: {
  target: string;
  labels: Labels;
}) {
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

  const diff =
    now === null ? null : Math.max(0, new Date(target).getTime() - now);
  if (diff === 0)
    return (
      <p className="w-display text-center text-[calc(clamp(2rem,6vw,3rem)*var(--w-scale))]">
        {labels.married}
      </p>
    );
  const parts =
    diff === null
      ? null
      : [
          Math.floor(diff / 86_400_000),
          Math.floor(diff / 3_600_000) % 24,
          Math.floor(diff / 60_000) % 60,
          Math.floor(diff / 1000) % 60,
        ];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div
      className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4"
      role="timer"
      aria-live="off"
    >
      {units.map((u, i) => (
        <div key={u} className="flex flex-col items-center text-center">
          <Rosebud className="h-9 w-6" />
          <p className="w-display wzr-num mt-3 text-[calc(clamp(3rem,9vw,5rem)*var(--w-scale))] leading-none">
            {parts ? String(parts[i]).padStart(2, "0") : "--"}
          </p>
          <p className="wzr-tag mt-3">{u}</p>
        </div>
      ))}
    </div>
  );
}
