"use client";

import { useEffect, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/** Typography-led countdown: huge light numerals; each changes with a short upward slide. "--" until mounted. */
export function MinimalCountdown({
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
      <p className="w-display text-[calc(clamp(2.4rem,7vw,5rem)*var(--w-scale))] font-light italic">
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
    <div role="timer" aria-live="off">
      <ul className="grid grid-cols-2 border-t border-[var(--w-line-strong)] sm:grid-cols-4">
        {units.map((u, i) => {
          const v = parts ? String(parts[i]).padStart(2, "0") : "--";
          return (
            <li
              key={u}
              className="min-w-0 border-b border-[var(--w-line-strong)] py-8 pr-4 odd:border-r sm:border-r sm:py-12 sm:pl-6 sm:first:pl-0 sm:last:border-r-0 [&:nth-child(2)]:pl-4 [&:nth-child(4)]:pl-4"
            >
              <span className="block overflow-hidden">
                <span
                  key={v}
                  className="w-display wzm-num wzm-tick block text-[calc(clamp(3.6rem,11vw,9rem)*var(--w-scale))] leading-[0.9] font-light"
                >
                  {v}
                </span>
              </span>
              <span className="wzm-meta mt-4 block">{u}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
