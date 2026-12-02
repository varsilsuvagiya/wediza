"use client";

import { Fragment, useEffect, useState } from "react";

type Labels = { days: string; hours: string; minutes: string; seconds: string; married: string };

/** Quiet typographic countdown: light Cormorant numerals in one line, champagne dots between. "--" until mounted. */
export function SageCountdown({ target, labels }: { target: string; labels: Labels }) {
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
  if (diff === 0) return <p className="w-display wzs-heading text-[calc(clamp(2.4rem,7vw,4.4rem)*var(--w-scale))] italic">{labels.married}</p>;
  const parts =
    diff === null
      ? null
      : [Math.floor(diff / 86_400_000), Math.floor(diff / 3_600_000) % 24, Math.floor(diff / 60_000) % 60, Math.floor(diff / 1000) % 60];
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div role="timer" aria-live="off">
      <ul className="grid grid-cols-2 gap-y-10 sm:flex sm:items-start sm:justify-center sm:gap-0">
        {units.map((u, i) => {
          const v = parts ? String(parts[i]).padStart(2, "0") : "--";
          return (
            <Fragment key={u}>
              {i > 0 && (
                <li aria-hidden className="hidden px-4 pt-[0.9em] text-[var(--wzs-champagne)] sm:block md:px-8">
                  ·
                </li>
              )}
              <li className="min-w-0 sm:min-w-[5.5rem]">
                <span className="block overflow-hidden">
                  <span key={v} className="w-display wzs-num wzs-tick block text-[calc(clamp(3.2rem,8vw,5.6rem)*var(--w-scale))] leading-none text-[var(--wzs-charcoal)]">
                    {v}
                  </span>
                </span>
                <span className="wzs-label mt-3 block">{u}</span>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
}
