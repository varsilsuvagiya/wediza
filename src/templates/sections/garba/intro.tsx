"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { TemplateIntroProps } from "../extension";
import { sfx } from "../dsi/audio";
import { OpenFrame, useOpenCtl } from "../dsi/culture/open-frame";
import { garbaCopy } from "./strings";

/** The shared Intro keeps the opening on screen this long after the guest enters (the original removed it after 1.4s). */
export const GARBA_OPEN_MS = 1400;
const STRIKES = 6;

/** Two rings of dancers (16 and 10) that spin faster with every strike. */
function ring(count: number, radius: number) {
  return Array.from({ length: count }, (_, i) => <i key={i} style={{ transform: `rotate(${(i / count) * 360}deg) translateY(-${radius.toFixed(0)}px)` }} />);
}

/** The dandiya game: tap the sticks 6 times; each strike plays a sound, bursts colour dust and speeds the dancers up. */
function Dandiya({ aria }: { aria: string }) {
  const ctl = useOpenCtl();
  const circle = useRef<HTMLDivElement>(null);
  const r1 = useRef<HTMLDivElement>(null);
  const r2 = useRef<HTMLDivElement>(null);
  const sticks = useRef<HTMLButtonElement>(null);
  const [w, setW] = useState(340);
  const [n, setN] = useState(0);
  const progress = useRef(0);
  const strikes = useRef(0);
  const finished = useRef(false);
  const live = useRef(true);

  useEffect(() => { setW(circle.current?.offsetWidth || 340); }, []);

  // the dancers spin; the speed eases towards 0.25 + progress * 3.2 degrees per frame
  useEffect(() => {
    live.current = true;
    let a1 = 0, a2 = 0, spd = 0.25, raf = 0;
    const spin = () => {
      if (!live.current) return;
      spd += (0.25 + progress.current * 3.2 - spd) * 0.05;
      a1 += spd;
      a2 -= spd * 1.35;
      if (r1.current) r1.current.style.transform = `rotate(${a1}deg)`;
      if (r2.current) r2.current.style.transform = `rotate(${a2}deg)`;
      raf = requestAnimationFrame(spin);
    };
    spin();
    return () => { live.current = false; cancelAnimationFrame(raf); };
  }, []);

  function strike(e: PointerEvent | KeyboardEvent) {
    if (finished.current) return;
    if (e.cancelable) e.preventDefault();
    strikes.current++;
    const count = strikes.current;
    progress.current = count / STRIKES;
    ctl.setProgress(progress.current);
    try { navigator.vibrate?.(14); } catch { /* unsupported */ }
    const el = sticks.current;
    if (el) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
    setN(count);
    sfx("stamp");
    if (el) { const c = ctl.center(el); ctl.fx()?.burst(26, c[0], c[1] - 40, { explode: true, speed: 5, kind: "dust", r: 2 }); }
    if (count >= STRIKES) {
      finished.current = true;
      window.setTimeout(() => {
        ctl.fx()?.burst(140, window.innerWidth / 2, window.innerHeight * 0.56, { explode: true, speed: 8, kind: "dust", r: 2.4 });
        ctl.complete();
        window.setTimeout(() => { live.current = false; }, 2000);
      }, 420);
    }
  }

  return (
    <>
      <div className="circle" aria-hidden="true" ref={circle}>
        <div className="r1" ref={r1}>{ring(16, w * 0.44)}</div>
        <div className="r2" ref={r2}>{ring(10, w * 0.28)}</div>
      </div>
      <button
        type="button"
        className="sticks op-touch" id="dandiya"
        ref={sticks}
        aria-label={aria}
        onPointerDown={strike}
        onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) strike(e); }}
      >
        <span className="stick l"><i /></span>
        <span className="stick r"><i /></span>
        <b className="count">{n} / {STRIKES}</b>
      </button>
    </>
  );
}

/** Garba Nights opening: strike the dandiya six times and the circle of dancers opens onto the invitation. */
export function GarbaIntro({ opening, groom, bride, isoDate, locale, onOpen }: TemplateIntroProps) {
  const c = garbaCopy[locale] ?? garbaCopy.en;
  return (
    <OpenFrame
      opening={opening}
      onOpen={onOpen}
      groom={groom}
      bride={bride}
      isoDate={isoDate}
      copy={{ kicker: c.gateKicker, line: c.gateLine, hint: c.gateHint, skip: c.gateSkip, button: c.gateButton, doneHint: c.gateDone }}
      fx={{ kind: "dust", colors: ["#FFD166", "#FFFFFF", "#FF7AB6", "#7FE3B0"], rain: 0.12, max: 70, r: 1.5 }}
      scene={
        <>
          <div className="bandhani" />
          <div className="floor" />
        </>
      }
    >
      <Dandiya aria={c.dandiyaAria} />
    </OpenFrame>
  );
}
