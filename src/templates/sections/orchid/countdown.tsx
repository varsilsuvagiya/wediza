"use client";

import { Fragment, useEffect, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/** Large light numerals with thin gold separators (2×2 on mobile). "--" until mounted. */
export function OrchidCountdown({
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
      className="grid grid-cols-2 gap-y-10 sm:flex sm:items-stretch sm:justify-center"
      role="timer"
      aria-live="off"
    >
      {units.map((u, i) => (
        <Fragment key={u}>
          {i > 0 && (
            <span
              className="hidden w-px self-stretch bg-[var(--w-line)] sm:block"
              aria-hidden
            />
          )}
          <div
            className={`flex flex-col items-center px-4 text-center sm:px-10 ${i % 2 ? "border-l border-[var(--w-line)] sm:border-0" : ""}`}
          >
            <p className="w-display wzo-num text-[calc(clamp(3.2rem,10vw,5.6rem)*var(--w-scale))] leading-none">
              {parts ? String(parts[i]).padStart(2, "0") : "--"}
            </p>
            <p className="wzo-tag mt-3">{u}</p>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
