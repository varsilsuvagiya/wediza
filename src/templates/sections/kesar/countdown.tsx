"use client";

import { useState } from "react";
import { CountdownClock } from "../countdown-clock";
import { ScratchCard } from "../scratch-card";

/** Gold scratch card; once the date is revealed the countdown rises in beneath it. */
export function KesarScratch({
  label,
  hint,
  kicker,
  date,
  target,
  labels,
}: {
  label: string;
  hint: string;
  kicker: string;
  date: string;
  target: string;
  labels: { days: string; hours: string; minutes: string; seconds: string; married: string };
}) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <div className="wzks-scratch">
        <ScratchCard foil="gold" ink="rgba(255,250,240,0.7)" showMonogram={false} label={label} hint={hint} monogram="" onReveal={() => setShown(true)}>
          <div>
            <p className="wzks-cinzel wzks-save">{kicker}</p>
            <p className="wzks-script wzks-reveal mt-1">{date}</p>
          </div>
        </ScratchCard>
      </div>
      <div className={`wzks-clock mx-auto mt-6 ${shown ? "wzks-clock-on" : ""}`} aria-hidden={!shown}>
        <CountdownClock target={target} labels={labels} style="boxes" />
      </div>
    </>
  );
}
