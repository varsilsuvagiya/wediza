"use client";

import { useEffect, useId, useState } from "react";

type Labels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  married: string;
};

/** One moon-phase ring: a champagne progress arc around a moon whose lit crescent grows with `f` (0–1). */
function Moon({ f, id }: { f: number; id: string }) {
  const c = 2 * Math.PI * 46;
  // Shadow disc slides right as the moon fills: f=0 new moon, f=1 full moon.
  const shift = 4 + f * 64;
  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 size-full -rotate-90"
      aria-hidden
      focusable="false"
    >
      <defs>
        <mask id={id}>
          <circle cx="50" cy="50" r="30" fill="#fff" />
          <circle cx="50" cy={50 - shift} r="30" fill="#000" />
        </mask>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="#D4B77C"
        strokeOpacity=".22"
        strokeWidth="1"
      />
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="#D4B77C"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray={`${f * c} ${c}`}
        className="wzl-ring"
      />
      <circle cx="50" cy="50" r="30" fill="#FBF7F0" fillOpacity=".06" />
      <circle
        cx="50"
        cy="50"
        r="30"
        fill="#D9C8ED"
        fillOpacity=".28"
        mask={`url(#${id})`}
      />
    </svg>
  );
}

/** Four moon-phase rings with Castoro numerals. "--" until mounted. */
export function LavenderCountdown({
  target,
  labels,
}: {
  target: string;
  labels: Labels;
}) {
  const uid = useId().replace(/:/g, "");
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
    <ul
      className="mx-auto grid max-w-4xl grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 sm:gap-8"
      role="timer"
      aria-live="off"
    >
      {units.map((u, i) => (
        <li key={u} className="flex min-w-0 flex-col items-center">
          <div className="relative grid aspect-square w-full max-w-[11rem] place-items-center">
            <Moon
              f={parts ? Math.min(1, parts[i] / max[i]) : 0}
              id={`wzl-moon-${uid}-${i}`}
            />
            <span className="w-display wzl-num relative text-[calc(clamp(2.2rem,7vw,3.6rem)*var(--w-scale))] leading-none">
              {parts ? String(parts[i]).padStart(2, "0") : "--"}
            </span>
          </div>
          <p className="wzl-tag wzl-gold mt-4">{u}</p>
        </li>
      ))}
    </ul>
  );
}
