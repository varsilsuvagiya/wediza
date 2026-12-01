"use client";

import { useEffect, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/** Four arch openings with large cream numerals; each change slides up. "--" until mounted. */
export function TerraCountdown({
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
      <p className="w-display text-center text-[calc(clamp(2.4rem,7vw,4.6rem)*var(--w-scale))]">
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
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {units.map((u, i) => {
          const v = parts ? String(parts[i]).padStart(2, "0") : "--";
          return (
            <li
              key={u}
              className="relative flex min-w-0 flex-col items-center rounded-t-[999px] border border-[#F7F1E7]/35 bg-[#F7F1E7]/[0.06] px-2 pt-[38%] pb-8"
            >
              <span className="block overflow-hidden">
                <span
                  key={v}
                  className="w-display wzt-num wzt-tick block text-[calc(clamp(3rem,8vw,6.2rem)*var(--w-scale))] leading-none"
                >
                  {v}
                </span>
              </span>
              <span className="wzt-meta mt-4 block !text-[#F7F1E7]">{u}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
