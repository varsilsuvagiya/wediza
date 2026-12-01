"use client";

import { Fragment, useEffect, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/**
 * Countdown as one woven strip: numbers separated by gold jewels. Shows "--" on the server and
 * first client render (no hydration mismatch), then ticks every second.
 */
export function WovenCountdown({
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
      <p className="w-display text-[calc(clamp(2rem,6vw,3rem)*var(--w-scale))]">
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
      className="flex flex-wrap items-start justify-center gap-y-6"
      role="timer"
      aria-live="off"
    >
      {units.map((u, i) => (
        <Fragment key={u}>
          {i > 0 && (
            <span
              className="mx-2 mt-[1.1rem] size-2 shrink-0 rotate-45 sm:mx-6 sm:mt-6"
              style={{ background: "var(--w-line)" }}
              aria-hidden
            />
          )}
          <div className="min-w-[3.6rem] text-center sm:min-w-[5rem]">
            <p className="w-display text-[calc(clamp(2.3rem,8vw,3.8rem)*var(--w-scale))] leading-none tabular-nums">
              {parts ? String(parts[i]).padStart(2, "0") : "--"}
            </p>
            <p
              className="w-seal-hint mt-2 text-[0.7rem]"
              style={{ color: "var(--w-line)" }}
            >
              {u}
            </p>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
