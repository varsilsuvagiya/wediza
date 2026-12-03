"use client";

import { useEffect, useState } from "react";

type Labels = { days: string; hours: string; minutes: string; seconds: string };

/** Four boxes (days, hours, minutes, seconds) counting down to `target` (ISO with offset). Zeros on the server and until mounted. */
export function DsiCountdown({ target, labels, className = "count" }: { target: string; labels: Labels; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  const t = new Date(target).getTime();
  const d = now === null || Number.isNaN(t) ? 0 : Math.max(0, t - now);
  const v = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
  const two = (n: number) => ("0" + n).slice(-2);
  const cells = [
    [String(v[0]), labels.days],
    [two(v[1]), labels.hours],
    [two(v[2]), labels.minutes],
    [two(v[3]), labels.seconds],
  ];
  return (
    <div className={className} data-count>
      {cells.map(([n, l], i) => (
        <div key={i}>
          <b>{i === 0 && now === null ? "0" : n}</b>
          <small>{l}</small>
        </div>
      ))}
    </div>
  );
}
