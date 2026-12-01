"use client";

import { useEffect, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

const R = 44;
const C = 2 * Math.PI * R;

/** Four champagne rings filling proportionally (days of 365, hours/24, min/60, sec/60). "--" until mounted. */
export function PeonyCountdown({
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
      <p className="w-display text-center text-[calc(clamp(2.4rem,7vw,4rem)*var(--w-scale))] italic">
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
  const max = [365, 24, 60, 60];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div
      className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-10 sm:grid-cols-4"
      role="timer"
      aria-live="off"
    >
      {units.map((u, i) => {
        const frac = parts ? Math.min(1, parts[i] / max[i]) : 0;
        return (
          <div key={u} className="relative w-full max-w-[11rem]">
            <svg
              viewBox="0 0 100 100"
              className="block w-full -rotate-90"
              aria-hidden
            >
              <circle
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke="var(--w-line)"
                strokeOpacity=".22"
                strokeWidth="1"
              />
              <circle
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke="var(--w-line)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - frac)}
                className="wzp-ring"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="w-display wzp-num text-[calc(clamp(2.4rem,7vw,3.6rem)*var(--w-scale))] leading-none">
                {parts ? String(parts[i]).padStart(2, "0") : "--"}
              </p>
              <p className="wzp-tag wzp-tag-dark mt-2">{u}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
